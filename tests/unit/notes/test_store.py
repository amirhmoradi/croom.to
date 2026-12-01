"""The notes on the room computer (spec 2026-11-30 AI in the room, section 9 point 8): one file per meeting, mode 600, encrypted under a
key that is only in the link. The file cannot be read without the link (no word of the notes is on the disk), a wrong id and a wrong key
are the same miss, Delete now deletes, and each file goes at its hour, by a clock the test holds."""

import os
import stat

import pytest

from croom.notes import store as store_module
from croom.notes.store import ID_LENGTH, KEY_LENGTH, NotesStore, key_check, name_of, new_link, well_formed

NOTES = "## Summary\nThe launch moves to Thursday. Sam tells the customer by Monday.\n## Decisions\n- Freeze the design today."
WORDS = [{"at": "00:00:04", "where": "In the room", "text": "We agreed to move the launch to Thursday."},
         {"at": "00:01:10", "where": "In the room", "text": "Sam will tell the customer by Monday."}]


class Clock:
    def __init__(self, now=1_764_500_000.0):
        self.now = now

    def __call__(self):
        return self.now


@pytest.fixture
def clock():
    return Clock()


@pytest.fixture
def notes_store(tmp_path, clock):
    return NotesStore(tmp_path / "notes", clock=clock)


def content():
    return {"notes": NOTES, "words": WORDS, "written_at": "2026-11-30T15:00:00+01:00"}


def test_a_link_is_96_bits_of_id_and_128_of_key_from_secrets_and_never_the_same_twice():
    links = {new_link() for _ in range(200)}
    assert len(links) == 200
    for link_id, key in links:
        assert (len(link_id), len(key)) == (ID_LENGTH, KEY_LENGTH) == (16, 22)
        assert well_formed(link_id, key)
    assert not well_formed("short", "key") and not well_formed("a" * 16, "b" * 21) and not well_formed("../../etc/passw", "x" * 22)


def test_the_file_is_mode_600_named_by_the_ids_hash_and_holds_no_word_of_the_notes(notes_store, clock):
    link_id, key = new_link()
    path = notes_store.save(link_id, key, content(), clock.now + 24 * 3600)
    assert path.name == name_of(link_id) and link_id not in path.name
    assert stat.S_IMODE(path.stat().st_mode) == 0o600 and stat.S_IMODE(path.parent.stat().st_mode) == 0o700
    on_disk = path.read_bytes()
    for word in ("launch", "Thursday", "Sam", "customer", "Summary", "Freeze", "In the room", link_id, key):
        assert word.encode() not in on_disk
        assert word.encode("utf-16-le") not in on_disk
    assert [p.name for p in path.parent.iterdir()] == [path.name]      # nothing beside it: no key, no copy


def test_only_the_link_opens_the_notes_and_a_wrong_id_or_key_is_the_same_miss(notes_store, clock):
    link_id, key = new_link()
    notes_store.save(link_id, key, content(), clock.now + 3600)
    opened = notes_store.open(link_id, key)
    assert opened["notes"] == NOTES and opened["words"] == WORDS and opened["delete_at"] == clock.now + 3600
    other_id, other_key = new_link()
    assert notes_store.open(link_id, other_key) is None          # the right id with a wrong key
    assert notes_store.open(other_id, key) is None               # a wrong id with the right key
    assert notes_store.open(other_id, other_key) is None
    assert notes_store.open(link_id, key[:-1] + ("A" if key[-1] != "A" else "B")) is None
    assert notes_store.open("", "") is None and notes_store.open(link_id, "") is None


def test_a_file_moved_to_another_name_does_not_open(notes_store, clock):
    """The file's name is part of what is sealed: a file copied under another link's name opens with neither link."""
    first_id, first_key = new_link()
    path = notes_store.save(first_id, first_key, content(), clock.now + 3600)
    second_id, _ = new_link()
    path.rename(path.parent / name_of(second_id))
    assert notes_store.open(second_id, first_key) is None and notes_store.open(first_id, first_key) is None


def test_a_miss_takes_the_same_steps_as_a_wrong_key(notes_store, clock, monkeypatch):
    """Every name is compared, and a miss decrypts a dummy as a wrong key is decrypted: one decryption and every comparison each time."""
    for _ in range(3):
        notes_store.save(*new_link(), content(), clock.now + 3600)
    link_id, key = new_link()
    notes_store.save(link_id, key, content(), clock.now + 3600)
    calls = {"compare": 0, "decrypt": 0}
    real_compare, real_aes = store_module.hmac.compare_digest, store_module.AESGCM

    def compare(a, b):
        calls["compare"] += 1
        return real_compare(a, b)

    class Counted:
        def __init__(self, key):
            self._aes = real_aes(key)

        def decrypt(self, *args):
            calls["decrypt"] += 1
            return self._aes.decrypt(*args)

    monkeypatch.setattr(store_module.hmac, "compare_digest", compare)
    monkeypatch.setattr(store_module, "AESGCM", Counted)
    seen = []
    for asked in ((link_id, new_link()[1]), (new_link()[0], key)):
        calls.update(compare=0, decrypt=0)
        assert notes_store.open(*asked) is None
        seen.append(dict(calls))
    assert seen[0] == seen[1] == {"compare": 4, "decrypt": 1}


def test_delete_now_deletes_the_file_and_an_id_alone_deletes_nothing(notes_store, clock):
    link_id, key = new_link()
    path = notes_store.save(link_id, key, content(), clock.now + 3600)
    assert notes_store.delete(link_id, new_link()[1]) is False and path.exists()
    assert notes_store.delete(link_id, key) is True
    assert not path.exists() and notes_store.open(link_id, key) is None and notes_store.count() == 0
    assert notes_store.delete(link_id, key) is False


def test_each_file_goes_at_its_hour_and_not_before(notes_store, clock):
    soon, later = new_link(), new_link()
    notes_store.save(*soon, content(), clock.now + 3600)
    notes_store.save(*later, content(), clock.now + 24 * 3600)
    clock.now += 3599
    assert notes_store.sweep() == 0 and notes_store.count() == 2
    clock.now += 1
    assert notes_store.open(*soon) is None                 # due: it does not open even before the sweep comes
    assert notes_store.sweep() == 1 and notes_store.count() == 1
    assert notes_store.open(*later)["notes"] == NOTES
    clock.now += 23 * 3600
    assert notes_store.sweep() == 1 and notes_store.count() == 0


def test_the_sweep_deletes_what_is_not_a_notes_file_and_leaves_a_save_under_way(notes_store, clock):
    notes_store.folder.mkdir(parents=True)
    (notes_store.folder / ("0" * 64)).write_bytes(b"not a notes file")
    (notes_store.folder / "stray.txt").write_text("left by something else")
    old = notes_store.folder / ".abc.partial"
    old.write_bytes(b"cut off")
    os.utime(old, (1, 1))
    under_way = notes_store.folder / ".def.partial"
    under_way.write_bytes(b"being written")
    notes_store.sweep()
    assert sorted(p.name for p in notes_store.folder.iterdir()) == [".def.partial"]


def test_the_room_keeps_a_check_of_a_key_never_the_key(notes_store):
    _, key = new_link()
    check = key_check(key)
    assert key not in check and check == key_check(key) and check != key_check(new_link()[1]) and len(check) == 64


def test_the_store_keeps_no_key_after_saving(notes_store, clock):
    link_id, key = new_link()
    notes_store.save(link_id, key, content(), clock.now + 3600)
    held = repr(vars(notes_store))
    assert key not in held and link_id not in held
