"""
The Microsoft 365 provider against a stand-in for Microsoft Graph and for Entra's token service (spec 2026-11-29): a local
aiohttp server that answers the requests the provider makes, in the shapes Microsoft documents. No tenant, no network.

What is proven here is the provider's side of the conversation: the sign-in it sends, the pages it follows, how it reads an
event, and what it does with a 401, a 429 and a failure. Whether Microsoft answers as the stand-in does is not proven here.

The stand-in also takes the writes of a room that books (spec 2026-11-29 booking); the tests of those are in
test_microsoft_bookings.py.
"""

import io
import json
import logging
from datetime import datetime, timedelta, timezone
from urllib.parse import parse_qs, urlsplit

import pytest
from aiohttp import web
from aiohttp.test_utils import TestServer

from croom.calendar.check import check_calendar
from croom.calendar.providers.base import MeetingPlatform, extract_meeting_url, extract_meeting_urls
from croom.calendar.providers.microsoft import (
    PREFER,
    SCOPE,
    WAIT_AT_MOST_S,
    GraphError,
    GraphThrottled,
    MicrosoftCalendarProvider,
    _retry_after,
    choose_link,
    read_client_secret,
)
from croom.calendar.service import CalendarService, microsoft_not_configured_reason
from croom.core.config import Config

TENANT = "0a1b2c3d-1111-2222-3333-444455556666"
CLIENT = "9f8e7d6c-aaaa-bbbb-cccc-ddddeeeeffff"
SECRET = "s3cr3t~Value.of-the_client-secret"
ROOM = "room1@example.com"
TEAMS = "https://teams.microsoft.com/l/meetup-join/19%3ameeting_abc%40thread.v2/0?context=%7b%7d"
ZOOM = "https://us02web.zoom.us/j/98765432100"
MEET = "https://meet.google.com/abc-defg-hij"
WEEK_START = datetime(2026, 11, 30, 8, 0, tzinfo=timezone.utc)


