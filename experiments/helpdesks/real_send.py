"""
Report a problem against a real GLPI (12.0.3 and 11.0.14) and a real Zammad (7.3.1), in containers made by up.sh (spec 2026-12-08 report
a problem, section 7). Not a test of the suite, and nothing the room runs: it prints what each step got, PASS or FAIL, and exits 1 when
anything failed.

For each helpdesk it first does, through the helpdesk's own API and as its administrator, what the reference asks an administrator to
do: the rooms' account (GLPI: Self-Service, a remote access key; Zammad: a customer, given the right to make a token, which then makes
its own), the API client and its App-Token (GLPI). The keys are made here and kept in memory; none is ever printed. Then the room's own
code (croom.report.send.Sender) runs Settings' Check and sends a report built by croom.report.build from the room of stand-ins the
tests use (tests/unit/report/room_facts.py: everything filled, and things planted that must never leave the room), and the ticket is
read back as the administrator: its title, its content as stored, its requester or customer, the attachment, the asset tag, and none of
the planted things. Then what the rooms' account can and cannot reach with its key, and the refusals the room words.

    sh experiments/helpdesks/up.sh up
    PYTHONPATH=src:. python experiments/helpdesks/real_send.py
    sh experiments/helpdesks/up.sh down
"""

import asyncio
import base64
import html
import io
import json
import os
import re
import secrets
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any, Dict, Tuple

import aiohttp

from croom.core.config import HelpdeskConfig
from croom.report.build import build, subject
from croom.report.send import ATTACHMENT, Sender, glpi_content
from tests.unit.report.room_facts import SECRETS, facts

D = Path(os.environ.get("CROOM_HELPDESKS_DIR", Path(tempfile.gettempdir()) / "croom-helpdesks"))
SETUP = json.loads((D / "setup.json").read_text())
GLPIS = (("12.0.3", "http://127.0.0.1:19181/apirest.php", "glpi-t018-glpi12-1"),
         ("11.0.14", "http://127.0.0.1:19182/apirest.php", "glpi-t018-glpi11-1"))
ZAMMAD = "http://127.0.0.1:19183"
ASSET_TAG = "A-1234"
NOTE = "Le haut-parleur grésille quand quelqu'un parle; l'écran dit <rien> & \"aucun son\"."
FAILED = []


def check(what: str, ok: bool, detail: str = "") -> bool:
    print(f"  {'PASS' if ok else 'FAIL'} {what}" + (f": {detail}" if detail else ""))
    if not ok:
        FAILED.append(what)
    return ok


def nothing_planted(text: str) -> Tuple[bool, str]:
    found = [s for s in SECRETS if s in text]
    return not found, ("found " + ", ".join(repr(s[:12]) for s in found)) if found else "none of the planted things"


def report() -> Dict[str, Any]:
    return build(facts(note=NOTE))


async def call(session: aiohttp.ClientSession, method: str, url: str, headers: Dict[str, str], body: Any = None) -> Tuple[int, Any]:
    async with session.request(method, url, headers=headers, json=body, allow_redirects=False) as response:
        raw = await response.read()
        try:
            return response.status, json.loads(raw.decode("utf-8"))
        except ValueError:
            return response.status, raw.decode("utf-8", "replace")[:200]


# --- GLPI


class GlpiAdmin:
    """The administrator "glpi", through the legacy REST API, signed in with its password (login with credentials is on)."""

    def __init__(self, session: aiohttp.ClientSession, base: str):
        self.session, self.base = session, base
        self.app = ""
        self.token = ""

    def headers(self, signed_in: bool = True) -> Dict[str, str]:
        found = {"Content-Type": "application/json"}
        if signed_in:
            found["Session-Token"] = self.token
        if self.app:
            found["App-Token"] = self.app
        return found

    async def sign_in(self) -> None:
        basic = base64.b64encode(f"glpi:{SETUP['glpi_admin']}".encode()).decode()
        status, answer = await call(self.session, "GET", f"{self.base}/initSession/",
                                    {**self.headers(False), "Authorization": f"Basic {basic}"})
        if status != 200:
            raise SystemExit(f"GLPI's administrator could not sign in: HTTP {status} {answer}")
        self.token = answer["session_token"]

    async def __call__(self, method: str, path: str, body: Any = None) -> Tuple[int, Any]:
        return await call(self.session, method, f"{self.base}/{path}", self.headers(), body)


