"""Which calls a room may take notes of, and what it tells them (spec 2026-11-30 AI in the room, section 3 and decisions 1 and 6, phase
3): only a Jitsi Meet call, on a server the organization has said it runs and the room may join, by the server the call is really on;
never Zoom, Google Meet or Teams; and the words told to the call, in the room's language, with a name Jitsi keeps whole."""

import pytest

from croom.core.config import Config, NotesConfig
from croom.notes.call import NAME_MAX, Call, call_refusal, servers_allowed, told
from croom.settings.schema import SettingError, check_config, config_errors

SERVER = "meet.example.org"


def notes(*servers):
    return NotesConfig(enabled=True, jitsi_servers=list(servers))


class TestWhichCalls:
    def test_no_call_allows_notes_until_a_server_is_named(self):
        assert NotesConfig().jitsi_servers == []
        refusal = call_refusal(NotesConfig(), [SERVER], "jitsi", True, SERVER)
        assert refusal.code == "call_server" and refusal.host == SERVER
        assert "is not one of the Jitsi Meet servers your organization runs" in refusal.words

    def test_a_call_on_a_server_the_organization_runs_and_the_room_may_join_allows_notes(self):
        assert call_refusal(notes(SERVER), [SERVER, "meet.jit.si"], "jitsi", True, SERVER) is None

    @pytest.mark.parametrize("platform, name", [("zoom", "Zoom"), ("google_meet", "Google Meet"), ("teams", "Teams")])
    def test_zoom_google_meet_and_teams_calls_never_do_whatever_the_list_says(self, platform, name):
        refusal = call_refusal(notes(SERVER), [SERVER], platform, True, SERVER)
        assert refusal.code == "call" and refusal.words.endswith(f"never in a {name} call")

    def test_a_jitsi_server_the_room_may_join_but_the_organization_does_not_run_does_not(self):
        refusal = call_refusal(notes(SERVER), [SERVER, "meet.jit.si"], "jitsi", True, "meet.jit.si")
        assert refusal.code == "call_server" and refusal.host == "meet.jit.si"

    def test_a_server_that_is_no_longer_one_the_room_may_join_does_not(self):
        assert servers_allowed(notes(SERVER), []) == []
        assert call_refusal(notes(SERVER), ["other.example.org"], "jitsi", True, SERVER).code == "call_server"

    def test_a_call_whose_server_cannot_be_told_or_that_the_room_is_not_in_yet_does_not(self):
        assert call_refusal(notes(SERVER), [SERVER], "jitsi", True, None).code == "call_server"
        assert call_refusal(notes(SERVER), [SERVER], "jitsi", False, SERVER).code == "call_joining"

    def test_the_servers_are_compared_as_the_room_compares_jitsi_servers(self):
        config = Config.from_dict({"notes": {"jitsi_servers": ["Meet.Example.org", "not a server", "meet.example.org:8443"]}})
        assert config.notes.jitsi_servers == [SERVER, "meet.example.org:8443"]   # what is not a server's name is left out
        assert servers_allowed(config.notes, ["MEET.example.org"]) == [SERVER]

    async def test_a_call_whose_provider_cannot_say_its_server_has_none(self):
        class Zoom:
            pass

        assert await Call("zoom", True, Zoom(), [SERVER], "Room 1").server() is None

        class Broken:
            async def notes_server(self):
                raise RuntimeError("the page is gone")

        assert await Call("jitsi", True, Broken(), [SERVER], "Room 1").server() is None


class TestSettings:
    def test_each_server_must_be_one_the_room_may_join(self):
        data = {"meeting": {"jitsi_domains": ["meet.jit.si"]}, "notes": {"jitsi_servers": [SERVER]}}
        assert config_errors(data)["notes.jitsi_servers"] == (
            "meet.example.org is not one of the room's Jitsi Meet servers: name it under Jitsi Meet servers on the Meetings page first, "
            "or take it off this list")
        with pytest.raises(SettingError):
            check_config(data)
        assert "notes.jitsi_servers" not in config_errors({"meeting": {"jitsi_domains": [SERVER]}, "notes": {"jitsi_servers": [SERVER]}})
        assert "notes.jitsi_servers" not in config_errors({"notes": {"jitsi_servers": []}})

    def test_a_server_s_name_is_all_it_takes(self):
        errors = config_errors({"meeting": {"jitsi_domains": [SERVER]}, "notes": {"jitsi_servers": [f"https://{SERVER}/Weekly"]}})
        assert "notes.jitsi_servers" in errors


class TestWhatTheCallIsTold:
    def test_in_english(self):
        words = told("Room 1")
        assert words == {
            "name": "Room 1 (taking notes)",
            "started": "Room 1 is taking notes of this meeting with an AI model. Tell the room if you object: anyone there can stop it.",
            "stopped": "Room 1 has stopped taking notes of this meeting.",
            "back": "Room 1",
        }

    def test_in_the_room_s_language(self):
        words = told("Salle 3", "fr")
        assert words["name"] == "Salle 3 (prise de notes)"
        assert words["started"].startswith("Salle 3 prend des notes de cette réunion avec un modèle d’IA.")
        assert words["stopped"] == "Salle 3 a arrêté de prendre des notes de cette réunion."
        assert told("Room 1", "xx")["name"] == "Room 1 (taking notes)"   # a language with no catalog is told in English

    def test_a_long_room_name_is_shortened_so_that_the_words_stay_whole(self):
        room = "The big conference room on the third floor, east wing"
        words = told(room)
        assert len(words["name"]) <= NAME_MAX and words["name"].endswith(" (taking notes)")
        assert words["name"].startswith("The big conference room") and words["back"] == room[:NAME_MAX]
        assert len(told(room, "fa")["name"]) <= NAME_MAX
