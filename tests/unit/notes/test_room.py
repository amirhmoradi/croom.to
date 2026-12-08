"""The notes of a meeting in the room (spec 2026-11-30 AI in the room, section 9, phase 2), against phase 1's stand-in services and a fake
pw-record: nothing shows until Meeting notes is on and both services are set; Take notes records into a folder in memory, Pause and go
on, the two Stops, the three-hour limit, the microphone that stops and the memory that fills; the notes are written from the pieces and
kept encrypted; the folder is emptied at every way out; the room keeps no key once they are written; and the journal learns the hosts
and how long, never a word or a link. The time is a clock the test holds."""

import logging

import pytest

from croom.core.config import NotesConfig
from croom.core.logs import NOTES_LOGGER
from croom.notes.recorder import CannotRecord
from croom.notes.room import LIMIT_S, SHOWN_S, NotesRefused, RoomNotes
from croom.notes.store import NotesStore
from croom.notes.writing import INSTRUCTIONS
from tests.unit.notes.fake_pw_record import FakePwRecord
from tests.unit.notes.stand_in import KEY, SENTENCE, SHORT_REPLY


class Clock:
    def __init__(self):
        self.now = 1_764_500_000.0

    def __call__(self):
        return self.now

    async def sleep(self, seconds):
        self.now += seconds


def held(thing, text, seen=None):
    """Whether `text` is anywhere in what `thing` holds: its attributes, and theirs, and in its lists, dicts and tuples."""
    seen = seen if seen is not None else set()
    if id(thing) in seen:
        return False
    seen.add(id(thing))
    if isinstance(thing, (str, bytes)):
        return (text in thing) if isinstance(thing, str) else (text.encode() in thing)
    if isinstance(thing, dict):
        return any(held(k, text, seen) or held(v, text, seen) for k, v in thing.items())
    if isinstance(thing, (list, tuple, set, frozenset)):
        return any(held(v, text, seen) for v in thing)
    attributes = getattr(thing, "__dict__", None)
    return attributes is not None and type(thing).__module__.startswith("croom") and held(attributes, text, seen)


class Room:
    def __init__(self, tmp_path, services, **changes):
        self.clock = Clock()
        self.fake = FakePwRecord()
        self.folder = tmp_path / "run" / "croom-notes"
        self.folder.mkdir(parents=True)
        values = dict(enabled=True, speech_address=services.openai_address, speech_model="whisper-large-v3",
                      text_address=services.openai_address, text_model="llama3.3")
        values.update(changes)
        self.config = NotesConfig(**values)
        self.free = None
        self.store = NotesStore(tmp_path / "notes", clock=self.clock)
        self.notes = RoomNotes(lambda: self.config, self.store, keys=lambda path: {"speech": KEY, "text": KEY},
                               resolver=lambda host: ("203.0.113.9",), spawn=self.fake, folder=self.folder_of, clock=self.clock,
                               sleep=self.clock.sleep, max_piece_s=10.0, free=lambda folder: self.free)
        self.no_memory = None

    def folder_of(self):
        if self.no_memory:
            raise CannotRecord(self.no_memory)
        return self.folder

    def link(self):
        path = self.notes.link_path()
        _, _, link_id, key = path.split("/")
        return link_id, key


@pytest.fixture
def journal(caplog):
    caplog.set_level(logging.INFO, logger=NOTES_LOGGER)
    return caplog


def journal_lines(caplog):
    return [r.getMessage() for r in caplog.records if r.name == NOTES_LOGGER]


async def test_nothing_is_offered_while_meeting_notes_is_off_or_its_services_are_not_set(tmp_path, services):
    for n, changes in enumerate(({"enabled": False}, {"text_model": ""}, {"speech_address": ""})):
        room = Room(tmp_path / str(n), services, **changes)
        assert room.notes.status() is None
        assert (await room.notes.card()) == {"offered": False, "state": "off"}
        with pytest.raises(NotesRefused) as refused:
            await room.notes.start()
        assert refused.value.code == "off" and room.fake.calls == []


async def test_the_card_names_where_the_sound_and_the_words_go_and_how_long_notes_are_kept(tmp_path, services):
    room = Room(tmp_path, services, keep_hours=12)
    card = await room.notes.card()
    assert card["offered"] is True and card["state"] == "ready" and card["refused"] is None
    assert card["where"] == {"speech": "127.0.0.1, on this network", "text": "127.0.0.1, on this network"}
    assert card["keep_hours"] == 12 and card["keep_words"] is True
    assert room.notes.status() == {"on": False, "paused": False}
    assert "link" not in str(card) and room.notes.link_path() is None