async def glpi_room_session(session, base: str, key: str, app: str) -> Tuple[int, Any]:
    headers = {"Authorization": f"user_token {key}", "Content-Type": "application/json"}
    if app:
        headers["App-Token"] = app
    return await call(session, "GET", f"{base}/initSession/", headers)


async def glpi_page_text(base: str, ticket: int) -> str:
    """The ticket's page as GLPI's web interface shows it to the administrator, as text (a headless Chromium, signed in through
    GLPI's own login form)."""
    from playwright.async_api import async_playwright
    site = base.rsplit("/apirest.php", 1)[0]
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        try:
            page = await browser.new_page()
            await page.goto(f"{site}/")
            async with page.expect_navigation():
                await page.evaluate("""word => { document.getElementById('login_name').value = 'glpi';
                    document.getElementById('login_password').value = word;
                    HTMLFormElement.prototype.submit.call(document.querySelector('form[action$="login.php"]')); }""",
                                    SETUP["glpi_admin"])
            await page.goto(f"{site}/front/ticket.form.php?id={ticket}", wait_until="domcontentloaded")
            await page.wait_for_timeout(3000)
            return await page.evaluate("document.body.innerText")
        finally:
            await browser.close()


def console(container: str, *args: str) -> None:
    subprocess.run(["docker", "exec", container, "php", "/var/www/glpi/bin/console", *args, "--no-interaction"], check=True,
                   stdout=subprocess.DEVNULL)


