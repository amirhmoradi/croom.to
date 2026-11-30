"""The room's microphone into a folder in memory, and the pieces cut from it (spec 2026-11-30 AI in the room, section 9 point 4 and
section 7.3): the folder is refused unless it is in memory (never the card), pw-record is asked for 16 kHz on one channel, Pause ends a
take, and a take is cut into pieces of at most the limit, at a pause, with no more memory used than the take and one piece."""

import struct
import wave

import numpy as np
import pytest

from croom.notes.pieces import cut_points, data_of, quietest, split
from croom.notes.recorder import (NO_PW_RECORD, CannotRecord, Recorder, command, empty, filesystem_of, memory_folder)
from tests.unit.notes.fake_pw_record import ROOM_RECORDING, FakePwRecord

MOUNTINFO = """\
22 1 179:2 / / rw,relatime shared:1 - ext4 /dev/mmcblk0p2 rw
25 22 0:21 / /run rw,nosuid,nodev shared:5 - tmpfs tmpfs rw,size=393100k,mode=755
63 25 0:50 / /run/user/1000 rw,nosuid,nodev,relatime shared:300 - tmpfs tmpfs rw,size=393096k,nr_inodes=98274,mode=700,uid=1000
70 22 0:60 / /home/croom/My\\040Files rw - fuse.sshfs remote rw
"""


def test_the_folder_is_found_in_memory_only_by_the_mount_it_is_on():
    assert filesystem_of("/run/user/1000", MOUNTINFO) == "tmpfs"
    assert filesystem_of("/run/user/1000/croom-notes", MOUNTINFO) == "tmpfs"
    assert filesystem_of("/run/user/10000", MOUNTINFO) == "tmpfs"          # /run's own tmpfs, not /run/user/1000's
    assert filesystem_of("/var/lib/croom", MOUNTINFO) == "ext4"            # the card
    assert filesystem_of("/home/croom/My Files/x", MOUNTINFO) == "fuse.sshfs"


def test_a_runtime_folder_on_the_card_is_refused_and_nothing_falls_back_to_the_disk(tmp_path):
    mountinfo = tmp_path / "mountinfo"
    runtime = tmp_path / "run"
    runtime.mkdir()
    mountinfo.write_text(f"22 1 179:2 / / rw - ext4 /dev/mmcblk0p2 rw\n")
    with pytest.raises(CannotRecord) as refused:
        memory_folder({"XDG_RUNTIME_DIR": str(runtime)}, str(mountinfo))
    assert str(refused.value) == f"The room cannot record: {runtime} is on a ext4 filesystem, not in memory, and the room never records onto the card"
    assert not (runtime / "croom-notes").exists()
    with pytest.raises(CannotRecord, match="XDG_RUNTIME_DIR is not set"):
        memory_folder({}, str(mountinfo))
    with pytest.raises(CannotRecord, match="XDG_RUNTIME_DIR is not set"):
        memory_folder({"XDG_RUNTIME_DIR": "relative/run"}, str(mountinfo))


def test_a_runtime_folder_in_memory_gets_the_recording_folder_mode_700(tmp_path):
    runtime = tmp_path / "run"
    runtime.mkdir()
    mountinfo = tmp_path / "mountinfo"
    mountinfo.write_text(f"22 1 179:2 / / rw - ext4 /dev/root rw\n63 22 0:50 / {runtime} rw - tmpfs tmpfs rw,mode=700\n")
    folder = memory_folder({"XDG_RUNTIME_DIR": str(runtime)}, str(mountinfo))
    assert folder == runtime / "croom-notes" and folder.is_dir() and (folder.stat().st_mode & 0o777) == 0o700


def test_pw_record_is_asked_for_the_rooms_microphone_at_16_khz_on_one_channel(tmp_path):
    assert command(tmp_path / "take-001.wav", None) == ["pw-record", "--rate", "16000", "--channels", "1", "--format", "s16",
                                                         str(tmp_path / "take-001.wav")]
    assert command(tmp_path / "t.wav", "52")[-3:] == ["--target", "52", str(tmp_path / "t.wav")]