async def test_an_address_outside_this_network_while_that_is_not_allowed_starts_nothing(tmp_path, services):
    room = Room(tmp_path, services, text_address="https://api.mistral.ai/v1")
    card = await room.notes.card()
    assert card["where"]["text"] == "api.mistral.ai, outside this network"
    assert card["refused"]["code"] == "outside" and card["refused"]["host"] == "api.mistral.ai"
    assert card["refused"]["words"] == "api.mistral.ai is outside this network: switch on Allow services outside this network to use it"
    with pytest.raises(NotesRefused) as refused:
        await room.notes.start()
    assert refused.value.code == "outside" and room.fake.calls == [] and services.requests == []


async def test_a_room_with_no_folder_in_memory_starts_nothing(tmp_path, services):
    room = Room(tmp_path, services)
    room.no_memory = "The room cannot record: /run/user/1000 is on a ext4 filesystem, not in memory, and the room never records onto the card"
    assert (await room.notes.card())["refused"]["code"] == "memory"
    with pytest.raises(NotesRefused) as refused:
        await room.notes.start()
    assert refused.value.code == "memory" and room.fake.calls == []


async def test_a_whole_meeting_paused_once_is_written_kept_encrypted_and_its_sound_deleted(tmp_path, services, journal):
    room = Room(tmp_path, services)
    await room.notes.start()
    assert room.notes.status() == {"on": True, "paused": False}
    link_id, key = room.link()
    assert room.notes.page(link_id, key) == ("waiting", None)
    assert [p.name for p in room.folder.iterdir()] == ["take-001.wav"]
    room.clock.now += 600
    await room.notes.pause(True)
    assert room.notes.status() == {"on": True, "paused": True} and room.fake.processes[0].terminated
    room.clock.now += 300
    await room.notes.pause(False)
    assert room.notes.status() == {"on": True, "paused": False} and len(room.fake.calls) == 2
    room.clock.now += 600
    assert await room.notes.stop(True) is True
    assert room.notes.status() == {"on": False, "paused": False} and room.notes.state == "writing"
    await room.notes.written()
    assert room.notes.state == "written"
    assert list(room.folder.iterdir()) == []                                  # the sound is gone
    sent = [path for path in services.paths()]
    assert sent == ["/v1/audio/transcriptions"] * 4 + ["/v1/chat/completions"]   # two takes, each cut at its pause
    system, user = services.requests[-1][2]["messages"]
    assert system == {"role": "system", "content": INSTRUCTIONS}
    assert user["content"].splitlines()[0] == "00:00:00 In the room: This is the room checking its speech service."
    assert "00:15:00 In the room:" in user["content"]                        # the second take began 15 minutes in (10 heard, 5 paused)
    kind, content = room.notes.page(link_id, key)
    assert kind == "notes" and content["notes"] == SHORT_REPLY and content["minutes"] == 25
    assert content["words"][0] == {"at": "00:00:00", "where": "In the room", "text": "This is the room checking its speech service."}
    assert content["delete_at"] == pytest.approx(room.clock.now + 24 * 3600)
    assert room.notes.link_path() is None
    assert not held(room.notes, key) and not held(room.store, key)          # the room keeps no key once the notes are written
    lines = journal_lines(journal)
    assert lines[0] == "Meeting notes started: the sound will go to 127.0.0.1, on this network, the words to 127.0.0.1, on this network"
    assert "Meeting notes paused" in lines and "Meeting notes go on" in lines
    assert any(line.startswith("Meeting notes stopped after 25 minutes because someone stopped them at the table") for line in lines)
    assert any(line.startswith("Meeting notes written from 25 minutes of the room: the sound went to 127.0.0.1, on this network in 4 "
                               "pieces, the words to 127.0.0.1, on this network") for line in lines)
    text = "\n".join(lines)
    for secret in (link_id, key, "checking its speech service", SHORT_REPLY, "launch"):
        assert secret not in text


async def test_stop_and_throw_away_deletes_the_recording_and_sends_nothing(tmp_path, services, journal):
    room = Room(tmp_path, services)
    await room.notes.start()
    link_id, key = room.link()
    room.clock.now += 120
    await room.notes.stop(False)
    assert list(room.folder.iterdir()) == [] and services.requests == [] and room.store.count() == 0
    assert room.notes.page(link_id, key) is None and room.notes.state == "ready"
    assert (await room.notes.card())["outcome"] == {"why": "thrown", "code": "thrown"}
    assert journal_lines(journal)[-1] == ("Meeting notes stopped after 2 minutes because someone stopped them at the table and threw "
                                          "the recording away: the recording was deleted, and no notes are written")