async def run_glpi(version: str, base: str, container: str) -> None:
    print(f"\nGLPI {version} at {base}")
    async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=30)) as session:
        admin = GlpiAdmin(session, base)
        await admin.sign_in()
        # The administrator's setup: an API client for the rooms with an App-Token, the default client back to localhost alone
        app = secrets.token_hex(20)
        status, answer = await admin("POST", "APIClient/", {"input": {
            "name": "Croom rooms", "is_active": 1, "ipv4_range_start": SETUP["gateway"], "ipv4_range_end": SETUP["gateway"],
            "app_token": app, "dolog_method": 0}})
        check("an API client with an App-Token for the rooms' addresses", status == 201, f"HTTP {status}")
        admin.app = app
        status, _ = await admin("PUT", "APIClient/1", {"input": {"id": 1, "ipv4_range_end": "127.0.0.1"}})
        check("the default API client narrowed back to localhost", status == 200, f"HTTP {status}")
        status, profiles = await admin("GET", "Profile/?range=0-50")
        self_service = next(p["id"] for p in profiles if p["name"] == "Self-Service")
        status, answer = await admin("POST", "User/", {"input": {
            "name": "croom-rooms", "firstname": "Croom", "realname": "Rooms", "_profiles_id": self_service, "_entities_id": 0,
            "_is_recursive": 0}})
        check("the rooms' account (Self-Service, no password)", status == 201, f"HTTP {status}")
        room_id = answer["id"]
        status, rights = await admin("GET", f"User/{room_id}/Profile_User/")
        names = sorted({next((p["name"] for p in profiles if p["id"] == r["profiles_id"]), "?") for r in rights}) \
            if isinstance(rights, list) else []
        check("its only profile is Self-Service", names == ["Self-Service"], ", ".join(names) or str(rights))
        key = secrets.token_hex(20)
        status, _ = await admin("PUT", f"User/{room_id}", {"input": {"id": room_id, "api_token": key}})
        check("its remote access key, set by the administrator", status == 200, f"HTTP {status}")
        status, answer = await admin("POST", "ITILCategory/", {"input": {"name": "Meeting rooms", "is_helpdeskvisible": 1}})
        category = answer.get("id") if isinstance(answer, dict) else 0
        status, answer = await admin("POST", "Computer/", {"input": {"name": "croom-lab", "otherserial": ASSET_TAG}})
        computer = answer.get("id") if isinstance(answer, dict) else 0
        status, answer = await admin("POST", "Ticket/", {"input": {"name": "The administrator's own ticket",
                                                                    "content": "Not the rooms' business."}})
        theirs = answer.get("id") if isinstance(answer, dict) else 0

        keys = {"token": key, "app_token": app}
        config = HelpdeskConfig(enabled=True, kind="glpi", url=base, glpi_urgency=4, glpi_category=category, asset_tag=ASSET_TAG)
        sender = Sender()

        out = io.StringIO()
        code = await sender.check(config, keys, out)
        said = out.getvalue()
        check("Settings' Check takes the key and names the profile", code == 0 and "Self-Service (helpdesk interface)" in said,
              said.strip().replace("\n", " | "))

        sent = report()
        outcome = await sender.send(sent, config, keys)
        check("the room's code opens a ticket", outcome.sent and outcome.ticket.isdigit(),
              f"sent={outcome.sent} code={outcome.code} ticket={outcome.ticket} {outcome.words}")
        if not outcome.sent:
            return
        ticket = int(outcome.ticket)
        status, read = await admin("GET", f"Ticket/{ticket}")
        check("the administrator reads it back", status == 200, f"HTTP {status}")
        check("its title", read.get("name") == subject(sent), repr(read.get("name")))
        check("an incident (type 1), urgency 4, the category", (read.get("type"), read.get("urgency"), read.get("itilcategories_id"))
              == (1, 4, category), f"type {read.get('type')}, urgency {read.get('urgency')}, category {read.get('itilcategories_id')}")
        content = read.get("content") or ""
        shown = html.unescape(re.sub(r"<[^>]+>", "", re.sub(r"<br\s*/?>|</p>\s*<p>", "\n", content)))
        check("the content is stored as the room sent it", content == glpi_content(sent),
              "the same" if content == glpi_content(sent) else "changed by GLPI")
        print("    content as stored, first 200 characters: " + repr(content[:200]))
        check("the note as written, accents, quotes, <, > and & intact", f"Note: {sent['note']}" in shown,
              next((line for line in shown.splitlines() if line.startswith("Note:")), "(no note line)"))
        check("the asset tag in the content", f"Asset tag: {ASSET_TAG}" in shown)
        page = await glpi_page_text(base, ticket)
        check("GLPI's ticket page shows the note as written", f"Note: {sent['note']}" in page,
              next((line.strip() for line in page.splitlines() if "Note:" in line), "(no note line on the page)"))
        check("and the room's lines one under the other", "Name: Lab\nLocation: 2nd floor" in page)
        check("one line per field (the room's lines, in order)", "\nThe room\nName: Lab\nLocation: 2nd floor\n" in shown)
        ok, detail = nothing_planted(json.dumps(read) + shown)
        check("nothing planted in the room is in the ticket", ok, detail)
        status, people = await admin("GET", f"Ticket/{ticket}/Ticket_User/")
        requesters = [p["users_id"] for p in people if p.get("type") == 1] if isinstance(people, list) else []
        check("its requester is the rooms' account", requesters == [room_id], f"requesters {requesters}, rooms' account {room_id}")
        check("written by the rooms' account", read.get("users_id_recipient") == room_id, f"users_id_recipient {read.get('users_id_recipient')}")

        # What the rooms' account can reach with its key
        status, answer = await glpi_room_session(session, base, key, app)
        room_token = answer.get("session_token", "") if isinstance(answer, dict) else ""
        room_headers = {"Session-Token": room_token, "App-Token": app, "Content-Type": "application/json"}
        status, answer = await call(session, "GET", f"{base}/Ticket/{theirs}", room_headers)
        check("it cannot read another user's ticket", status in (401, 403, 404), f"HTTP {status} {str(answer)[:120]}")
        status, answer = await call(session, "GET", f"{base}/Ticket/?range=0-50", room_headers)
        mine = sorted(t["id"] for t in answer) if isinstance(answer, list) else []
        check("its list of tickets is its own", theirs not in mine and ticket in mine, f"HTTP {status}, ids {mine}")
        status, answer = await call(session, "GET", f"{base}/User/?range=0-50", room_headers)
        check("it cannot list GLPI's users", status in (401, 403) or (isinstance(answer, list) and len(answer) <= 1),
              f"HTTP {status}, {len(answer) if isinstance(answer, list) else str(answer)[:120]}")
        status, answer = await call(session, "POST", f"{base}/Ticket/", room_headers, {"input": {
            "name": "Croom: link test", "content": "Linking the room computer", "type": 1, "items_id": {"Computer": [computer]}}})
        linked_ticket = answer.get("id") if isinstance(answer, dict) else None
        status2, links = await admin("GET", f"Ticket/{linked_ticket}/Item_Ticket/") if linked_ticket else (0, [])
        linked = [(x.get("itemtype"), x.get("items_id")) for x in links] if isinstance(links, list) else []
        print(f"    items_id: the ticket was {'opened' if linked_ticket else 'refused'} (HTTP {status}); its links: {linked or 'none'}")
        status, _ = await call(session, "GET", f"{base}/killSession/", room_headers)
        after, answer = await call(session, "GET", f"{base}/getMyProfiles/", room_headers)
        check("killSession, as the room sends it, ends the session", status == 200 and after == 401,
              f"killSession HTTP {status}, then HTTP {after} {str(answer)[:60]}")

        # The refusals the room words
        for what, changed, expected in (
                ("no App-Token", {"token": key}, "GLPI's API client asks for an App-Token"),
                ("a wrong App-Token", {"token": key, "app_token": "0" * 40}, "GLPI refused the App-Token"),
                ("a wrong remote access key", {"token": "0" * 40, "app_token": app}, "GLPI refused the remote access key")):
            outcome = await sender.send(sent, config, changed)
            check(f"{what}: refused, not tried again, in the room's words", not outcome.sent and not outcome.again
                  and outcome.words.startswith(expected), f"code {outcome.code}: {outcome.words}")
        console(container, "config:set", "enable_api_login_external_token", "0")
        try:
            outcome = await sender.send(sent, config, keys)
            check("login with an external token off: refused in the room's words", not outcome.sent
                  and outcome.words.startswith("GLPI does not allow a sign-in with a key"), f"code {outcome.code}: {outcome.words}")
        finally:
            console(container, "config:set", "enable_api_login_external_token", "1")

        # Check's warning for an account with the central interface: the administrator's own key
        admin_key = secrets.token_hex(20)
        await admin("PUT", "User/2", {"input": {"id": 2, "api_token": admin_key}})
        out = io.StringIO()
        await sender.check(config, {"token": admin_key, "app_token": app}, out)
        check("Check warns for an account with the central interface", "Warning: this profile has GLPI's central interface" in
              out.getvalue(), out.getvalue().strip().replace("\n", " | "))
        await admin("GET", "killSession/")