async def test_pause_ends_a_take_and_going_on_starts_the_next(tmp_path):
    fake = FakePwRecord()
    recorder = Recorder(tmp_path, fake)
    await recorder.start_take()
    await recorder.start_take()                      # one take at a time
    await recorder.end_take()
    await recorder.start_take()
    await recorder.end_take()
    assert [call[-1] for call in fake.calls] == [str(tmp_path / "take-001.wav"), str(tmp_path / "take-002.wav")]
    assert all(p.terminated for p in fake.processes) and recorder.takes == [tmp_path / "take-001.wav", tmp_path / "take-002.wav"]


async def test_a_room_without_pw_record_says_so(tmp_path):
    with pytest.raises(CannotRecord) as refused:
        await Recorder(tmp_path, FakePwRecord(missing=True)).start_take()
    assert str(refused.value) == NO_PW_RECORD


def test_emptying_the_folder_deletes_everything_in_it(tmp_path):
    (tmp_path / "take-001.wav").write_bytes(b"x")
    (tmp_path / "take-001-02.wav").write_bytes(b"x")
    (tmp_path / "left").mkdir()
    assert empty(tmp_path) == 3 and list(tmp_path.iterdir()) == []
    assert empty(tmp_path / "gone") == 0 and empty(None) == 0


# --- the pieces

def test_the_quietest_half_second_is_found():
    rng = np.random.default_rng(1)
    loud = (rng.standard_normal(16000 * 4) * 3000).astype(np.int16)
    loud[16000 * 2: 16000 * 2 + 8000] = 0                           # half a second of silence at 2 s
    at = quietest(loud)
    assert 16000 * 2 <= at <= 16000 * 2 + 8000


def test_a_take_is_cut_at_its_pause_and_no_piece_is_longer_than_the_limit(tmp_path):
    take = tmp_path / "take-001.wav"
    take.write_bytes(ROOM_RECORDING.read_bytes())
    cuts = cut_points(take, max_piece_s=10.0, look_s=6.0)
    assert len(cuts) == 1 and 6.4 * 16000 <= cuts[0] <= 8.4 * 16000          # in the two seconds of silence
    pieces = split(take, 30.0, max_piece_s=10.0, look_s=6.0)
    assert not take.exists() and [p.path.name for p in pieces] == ["take-001-01.wav", "take-001-02.wav"]
    assert pieces[0].start_s == 30.0 and pieces[1].start_s == pytest.approx(30.0 + cuts[0] / 16000)
    assert sum(p.seconds for p in pieces) == pytest.approx(14.73, abs=0.01) and all(p.seconds <= 10.0 for p in pieces)
    for piece in pieces:
        with wave.open(str(piece.path)) as w:
            assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (16000, 1, 2)
            assert w.getnframes() == round(piece.seconds * 16000)


def test_a_take_shorter_than_the_limit_is_one_piece(tmp_path):
    take = tmp_path / "take-002.wav"
    take.write_bytes(ROOM_RECORDING.read_bytes())
    pieces = split(take, 0.0)
    assert len(pieces) == 1 and pieces[0].seconds == pytest.approx(14.73, abs=0.01)


def test_a_take_whose_header_was_never_closed_is_read_to_its_end(tmp_path):
    take = tmp_path / "take-001.wav"
    data = ROOM_RECORDING.read_bytes()
    at = data.find(b"data") + 4
    take.write_bytes(data[:4] + struct.pack("<I", 0) + data[8:at] + struct.pack("<I", 0) + data[at + 4:])
    start, length = data_of(take)
    assert length == len(data) - start
    assert len(split(take, 0.0, max_piece_s=10.0, look_s=6.0)) == 2


def test_a_take_of_almost_nothing_has_no_piece(tmp_path):
    take = tmp_path / "take-001.wav"
    with wave.open(str(take), "wb") as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(16000)
        w.writeframes(b"\0\0" * 4000)
    assert split(take, 0.0) == [] and not take.exists()