def graph_time(moment: datetime) -> dict:
    """A dateTimeTimeZone as Graph writes it when asked for UTC: seven decimals, no offset, the zone named beside it."""
    return {"dateTime": moment.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.0000000"), "timeZone": "UTC"}


def graph_event(event_id, subject, start=WEEK_START, minutes=30, body="", location="", join_url=None, kind="singleInstance",
                series=None, all_day=False, cancelled=False, response="accepted", sensitivity="normal", **more):
    """One event as Graph's calendarView returns it for a room mailbox that keeps the subject and the invitation."""
    end = start + (timedelta(days=1) if all_day else timedelta(minutes=minutes))
    item = {
        "@odata.etag": 'W/"abc"', "id": event_id, "subject": subject, "bodyPreview": body[:255],
        "body": {"contentType": "text", "content": body},
        "start": graph_time(start), "end": graph_time(end), "isAllDay": all_day, "isCancelled": cancelled, "type": kind,
        "seriesMasterId": series, "sensitivity": sensitivity,
        "location": {"displayName": location, "locationType": "default"},
        "organizer": {"emailAddress": {"name": "Ben", "address": "ben@example.com"}},
        "attendees": [
            {"type": "required", "status": {"response": "none"}, "emailAddress": {"name": "Ben", "address": "ben@example.com"}},
            {"type": "resource", "status": {"response": "accepted"}, "emailAddress": {"name": "Room 1", "address": ROOM}},
        ],
        "responseStatus": {"response": response, "time": "2026-11-20T10:00:00Z"},
        "onlineMeeting": {"joinUrl": join_url} if join_url else None,
        "onlineMeetingUrl": None,
    }
    item.update(more)
    return item


def stored_time(value: dict) -> dict:
    """A dateTimeTimeZone a create or an update sent, as Graph gives it back: seven decimals."""
    return {"dateTime": value["dateTime"][:19] + ".0000000", "timeZone": value["timeZone"]}


def view_instant(text: str) -> datetime:
    """A calendar view's edge, or an event's time, as an instant (without an offset it is UTC)."""
    return datetime.fromisoformat(text[:19]).replace(tzinfo=timezone.utc)


ACCESS_DENIED = {"error": {"code": "ErrorAccessDenied", "message": "Access is denied. Check credentials and try again."}}
NOT_FOUND = {"error": {"code": "ErrorItemNotFound", "message": "The specified object was not found in the store."}}


class FakeGraph:
    """Stands in for login.microsoftonline.com and graph.microsoft.com. `events` is what the room mailbox's calendar holds: the
    calendar view gives those that overlap the time asked for, `page_size` at a time whatever is asked; `script` is a list of
    (status, headers, body) answered, first come first served, before the calendar is.

    It takes the three writes of spec 2026-11-29 booking in the shapes Microsoft documents: POST …/calendar/events answers 201
    with the event, PATCH …/calendar/events/{id} 200 with it, DELETE 204 with nothing; an event that is not there is 404
    ErrorItemNotFound. `may_write` is whether the application has Application Calendars.ReadWrite on the mailbox: without it (as
    every room had before booking) a write is answered 403 ErrorAccessDenied and changes nothing. `lose_answer` makes the next
    create happen and its answer fail, as a connection lost at the wrong moment does."""

    def __init__(self):
        self.events = []
        self.page_size = 10
        self.script = []
        self.may_write = False
        self.lose_answer = False
        self.writes = []            # each write that reached Graph: (method, path, body)
        self.made = 0
        self.tokens = []            # every token given, in order
        self.valid = set()          # the tokens Graph still takes
        self.token_requests = []    # each sign-in's form
        self.refuse_sign_in = None  # (status, body) to answer the sign-in with
        self.dead_tokens = False    # the sign-in gives tokens that Graph refuses
        self.requests = []          # each Graph GET: (path, query, headers)
        self.mailboxes = {ROOM: "Room 1"}
        self.base = ""
        self.app = web.Application()
        self.app.router.add_post("/{tenant}/oauth2/v2.0/token", self.token)
        self.app.router.add_get("/v1.0/users/{mailbox}/calendar", self.calendar)
        self.app.router.add_get("/v1.0/users/{mailbox}/calendar/calendarView", self.calendar_view)
        self.app.router.add_post("/v1.0/users/{mailbox}/calendar/events", self.create_event)
        self.app.router.add_patch("/v1.0/users/{mailbox}/calendar/events/{event_id}", self.update_event)
        self.app.router.add_delete("/v1.0/users/{mailbox}/calendar/events/{event_id}", self.delete_event)

    @property
    def graph_url(self):
        return self.base + "/v1.0"

    def provider(self):
        return MicrosoftCalendarProvider(graph_url=self.graph_url, login_url=self.base)

    async def token(self, request):
        form = dict(await request.post())
        self.token_requests.append({"tenant": request.match_info["tenant"], "content_type": request.content_type, **form})
        if self.refuse_sign_in:
            status, body = self.refuse_sign_in
            return web.json_response(body, status=status)
        if form.get("client_secret") != SECRET or form.get("client_id") != CLIENT:
            return web.json_response({"error": "invalid_client", "error_codes": [7000215],
                                      "error_description": "AADSTS7000215: Invalid client secret provided."}, status=401)
        token = f"token-{len(self.tokens) + 1}"
        self.tokens.append(token)
        if not self.dead_tokens:
            self.valid.add(token)
        return web.json_response({"token_type": "Bearer", "expires_in": 3599, "access_token": token})

    def _refused(self, request, read=True):
        if read:
            self.requests.append((request.path, dict(request.query), dict(request.headers)))
        if request.headers.get("Authorization", "").removeprefix("Bearer ") not in self.valid:
            return web.json_response({"error": {"code": "InvalidAuthenticationToken", "message": "Access token has expired."}}, status=401)
        if self.script:
            status, headers, body = self.script.pop(0)
            return web.json_response(body, status=status, headers=headers)
        if request.match_info["mailbox"] not in self.mailboxes:
            return web.json_response({"error": {"code": "ErrorInvalidUser", "message": "The requested user is invalid."}}, status=404)
        return None

    async def calendar(self, request):
        refused = self._refused(request)
        if refused is not None:
            return refused
        mailbox = request.match_info["mailbox"]
        return web.json_response({"id": "AAMkAGI=", "name": "Calendar", "owner": {"name": self.mailboxes[mailbox], "address": mailbox}})

    async def calendar_view(self, request):
        refused = self._refused(request)
        if refused is not None:
            return refused
        skip = int(request.query.get("$skip", 0))
        events = self._in_view(request.query["startDateTime"], request.query["endDateTime"])
        page = events[skip:skip + self.page_size]
        answer = {"@odata.context": "https://graph.microsoft.com/v1.0/$metadata#users('room')/calendar/calendarView", "value": page}
        if skip + self.page_size < len(events):
            query = "&".join(f"{key}={value}" for key, value in request.query.items() if key != "$skip")
            answer["@odata.nextLink"] = f"{self.graph_url}/users/{request.match_info['mailbox']}/calendar/calendarView?{query}&$skip={skip + self.page_size}"
        return web.json_response(answer)

    def _in_view(self, start, end):
        """The events that overlap the time asked for (one whose times cannot be read is given all the same)."""
        first, last = view_instant(start), view_instant(end)

        def overlaps(event):
            try:
                return view_instant(event["start"]["dateTime"]) < last and view_instant(event["end"]["dateTime"]) > first
            except (KeyError, TypeError, ValueError):
                return True
        return [event for event in self.events if overlaps(event)]

    def views(self):
        return [r for r in self.requests if r[0].endswith("/calendarView")]

    # -- the writes

    async def _write(self, request):
        """A write as it arrives: its body, and the answer that refuses it (a token Graph does not take, a scripted answer, a mailbox
        that is not there, an application that may only read), or None."""
        body = await request.json() if request.can_read_body else None
        refused = self._refused(request, read=False)
        self.writes.append((request.method, request.path, body))
        if refused is None and not self.may_write:
            refused = web.json_response(ACCESS_DENIED, status=403)
        return body, refused

    def _event(self, event_id):
        return next((event for event in self.events if event["id"] == event_id), None)

    async def create_event(self, request):
        body, refused = await self._write(request)
        if refused is not None:
            return refused
        self.made += 1
        event = {
            "@odata.etag": 'W/"new"', "id": f"AAMkAGNew{self.made}=", "subject": body.get("subject", ""),
            "bodyPreview": body.get("body", {}).get("content", "")[:255], "body": dict(body.get("body", {"contentType": "text", "content": ""})),
            "start": stored_time(body["start"]), "end": stored_time(body["end"]), "isAllDay": False, "isCancelled": False,
            "isOrganizer": True, "showAs": "busy", "type": "singleInstance", "seriesMasterId": None, "sensitivity": "normal",
            "location": {"displayName": "", "locationType": "default"},
            "organizer": {"emailAddress": {"name": "Room 1", "address": request.match_info["mailbox"]}}, "attendees": [],
            "responseStatus": {"response": "organizer", "time": "0001-01-01T00:00:00Z"},
            "onlineMeeting": None, "onlineMeetingUrl": None,
        }
        if "transactionId" in body:     # "only returned in a response payload if an app has set it"
            event["transactionId"] = body["transactionId"]
        self.events.append(event)
        if self.lose_answer:
            self.lose_answer = False
            return web.json_response({"error": {"code": "UnknownError", "message": ""}}, status=504)
        return web.json_response(event, status=201)

    async def update_event(self, request):
        body, refused = await self._write(request)
        if refused is not None:
            return refused
        event = self._event(request.match_info["event_id"])
        if event is None:
            return web.json_response(NOT_FOUND, status=404)
        for key, value in body.items():
            event[key] = stored_time(value) if key in ("start", "end") else value
        return web.json_response(event)

    async def delete_event(self, request):
        _, refused = await self._write(request)
        if refused is not None:
            return refused
        event = self._event(request.match_info["event_id"])
        if event is None:
            return web.json_response(NOT_FOUND, status=404)
        self.events.remove(event)
        return web.Response(status=204)


@pytest.fixture
async def graph():
    stand_in = FakeGraph()
    server = TestServer(stand_in.app)
    await server.start_server()
    stand_in.base = str(server.make_url("")).rstrip("/")
    yield stand_in
    await server.close()


@pytest.fixture
def secret_file(tmp_path):
    path = tmp_path / "microsoft-credentials.json"
    path.write_text(json.dumps({"client_secret": SECRET}))
    path.chmod(0o600)
    return path


def credentials(secret_file):
    return {"tenant_id": TENANT, "client_id": CLIENT, "client_secret_file": str(secret_file)}


async def signed_in(graph, secret_file):
    provider = graph.provider()
    assert await provider.authenticate(credentials(secret_file)), provider.problem
    return provider


def week(provider, calendar_id=ROOM, **more):
    return provider.get_events(calendar_id, WEEK_START - timedelta(hours=1), WEEK_START + timedelta(days=7), **more)


# --- the sign-in


class TestSignIn:
    async def test_the_application_signs_in_with_the_client_credentials_grant(self, graph, secret_file, caplog):
        with caplog.at_level(logging.DEBUG):
            provider = await signed_in(graph, secret_file)
            await week(provider)
        assert provider.is_authenticated and provider.name == "microsoft" and provider.display_name == "Microsoft 365"
        assert graph.token_requests == [{"tenant": TENANT, "content_type": "application/x-www-form-urlencoded", "client_id": CLIENT,
                                         "client_secret": SECRET, "scope": SCOPE, "grant_type": "client_credentials"}]
        assert SCOPE == "https://graph.microsoft.com/.default"
        # neither the secret nor the token is ever in the journal, or in what the provider keeps as its credentials
        assert SECRET not in caplog.text and "token-1" not in caplog.text
        assert SECRET not in str(provider._credentials)

    async def test_a_refused_secret_says_what_to_do_and_never_repeats_the_secret(self, graph, tmp_path, caplog):
        wrong = tmp_path / "wrong.json"
        wrong.write_text(json.dumps({"client_secret": "the-secret-ID-not-its-value"}))
        provider = graph.provider()
        with caplog.at_level(logging.DEBUG):
            assert not await provider.authenticate(credentials(wrong))
        assert not provider.is_authenticated
        assert "AADSTS7000215" in provider.problem and "the client secret is wrong" in provider.problem
        assert "the-secret-ID-not-its-value" not in provider.problem + caplog.text
        assert "Invalid client secret provided" not in provider.problem   # Entra's own description stays out

    async def test_an_expired_secret_is_named(self, graph, secret_file):
        graph.refuse_sign_in = (401, {"error": "invalid_client", "error_codes": [7000222], "error_description": "AADSTS7000222: expired"})
        provider = graph.provider()
        assert not await provider.authenticate(credentials(secret_file))
        assert "the client secret has expired" in provider.problem

    @pytest.mark.parametrize("tenant", ["common", "organizations", "consumers", "", "ten ant", "a/b", "../x"])
    async def test_only_a_tenants_own_id_or_domain_is_signed_in_to(self, graph, secret_file, tenant):
        provider = graph.provider()
        assert not await provider.authenticate(dict(credentials(secret_file), tenant_id=tenant))
        assert "microsoft_tenant_id" in provider.problem
        assert graph.token_requests == []       # nothing was sent anywhere

    async def test_a_missing_secret_file_is_said_without_a_request(self, graph, tmp_path):
        provider = graph.provider()
        assert not await provider.authenticate(dict(credentials(tmp_path / "none.json")))
        assert "credentials file not found or unreadable" in provider.problem and graph.token_requests == []

    async def test_a_sign_in_service_out_of_reach_is_said(self, secret_file):
        provider = MicrosoftCalendarProvider(graph_url="http://127.0.0.1:9/v1.0", login_url="http://127.0.0.1:9")
        assert not await provider.authenticate(credentials(secret_file))
        assert "could not be reached" in provider.problem and SECRET not in provider.problem

    async def test_events_are_not_asked_for_before_the_sign_in(self, graph):
        assert await week(graph.provider()) == []
        assert graph.requests == []


class TestSecretFile:
    def test_reads_the_secret_settings_saves(self, secret_file):
        assert read_client_secret(str(secret_file)) == SECRET

    @pytest.mark.parametrize("content", ["", "not json", "[]", "{}", '{"client_secret": ""}', '{"client_secret": 5}'])
    def test_a_file_that_is_not_one_is_refused_in_words(self, tmp_path, content):
        path = tmp_path / "bad.json"
        path.write_text(content)
        with pytest.raises(ValueError, match="is not a Microsoft credentials file"):
            read_client_secret(str(path))


# --- the token's life


class TestToken:
    async def test_one_token_serves_until_it_is_about_to_run_out(self, graph, secret_file):
        provider = await signed_in(graph, secret_file)
        now = [1000.0]
        provider._clock = lambda: now[0]
        provider._token_until = now[0] + 3599 - 300        # as the sign-in set it: five minutes before the hour is up
        await week(provider)
        await week(provider)
        assert len(graph.token_requests) == 1
        now[0] += 3599 - 301
        await week(provider)
        assert len(graph.token_requests) == 1              # still inside its life
        now[0] += 2                                        # five minutes before it runs out: a new one
        await week(provider)
        assert len(graph.token_requests) == 2
        assert graph.views()[-1][2]["Authorization"] == "Bearer token-2"

    async def test_a_401_is_answered_with_a_fresh_token_and_the_read_goes_on(self, graph, secret_file):
        graph.events = [graph_event("e1", "Standup")]
        provider = await signed_in(graph, secret_file)
        graph.valid.clear()                                # Graph no longer takes token-1 (revoked, or run out early)
        events = await week(provider)
        assert [e.title for e in events] == ["Standup"]
        assert graph.tokens == ["token-1", "token-2"]
        assert [r[2]["Authorization"] for r in graph.views()] == ["Bearer token-1", "Bearer token-2"]

    async def test_a_second_401_fails_the_read_instead_of_asking_for_tokens_for_ever(self, graph, secret_file):
        provider = await signed_in(graph, secret_file)
        graph.valid.clear()
        graph.dead_tokens = True
        with pytest.raises(GraphError) as refused:
            await week(provider)
        assert refused.value.status == 401 and len(graph.views()) == 2 and len(graph.tokens) == 2


# --- the week: pages, recurring meetings, all-day and cancelled events


class TestCalendarView:
    async def test_asks_for_the_mailboxs_calendar_view_in_utc_with_the_invitation_as_text(self, graph, secret_file):
        provider = await signed_in(graph, secret_file)
        await week(provider)
        path, query, headers = graph.views()[0]
        assert path == f"/v1.0/users/{ROOM}/calendar/calendarView"
        assert query["startDateTime"] == "2026-11-30T07:00:00" and query["endDateTime"] == "2026-12-07T08:00:00"   # UTC, no offset
        assert query["$orderby"] == "start/dateTime" and query["$top"] == "50"
        assert {"id", "subject", "start", "end", "isAllDay", "isCancelled", "type", "seriesMasterId", "body", "location",
                "onlineMeeting", "responseStatus"} <= set(query["$select"].split(","))
        assert headers["Prefer"] == PREFER == 'outlook.timezone="UTC", outlook.body-content-type="text"'
        assert headers["Authorization"] == "Bearer token-1"

    async def test_follows_every_page_and_gives_the_bookings_in_start_order(self, graph, secret_file):
        graph.page_size = 2
        graph.events = [graph_event(f"e{n}", f"Meeting {n}", start=WEEK_START + timedelta(hours=n)) for n in (3, 1, 5, 2, 4)]
        provider = await signed_in(graph, secret_file)
        events = await week(provider)
        assert [e.title for e in events] == ["Meeting 1", "Meeting 2", "Meeting 3", "Meeting 4", "Meeting 5"]
        views = graph.views()
        assert [v[1].get("$skip") for v in views] == [None, "2", "4"]
        # the next page is asked for as Graph's link wrote it: the same question, not one the provider rebuilt
        assert all(v[1]["startDateTime"] == "2026-11-30T07:00:00" and v[1]["$top"] == "50" for v in views)
        assert all(e.calendar_id == ROOM for e in events)

    async def test_stops_at_the_number_asked_for(self, graph, secret_file):
        graph.page_size = 2
        graph.events = [graph_event(f"e{n}", f"Meeting {n}", start=WEEK_START + timedelta(hours=n)) for n in range(1, 8)]
        provider = await signed_in(graph, secret_file)
        events = await week(provider, max_results=3)
        assert [e.title for e in events] == ["Meeting 1", "Meeting 2", "Meeting 3"]
        assert len(graph.views()) == 2 and graph.views()[0][1]["$top"] == "3"

    async def test_a_recurring_series_is_one_booking_per_occurrence(self, graph, secret_file):
        """Graph's calendarView expands a series: each occurrence is an event of its own, with the series master's id."""
        graph.events = [
            graph_event("occ-mon", "Weekly sync", start=WEEK_START, kind="occurrence", series="master-1"),
            graph_event("occ-tue", "Weekly sync", start=WEEK_START + timedelta(days=1), kind="occurrence", series="master-1"),
            graph_event("occ-wed", "Weekly sync (moved)", start=WEEK_START + timedelta(days=2, hours=3), kind="exception", series="master-1"),
            graph_event("single", "One-off", start=WEEK_START + timedelta(hours=2)),
        ]
        provider = await signed_in(graph, secret_file)
        events = {e.id: e for e in await week(provider)}
        assert len(events) == 4
        assert all(events[key].is_recurring and events[key].recurrence_id == "master-1" for key in ("occ-mon", "occ-tue", "occ-wed"))
        assert events["occ-wed"].start_time == WEEK_START + timedelta(days=2, hours=3)
        assert not events["single"].is_recurring and events["single"].recurrence_id is None

    async def test_an_occurrence_given_on_two_pages_is_one_booking(self, graph, secret_file):
        graph.page_size = 1
        graph.events = [graph_event("e1", "Standup"), graph_event("e1", "Standup"), graph_event("e2", "Review", start=WEEK_START + timedelta(hours=1))]
        provider = await signed_in(graph, secret_file)
        assert [e.id for e in await week(provider)] == ["e1", "e2"]

    async def test_times_are_utc_instants_whatever_the_decimals(self, graph, secret_file):
        graph.events = [graph_event("e1", "Standup", start=datetime(2026, 11, 30, 15, 30, tzinfo=timezone.utc), minutes=45)]
        provider = await signed_in(graph, secret_file)
        event = (await week(provider))[0]
        assert event.start_time == datetime(2026, 11, 30, 15, 30, tzinfo=timezone.utc) and event.start_time.tzinfo is not None
        assert event.end_time - event.start_time == timedelta(minutes=45) and not event.is_all_day

    async def test_an_all_day_event_is_the_devices_own_day(self, graph, secret_file):
        day = datetime(2026, 12, 2, tzinfo=timezone.utc)
        graph.events = [graph_event("allday", "Office closed", start=day, all_day=True)]
        provider = await signed_in(graph, secret_file)
        event = (await week(provider))[0]
        local = datetime.now().astimezone().tzinfo
        assert event.is_all_day
        assert event.start_time == datetime(2026, 12, 2, tzinfo=local) and event.end_time == datetime(2026, 12, 3, tzinfo=local)

    async def test_a_cancelled_event_is_marked_and_a_declined_one_too(self, graph, secret_file):
        graph.events = [graph_event("gone", "Canceled: Budget", cancelled=True),
                        graph_event("no", "Clash", response="declined", start=WEEK_START + timedelta(hours=1)),
                        graph_event("maybe", "Maybe", response="tentativelyAccepted", start=WEEK_START + timedelta(hours=2)),
                        graph_event("own", "Room's own", response="organizer", start=WEEK_START + timedelta(hours=3))]
        provider = await signed_in(graph, secret_file)
        events = {e.id: e for e in await week(provider)}
        assert events["gone"].status == "cancelled" and events["no"].response_status == "declined"
        assert events["maybe"].response_status == "tentative" and events["maybe"].status == "confirmed"
        assert events["own"].response_status == "accepted"

    async def test_an_event_that_cannot_be_read_is_left_out_and_the_rest_kept(self, graph, secret_file, caplog):
        broken = graph_event("broken", "Secret plans")
        del broken["start"]
        graph.events = [broken, graph_event("e1", "Standup")]
        provider = await signed_in(graph, secret_file)
        assert [e.id for e in await week(provider)] == ["e1"]
        assert "Could not read a Microsoft 365 event" in caplog.text and "Secret plans" not in caplog.text

    async def test_a_zone_the_device_knows_is_read_and_one_it_does_not_fails_the_read(self, graph, secret_file):
        event = graph_event("e1", "Standup")
        event["start"] = {"dateTime": "2026-11-30T09:00:00.0000000", "timeZone": "Europe/Paris"}
        event["end"] = {"dateTime": "2026-11-30T09:30:00.0000000", "timeZone": "Europe/Paris"}
        graph.events = [event]
        provider = await signed_in(graph, secret_file)
        assert (await week(provider))[0].start_time == datetime(2026, 11, 30, 8, 0, tzinfo=timezone.utc)
        event["start"]["timeZone"] = event["end"]["timeZone"] = "Pacific Standard Time"    # Graph's Windows name: not UTC as asked
        with pytest.raises(GraphError, match="Pacific Standard Time"):
            await week(provider)

    async def test_a_private_meeting_keeps_its_name_off_the_door(self, graph, secret_file):
        graph.events = [graph_event("p1", "Reorganization", sensitivity="private", body=f"Join {ZOOM}")]
        provider = await signed_in(graph, secret_file)
        event = (await week(provider))[0]
        assert event.title == "Private meeting" and event.meeting_url == ZOOM

    async def test_a_link_to_the_next_page_that_leaves_graph_is_refused(self, graph, secret_file):
        provider = await signed_in(graph, secret_file)
        graph.script = [(200, {}, {"value": [graph_event("e1", "Standup")], "@odata.nextLink": "https://evil.example/v1.0/users/x/calendarView?$skip=1"})]
        with pytest.raises(GraphError, match="does not lead to Graph"):
            await week(provider)
        assert len(graph.views()) == 1     # the token went nowhere else

    async def test_an_answer_with_no_list_fails_the_read(self, graph, secret_file):
        provider = await signed_in(graph, secret_file)
        graph.script = [(200, {}, {"unexpected": True})]
        with pytest.raises(GraphError, match="no list of events"):
            await week(provider)

    async def test_a_refusal_is_said_by_its_status_and_code_never_its_message(self, graph, secret_file):
        provider = await signed_in(graph, secret_file)
        graph.script = [(403, {}, {"error": {"code": "ErrorAccessDenied", "message": "Access is denied for room1's item 'Budget review'."}})]
        with pytest.raises(GraphError) as refused:
            await week(provider)
        assert str(refused.value) == "Microsoft Graph answered HTTP 403 (ErrorAccessDenied)" and refused.value.status == 403


# --- a busy Graph


class TestThrottling:
    async def test_a_429_with_a_short_retry_after_is_waited_out(self, graph, secret_file):
        graph.events = [graph_event("e1", "Standup")]
        provider = await signed_in(graph, secret_file)
        waits = []

        async def sleep(seconds):
            waits.append(seconds)
        provider._sleep = sleep
        graph.script = [(429, {"Retry-After": "3"}, {"error": {"code": "TooManyRequests", "message": "Please retry again later."}})]
        events = await week(provider)
        assert [e.id for e in events] == ["e1"]
        assert waits == [3.0] and len(graph.views()) == 2

    async def test_a_long_retry_after_fails_the_read_and_graph_is_left_alone_until_then(self, graph, secret_file):
        graph.events = [graph_event("e1", "Standup")]
        provider = await signed_in(graph, secret_file)
        now = [5000.0]
        provider._clock = lambda: now[0]
        provider._token_until = now[0] + 3000
        waits = []

        async def sleep(seconds):
            waits.append(seconds)
        provider._sleep = sleep
        graph.script = [(429, {"Retry-After": "120"}, {"error": {"code": "TooManyRequests"}})]
        with pytest.raises(GraphThrottled, match="asked the room to wait 120 s"):
            await week(provider)
        assert waits == [] and 120 > WAIT_AT_MOST_S
        now[0] += 60
        with pytest.raises(GraphThrottled, match="asked again in 60 s"):
            await week(provider)
        assert len(graph.views()) == 1                   # nothing was sent while Graph asked for quiet
        now[0] += 61
        assert [e.id for e in await week(provider)] == ["e1"]

    async def test_a_graph_that_stays_busy_is_not_asked_for_ever(self, graph, secret_file):
        provider = await signed_in(graph, secret_file)
        waits = []

        async def sleep(seconds):
            waits.append(seconds)
        provider._sleep = sleep
        graph.script = [(429, {"Retry-After": "1"}, {})] * 3
        with pytest.raises(GraphThrottled):
            await week(provider)
        assert waits == [1.0, 1.0] and len(graph.views()) == 3

    async def test_a_503_is_waited_out_as_a_429_is(self, graph, secret_file):
        provider = await signed_in(graph, secret_file)
        waits = []

        async def sleep(seconds):
            waits.append(seconds)
        provider._sleep = sleep
        graph.script = [(503, {"Retry-After": "2"}, {})]
        assert await week(provider) == []
        assert waits == [2.0]

    def test_retry_after_is_seconds_or_a_date_and_five_seconds_when_missing(self):
        now = datetime(2026, 11, 30, 12, 0, 0, tzinfo=timezone.utc)
        assert _retry_after("10") == 10.0 and _retry_after(None) == 5.0 and _retry_after("soon") == 5.0
        assert _retry_after("Mon, 30 Nov 2026 12:00:30 GMT", now) == 30.0
        assert _retry_after("Mon, 30 Nov 2026 11:00:00 GMT", now) == 0.0


# --- the booking's link


class TestLinks:
    def parse(self, raw=None, **fields):
        item = graph_event("m1", "Vendor call", **fields)
        item.update(raw or {})
        return MicrosoftCalendarProvider()._parse_event(item, ROOM)

    def test_a_teams_meeting_is_a_booking_the_room_cannot_join(self):
        event = self.parse(join_url=TEAMS, body=f"Join the meeting now\n{TEAMS}\nMeeting ID: 123 456 789\nPasscode: Ab3dEf")
        assert event.meeting_platform == MeetingPlatform.MICROSOFT_TEAMS
        assert event.meeting_url is None and not event.has_video_meeting
        assert event.meeting_passcode is None

    def test_a_teams_meeting_on_the_short_link_too(self):
        event = self.parse(join_url="https://teams.microsoft.com/meet/2123456789012?p=AbCdEf")
        assert event.meeting_platform == MeetingPlatform.MICROSOFT_TEAMS and event.meeting_url is None

    def test_a_zoom_link_typed_into_the_invitation_wins_over_the_teams_meeting_outlook_attaches(self):
        event = self.parse(join_url=TEAMS, body=f"We meet on Zoom: {ZOOM}\nPasscode: 940104\n\nTeams: {TEAMS}")
        assert event.meeting_platform == MeetingPlatform.ZOOM and event.meeting_url == ZOOM
        assert event.meeting_passcode == "940104"

    def test_a_zoom_link_in_the_location(self):
        event = self.parse(location=f"{ZOOM}?pwd=abc123; Room 1")
        assert event.meeting_url == f"{ZOOM}?pwd=abc123" and event.meeting_passcode is None

    def test_a_google_meet_link_is_joinable(self):
        event = self.parse(body=f"Join with Google Meet: {MEET}")
        assert event.meeting_platform == MeetingPlatform.GOOGLE_MEET and event.meeting_url == MEET

    def test_a_webex_link_is_not_joined_either(self):
        event = self.parse(body="https://example.webex.com/meet/ben")
        assert event.meeting_platform == MeetingPlatform.WEBEX and event.meeting_url is None

    def test_a_booking_with_no_link_is_an_in_person_one(self):
        event = self.parse(body="Bring the notes.")
        assert event.meeting_platform == MeetingPlatform.UNKNOWN and event.meeting_url is None

    def test_a_host_named_inside_another_link_is_not_that_platform(self):
        """croom.links sorts by the host a link names: a Zoom-looking path on another host is not Zoom."""
        url, platform = choose_link("https://evil.example/?next=zoom.us/j/123", "")
        assert (url, platform) == (None, MeetingPlatform.UNKNOWN)

    def test_an_html_invitation_is_read_as_text(self):
        """Graph is asked for text; if it answers in HTML all the same, the link and the passcode are still found."""
        html = f'<html><body><p>Join <a href="{ZOOM}">{ZOOM}</a></p><p>Passcode: <b>940104</b></p></body></html>'
        event = self.parse({"body": {"contentType": "html", "content": html}, "bodyPreview": ""})
        assert event.meeting_url == ZOOM and event.meeting_passcode == "940104"

    def test_the_preview_serves_when_there_is_no_body(self):
        event = self.parse({"body": None, "bodyPreview": f"Join {ZOOM} Passcode: 940104"})
        assert event.meeting_url == ZOOM and event.meeting_passcode == "940104"

    def test_every_link_in_a_text_is_found_once_and_the_first_is_extract_meeting_urls(self):
        text = f"Teams {TEAMS} or Zoom {ZOOM}, again {ZOOM}."
        assert extract_meeting_urls(text) == [TEAMS, ZOOM]
        assert extract_meeting_urls(text)[0] == extract_meeting_url(text)
        assert extract_meeting_urls("") == [] and extract_meeting_urls("no links here") == []


# --- the room mailbox


class TestMailbox:
    async def test_the_calendar_is_the_room_mailboxs_with_the_name_on_it(self, graph, secret_file):
        provider = await signed_in(graph, secret_file)
        assert await provider.get_calendar(ROOM) == {"id": ROOM, "name": "Room 1"}

    async def test_a_mailbox_that_is_not_there_is_a_lookup_error(self, graph, secret_file):
        provider = await signed_in(graph, secret_file)
        with pytest.raises(LookupError):
            await provider.get_calendar("nobody@example.com")

    async def test_a_mailbox_outside_the_applications_scope_is_a_lookup_error(self, graph, secret_file):
        provider = await signed_in(graph, secret_file)
        graph.script = [(403, {}, {"error": {"code": "ErrorAccessDenied", "message": "Access is denied. Check credentials and try again."}})]
        with pytest.raises(LookupError):
            await provider.get_calendar(ROOM)
        assert "Application Calendars.Read" in provider.unreadable_words(ROOM)

    @pytest.mark.parametrize("mailbox", ["", "room", "room@example.com/../../me", "a b@example.com", "room@example.com?x=1"])
    async def test_only_an_address_goes_into_graphs_path(self, graph, secret_file, mailbox):
        provider = await signed_in(graph, secret_file)
        with pytest.raises(GraphError, match="microsoft_room_mailbox"):
            await week(provider, calendar_id=mailbox)
        assert graph.requests == []


# --- the calendar service on top: the last good bookings are kept


def room_config(secret_file, **calendar):
    config = Config()
    config.data_dir = str(secret_file.parent / "data")      # where the room keeps its bookings: never this machine's own
    config.calendar.providers = ["microsoft"]
    config.calendar.microsoft_tenant_id = TENANT
    config.calendar.microsoft_client_id = CLIENT
    config.calendar.microsoft_room_mailbox = ROOM
    config.calendar.microsoft_credentials_path = str(secret_file)
    for key, value in calendar.items():
        setattr(config.calendar, key, value)
    return config


def soon(hours=1.0):
    return datetime.now(timezone.utc).replace(microsecond=0) + timedelta(hours=hours)


class TestService:
    def service(self, graph, secret_file):
        service = CalendarService.from_config(room_config(secret_file))
        service.PROVIDERS = {"microsoft": graph.provider}      # the real provider, pointed at the stand-in
        return service

    def test_from_config_reads_the_room_mailbox_and_never_carries_the_secret(self, secret_file):
        service = CalendarService.from_config(room_config(secret_file))
        assert service.config["provider"] == "microsoft" and service.config["not_configured"] is None
        assert service.config["calendar_ids"] == [ROOM]
        assert service.config["credentials"] == {"tenant_id": TENANT, "client_id": CLIENT, "client_secret_file": str(secret_file)}
        assert SECRET not in str(service.config)
        assert service.read_only is True and service.bookings is None      # the room does not book in this calendar

    @pytest.mark.parametrize("change, words", [
        ({"microsoft_tenant_id": ""}, "microsoft_tenant_id is empty"),
        ({"microsoft_tenant_id": "common"}, "must be the tenant's own ID or domain"),
        ({"microsoft_client_id": " "}, "microsoft_client_id is empty"),
        ({"microsoft_room_mailbox": ""}, "microsoft_room_mailbox is empty"),
        ({"microsoft_room_mailbox": "REPLACE_WITH_ROOM_MAILBOX"}, "still the placeholder REPLACE_WITH_ROOM_MAILBOX"),
        ({"microsoft_room_mailbox": "Room 1"}, "must be the room mailbox's address"),
        ({"microsoft_credentials_path": ""}, "no microsoft_credentials_path in the config"),
        ({"microsoft_credentials_path": "/nonexistent/microsoft-credentials.json"}, "credentials file not found or unreadable"),
    ])
    def test_what_is_missing_is_said_in_words(self, secret_file, change, words):
        assert words in microsoft_not_configured_reason(room_config(secret_file, **change).calendar)

    async def test_a_room_not_set_up_logs_one_line_and_asks_microsoft_nothing(self, graph, secret_file, caplog):
        service = CalendarService.from_config(room_config(secret_file, microsoft_room_mailbox=""))
        service.PROVIDERS = {"microsoft": graph.provider}
        with caplog.at_level(logging.INFO):
            await service.start()
            await service.stop()
        assert "Microsoft 365 calendar not configured: microsoft_room_mailbox is empty" in caplog.text
        assert graph.token_requests == [] and service.connected is False

    async def test_reads_the_week_and_drops_cancelled_and_declined_bookings(self, graph, secret_file):
        graph.events = [graph_event("e1", "Standup", start=soon(1), join_url=TEAMS, body=f"Zoom: {ZOOM}"),
                        graph_event("gone", "Canceled: Budget", start=soon(2), cancelled=True),
                        graph_event("no", "Clash", start=soon(3), response="declined"),
                        graph_event("teams", "Board call", start=soon(4), join_url=TEAMS)]
        service = self.service(graph, secret_file)
        assert await service.initialize()
        await service.refresh()
        assert [e.id for e in service.events] == ["e1", "teams"]
        assert service.connected and service.offline_since is None
        assert service.next_meeting.id == "e1" and service.next_meeting.meeting_url == ZOOM   # the Teams booking is not one to join
        assert service.provider.name == "microsoft"

    async def test_a_failed_sync_keeps_the_last_good_bookings(self, graph, secret_file, caplog):
        graph.events = [graph_event("e1", "Standup", start=soon(1)), graph_event("e2", "Review", start=soon(2))]
        service = self.service(graph, secret_file)
        assert await service.initialize()
        await service.refresh()
        before = datetime.now().astimezone()
        assert [e.id for e in service.events] == ["e1", "e2"]

        graph.script = [(500, {}, {"error": {"code": "InternalServerError", "message": "boom"}})]
        with caplog.at_level(logging.WARNING):
            await service.refresh()
        assert [e.id for e in service.events] == ["e1", "e2"]          # not an empty calendar
        assert service.connected is False
        assert service.offline_since is not None and service.offline_since <= before + timedelta(seconds=5)
        assert "Calendar poll failed, keeping the last bookings: Microsoft Graph answered HTTP 500 (InternalServerError)" in caplog.text

        graph.events.append(graph_event("e3", "Retro", start=soon(3)))
        await service.refresh()                                         # Graph answers again
        assert [e.id for e in service.events] == ["e1", "e2", "e3"]
        assert service.connected is True and service.offline_since is None

    async def test_a_page_that_fails_midway_keeps_the_last_good_bookings_whole(self, graph, secret_file):
        """A read that got its first page and not its second is no read: the room never shows half a week."""
        graph.page_size = 1
        graph.events = [graph_event("e1", "Standup", start=soon(1)), graph_event("e2", "Review", start=soon(2))]
        service = self.service(graph, secret_file)
        assert await service.initialize()
        await service.refresh()
        graph.events = [graph_event("e9", "New", start=soon(1)), graph_event("e2", "Review", start=soon(2))]
        first_page = {"value": [graph.events[0]], "@odata.nextLink": f"{graph.graph_url}/users/{ROOM}/calendar/calendarView?$skip=1"}
        graph.script = [(200, {}, first_page), (500, {}, {})]
        await service.refresh()
        assert [e.id for e in service.events] == ["e1", "e2"] and service.connected is False

    async def test_a_mailbox_the_application_may_not_read_is_reported_once_in_words(self, graph, secret_file, caplog):
        service = CalendarService.from_config(room_config(secret_file, microsoft_room_mailbox="other@example.com"))
        service.PROVIDERS = {"microsoft": graph.provider}
        with caplog.at_level(logging.DEBUG):
            assert not await service.initialize()
            assert not await service.initialize()
        warnings = [r.getMessage() for r in caplog.records if r.levelno == logging.WARNING]
        assert warnings == ["Room mailbox other@example.com not found or not open to this application: check the address, and that "
                            "the application has Application Calendars.Read on this mailbox in Exchange Online (a new grant can take "
                            "up to two hours)"]

    async def test_a_refused_sign_in_is_reported_with_its_reason(self, graph, secret_file, caplog):
        graph.refuse_sign_in = (401, {"error": "invalid_client", "error_codes": [7000222]})
        service = self.service(graph, secret_file)
        with caplog.at_level(logging.WARNING):
            assert not await service.initialize()
        assert "Could not sign in to Microsoft 365 calendar: Microsoft refused the sign-in (HTTP 401: invalid_client, AADSTS7000222)" in caplog.text
        assert "the client secret has expired" in caplog.text and SECRET not in caplog.text

    async def test_the_request_the_stand_in_saw_names_the_week_the_service_reads(self, graph, secret_file):
        service = self.service(graph, secret_file)
        assert await service.initialize()
        await service.refresh()
        query = parse_qs(urlsplit("?" + "&".join(f"{k}={v}" for k, v in graph.views()[-1][1].items())).query)
        start = datetime.fromisoformat(query["startDateTime"][0]).replace(tzinfo=timezone.utc)
        end = datetime.fromisoformat(query["endDateTime"][0]).replace(tzinfo=timezone.utc)
        now = datetime.now(timezone.utc)
        assert timedelta(minutes=59) < now - start < timedelta(minutes=61)          # from an hour ago
        assert timedelta(days=7) - timedelta(minutes=1) < end - now < timedelta(days=7) + timedelta(minutes=1)   # to a week ahead


# --- croom --check-calendar, and Settings › Check › Calendar


class TestCheckCommand:
    async def run(self, graph, config):
        out = io.StringIO()
        code = await check_calendar(config, out=out, provider_factory=graph.provider)
        return code, out.getvalue()

    async def test_proves_the_sign_in_and_the_read_and_says_who_books(self, graph, secret_file):
        graph.events = [graph_event("e1", "Design review", start=soon(1), body=f"Zoom: {ZOOM}"),
                        graph_event("e2", "Board call", start=soon(2), join_url=TEAMS),
                        graph_event("e3", "Lunch", start=soon(3)),
                        graph_event("gone", "Canceled: Budget", start=soon(4), cancelled=True)]
        code, text = await self.run(graph, room_config(secret_file))
        assert code == 0, text
        assert f"Microsoft 365: signed in as application {CLIENT}" in text
        assert f"Room mailbox: Room 1 ({ROOM})" in text
        lines = [line.rstrip() for line in text.splitlines() if line.startswith("  ")]
        assert len(lines) == 3
        assert "Design review" in lines[0] and lines[0].endswith("Zoom link")
        assert "Board call" in lines[1] and lines[1].endswith("Teams link (the room does not join Teams)")
        assert "Lunch" in lines[2] and lines[2].endswith("no video link")
        # the application of this stand-in may only read the mailbox, as every room's could before the room booked: not a failure
        assert text.rstrip().endswith(
            "Bookings: the application may only read this room mailbox, so the door sign and the room page do not book it: people "
            "book the room in Outlook. To book from the room's screens, give the application Application Calendars.ReadWrite on this "
            "mailbox in Exchange Online (a new grant can take up to two hours).")
        assert len(graph.events) == 4 and [w[0] for w in graph.writes] == ["POST"]     # the one create it tried was refused
        assert SECRET not in text and "token-1" not in text

    async def test_says_when_nothing_is_booked(self, graph, secret_file):
        code, text = await self.run(graph, room_config(secret_file))
        assert code == 0 and "No bookings in the next 7 days." in text

    async def test_a_room_not_set_up_is_told_what_is_missing_without_any_network(self, graph, secret_file):
        code, text = await self.run(graph, room_config(secret_file, microsoft_client_id=""))
        assert code == 1
        assert text.strip() == ("Microsoft 365 calendar not configured: microsoft_client_id is empty; put the Application (client) ID "
                                "in the config")
        assert graph.token_requests == []

    async def test_a_refused_sign_in_fails_with_its_reason(self, graph, secret_file):
        graph.refuse_sign_in = (400, {"error": "unauthorized_client", "error_codes": [700016]})
        code, text = await self.run(graph, room_config(secret_file))
        assert code == 1
        assert "Could not sign in to Microsoft 365: Microsoft refused the sign-in (HTTP 400: unauthorized_client, AADSTS700016)" in text
        assert "there is no application with this client ID in the tenant" in text

    async def test_a_mailbox_the_application_may_not_read_fails_with_what_to_grant(self, graph, secret_file):
        code, text = await self.run(graph, room_config(secret_file, microsoft_room_mailbox="other@example.com"))
        assert code == 1
        assert "Room mailbox other@example.com not found or not open to this application" in text
        assert "Application Calendars.Read" in text

    async def test_a_graph_that_fails_is_said_in_words_not_a_traceback(self, graph, secret_file):
        graph.script = [(200, {}, {"id": "x", "name": "Calendar", "owner": {"name": "Room 1"}}),
                        (500, {}, {"error": {"code": "InternalServerError"}})]
        code, text = await self.run(graph, room_config(secret_file))
        assert code == 1
        assert "The room mailbox's calendar could not be read: Microsoft Graph answered HTTP 500 (InternalServerError)." in text

    async def test_googles_check_is_untouched_by_a_microsoft_room(self, secret_file):
        """The first provider named is the one checked: a Google room's check never asks Microsoft anything."""
        config = room_config(secret_file, providers=["google", "microsoft"])
        out = io.StringIO()
        assert await check_calendar(config, out=out) == 1
        assert out.getvalue().startswith("Google Calendar not configured:")