# --- Zammad


async def run_zammad() -> None:
    print(f"\nZammad at {ZAMMAD}")
    api = f"{ZAMMAD}/api/v1"
    json_type = {"Content-Type": "application/json"}

    def basic(login: str, word: str) -> Dict[str, str]:
        return {**json_type, "Authorization": "Basic " + base64.b64encode(f"{login}:{word}".encode()).decode()}

    async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=60)) as session:
        admin = basic("admin@example.org", SETUP["zammad_admin"])
        status, version = await call(session, "GET", f"{api}/version", admin)
        print(f"    version: {version.get('version') if isinstance(version, dict) else version}")
        status, settings = await call(session, "GET", f"{api}/settings", admin)
        token_access = next((s for s in settings if s.get("name") == "api_token_access"), {}) if isinstance(settings, list) else {}
        check("token access is a setting, on by default", token_access.get("state_current", {}).get("value") is True,
              f"{token_access.get('title')!r} in area {token_access.get('area')!r}: {token_access.get('state_current')}")

        word = secrets.token_urlsafe(18)
        status, room = await call(session, "POST", f"{api}/users", admin, {
            "firstname": "Croom", "lastname": "Rooms", "email": "rooms@example.org", "login": "rooms@example.org", "password": word,
            "roles": ["Customer"]})
        check("the rooms' account, a customer", status == 201, f"HTTP {status}")
        room_id = room["id"]
        status, other = await call(session, "POST", f"{api}/users", admin, {
            "firstname": "Other", "lastname": "Customer", "email": "other@example.org", "roles": ["Customer"]})
        other_id = other.get("id")
        status, theirs = await call(session, "POST", f"{api}/tickets", admin, {
            "title": "Another customer's ticket", "group": "Users", "customer_id": other_id,
            "article": {"subject": "Theirs", "body": "Not the rooms' business.", "type": "note", "internal": False}})
        theirs_id = theirs.get("id") if isinstance(theirs, dict) else None

        room_basic = basic("rooms@example.org", word)
        status, answer = await call(session, "POST", f"{api}/user_access_token", room_basic,
                                    {"name": "croom", "permission": ["ticket.customer"]})
        check("a plain customer cannot make a token", status in (401, 403), f"HTTP {status} {str(answer)[:120]}")
        status, role = await call(session, "POST", f"{api}/roles", admin, {
            "name": "Croom rooms", "permissions": ["user_preferences.access_token"], "active": True, "default_at_signup": False})
        status, role = await call(session, "GET", f"{api}/roles/{role.get('id')}?expand=true", admin)
        check("a role of its own with user_preferences.access_token alone", role.get("permissions") ==
              ["user_preferences.access_token"], f"HTTP {status}, permissions {role.get('permissions')}")
        status, _ = await call(session, "PUT", f"{api}/users/{room_id}", admin, {"roles": ["Customer", "Croom rooms"]})
        check("the rooms' account given that role besides Customer", status == 200, f"HTTP {status}")
        status, answer = await call(session, "POST", f"{api}/user_access_token", room_basic,
                                    {"name": "croom", "permission": ["ticket.customer"]})
        made = answer.get("token", "") if isinstance(answer, dict) else ""
        check("then it makes its own token, with ticket.customer alone", status in (200, 201) and bool(made), f"HTTP {status}")

        keys = {"token": made}
        config = HelpdeskConfig(enabled=True, kind="zammad", url=ZAMMAD, zammad_group="Users", asset_tag=ASSET_TAG)
        sender = Sender()
        out = io.StringIO()
        code = await sender.check(config, keys, out)
        said = out.getvalue()
        check("Settings' Check takes the token, names the roles, no warning", code == 0 and "Customer" in said and "Warning" not in said,
              said.strip().replace("\n", " | "))
        status, me = await call(session, "GET", f"{api}/users/me?expand=true", {"Authorization": f"Token token={made}"})
        print(f"    users/me?expand=true: roles {me.get('roles')}, keys with 'permission': "
              f"{[k for k in me if 'permission' in k] if isinstance(me, dict) else '?'}")

        sent = report()
        outcome = await sender.send(sent, config, keys)
        check("the room's code opens a ticket", outcome.sent and bool(outcome.ticket),
              f"sent={outcome.sent} code={outcome.code} ticket={outcome.ticket} {outcome.words}")
        if not outcome.sent:
            return
        status, tickets = await call(session, "GET", f"{api}/tickets?per_page=100&expand=true", admin)
        read = next((t for t in tickets if str(t.get("number")) == outcome.ticket), None) if isinstance(tickets, list) else None
        check("the administrator finds it by the number the room was told", read is not None, outcome.ticket)
        if read is None:
            return
        check("its title", read.get("title") == subject(sent), repr(read.get("title")))
        check("its group, its customer the rooms' account", (read.get("group"), read.get("customer_id")) == ("Users", room_id),
              f"group {read.get('group')!r}, customer {read.get('customer')!r}")
        status, articles = await call(session, "GET", f"{api}/ticket_articles/by_ticket/{read['id']}?expand=true", admin)
        first = articles[0] if isinstance(articles, list) and articles else {}
        check("one article, from the Customer, of type web, not internal, plain text",
              (len(articles), first.get("sender"), first.get("type"), first.get("internal"), first.get("content_type"))
              == (1, "Customer", "web", False, "text/plain"),
              f"{len(articles)} article(s): {first.get('sender')}, {first.get('type')}, internal {first.get('internal')}, "
              f"{first.get('content_type')}")
        text = first.get("body") or ""
        check("the note as written", f"Note: {sent['note']}" in text)
        check("the asset tag in the article", f"Asset tag: {ASSET_TAG}" in text)
        attachments = first.get("attachments") or []
        check("one attachment, croom-report.json", [a.get("filename") for a in attachments] == [ATTACHMENT],
              str([(a.get("filename"), a.get("size"), (a.get("preferences") or {}).get("Content-Type")) for a in attachments]))
        attached = {}
        if attachments:
            url = f"{api}/ticket_attachment/{read['id']}/{first['id']}/{attachments[0]['id']}"
            async with session.get(url, headers=admin) as response:
                attached = json.loads(await response.read())
        check("the attachment is the report, field by field", attached == sent)
        check("the asset tag in the attachment", attached.get("room", {}).get("assetTag") == ASSET_TAG)
        ok, detail = nothing_planted(json.dumps(read) + json.dumps(articles) + json.dumps(attached))
        check("nothing planted in the room is in the ticket", ok, detail)

        # What the rooms' token can reach
        token_header = {"Authorization": f"Token token={made}"}
        status, answer = await call(session, "GET", f"{api}/tickets/{theirs_id}", token_header)
        check("it cannot read another customer's ticket", status in (401, 403, 404), f"HTTP {status}")
        status, answer = await call(session, "GET", f"{api}/tickets?per_page=100", token_header)
        mine = sorted(t["id"] for t in answer) if isinstance(answer, list) else []
        check("its list of tickets is its own", theirs_id not in mine and read["id"] in mine, f"HTTP {status}, ids {mine}")
        status, answer = await call(session, "GET", f"{api}/users", token_header)
        listed = sorted(u.get("id") for u in answer) if isinstance(answer, list) else []
        check("it cannot list Zammad's users", status in (401, 403) or listed in ([], [room_id]), f"HTTP {status}, ids {listed}")
        status, answer = await call(session, "GET", f"{api}/users/{other_id}", token_header)
        check("it cannot read another customer", status in (401, 403, 404), f"HTTP {status}")
        status, answer = await call(session, "GET", f"{api}/users/me", {"Authorization": f"Bearer {made}"})
        print(f"    the Bearer form of the same token: HTTP {status}")

        # The refusals the room words
        outcome = await sender.send(sent, config, {"token": "0" * 40})
        check("a wrong token: refused, not tried again", not outcome.sent and not outcome.again and outcome.code == "login",
              f"code {outcome.code}: {outcome.words}")
        wrong_group = HelpdeskConfig(enabled=True, kind="zammad", url=ZAMMAD, zammad_group="Nowhere")
        outcome = await sender.send(sent, wrong_group, keys)
        check("a group that does not exist: refused, not tried again", not outcome.sent and not outcome.again,
              f"code {outcome.code}: {outcome.words}")
        async with session.post(f"{api}/tickets", headers={**json_type, **token_header}, json={
                "title": "x", "group": "Nowhere", "article": {"body": "x", "type": "web", "sender": "Customer"}}) as response:
            print(f"    what Zammad answers a customer's ticket in a group that does not exist: HTTP {response.status} "
                  f"{(await response.text())[:160]}")

        # Check's warning for an agent: the administrator's own token
        status, answer = await call(session, "POST", f"{api}/user_access_token", admin,
                                    {"name": "admin-check", "permission": ["ticket.agent", "admin.user"]})
        agent = answer.get("token", "") if isinstance(answer, dict) else ""
        out = io.StringIO()
        await sender.check(config, {"token": agent}, out)
        check("Check warns for an agent or administrator", "Warning: this account is an agent or an administrator" in out.getvalue(),
              out.getvalue().strip().replace("\n", " | "))


async def main() -> int:
    for version, base, container in GLPIS:
        await run_glpi(version, base, container)
    await run_zammad()
    print(f"\n{'All passed' if not FAILED else str(len(FAILED)) + ' failed: ' + '; '.join(FAILED)}")
    return 1 if FAILED else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