async def test_three_hours_after_the_start_the_room_stops_and_writes_the_notes(tmp_path, services):
    room = Room(tmp_path, services)
    await room.notes.start()
    room.clock.now += LIMIT_S - 1
    await room.notes.tick()
    assert room.notes.state == "listening"
    room.clock.now += 1
    await room.notes.tick()
    assert room.notes.state == "writing" and room.notes._outcome["why"] == "limit"
    await room.notes.written()
    assert room.notes.state == "written" and room.store.count() == 1


async def test_the_room_stops_and_writes_when_the_microphone_stops_or_the_memory_fills(tmp_path, services):
    room = Room(tmp_path, services)
    await room.notes.start()
    room.fake.processes[-1].die()
    await room.notes.tick()
    assert room.notes._outcome["why"] == "microphone"
    await room.notes.written()
    room.clock.now += SHOWN_S
    await room.notes.tick()
    assert room.notes.state == "ready"
    await room.notes.start()
    room.free = 1024 * 1024
    await room.notes.tick()
    assert room.notes._outcome["why"] == "memory"
    await room.notes.written()


async def test_a_speech_service_that_fails_for_an_hour_leaves_no_notes_and_no_sound(tmp_path, services, journal):
    room = Room(tmp_path, services)
    services.misbehave["transcriptions"] = "500"
    await room.notes.start()
    link_id, key = room.link()
    await room.notes.stop(True)
    await room.notes.written()
    assert room.notes.state == "failed" and room.notes._outcome["code"] == "speech_failed"
    assert list(room.folder.iterdir()) == [] and room.store.count() == 0
    assert room.notes.page(link_id, key) == ("none", "speech_failed")
    assert room.notes.page(link_id, key[:-1] + ("A" if key[-1] != "A" else "B")) is None
    assert not held(room.notes, key)
    assert "Meeting notes could not be written (speech_failed)" in journal_lines(journal)[-1]
    room.clock.now += 24 * 3600
    await room.notes.sweep()
    assert room.notes.page(link_id, key) is None


async def test_the_room_software_s_start_empties_the_folder_and_its_stop_throws_away(tmp_path, services, journal):
    room = Room(tmp_path, services)
    (room.folder / "take-001.wav").write_bytes(b"left by a stop that was cut short")
    await room.notes.begin()
    try:
        assert list(room.folder.iterdir()) == []
        assert journal_lines(journal)[0].startswith("A recording left by the room software's last run was deleted (1 files)")
        await room.notes.start()
    finally:
        await room.notes.end()
    assert list(room.folder.iterdir()) == [] and room.notes.state == "ready" and services.requests == []
    assert "because the room software stopped" in journal_lines(journal)[-1]


async def test_notes_written_are_deleted_at_their_hour(tmp_path, services):
    room = Room(tmp_path, services, keep_hours=2)
    await room.notes.start()
    link_id, key = room.link()
    await room.notes.stop(True)
    await room.notes.written()
    room.clock.now += 2 * 3600 - 60
    await room.notes.sweep()
    assert room.notes.page(link_id, key)[0] == "notes"
    room.clock.now += 60
    await room.notes.sweep()
    assert room.notes.page(link_id, key) is None and room.store.count() == 0


async def test_the_words_are_left_out_when_the_room_keeps_the_notes_alone(tmp_path, services):
    room = Room(tmp_path, services, keep_words=False)
    await room.notes.start()
    link_id, key = room.link()
    await room.notes.stop(True)
    await room.notes.written()
    assert room.notes.page(link_id, key)[1]["words"] == []


async def test_one_meeting_at_a_time(tmp_path, services):
    room = Room(tmp_path, services)
    await room.notes.start()
    with pytest.raises(NotesRefused) as refused:
        await room.notes.start()
    assert refused.value.code == "already"
    await room.notes.stop(False)


def test_the_stand_in_hears_the_sentence_the_recording_says():
    assert SENTENCE.startswith("This is the room checking its speech service.")


async def test_the_words_are_given_the_language_model_time_limit_and_each_piece_of_sound_180_seconds(tmp_path, services, monkeypatch):
    from croom.notes import room as room_module

    given = []
    real = room_module.provider_class

    def recording(kind):
        made = real(kind)

        class Recording(made):
            def __init__(self, *args, **kwargs):
                super().__init__(*args, **kwargs)
                given.append(self.timeout_s)
        return Recording

    monkeypatch.setattr(room_module, "provider_class", recording)
    room = Room(tmp_path, services, text_timeout_seconds=2400)
    await room.notes.start()
    room.clock.now += 60
    await room.notes.stop(True)
    await room.notes.written()
    assert room.notes.state == "written" and given[-2:] == [180, 2400]
