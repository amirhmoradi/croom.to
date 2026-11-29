"""The TV service with a Fire TV: the real adapter and the real debug-bridge client against a TV's side of the bridge on a
socket of this machine (adb_device.py). What is particular to the brand is here: the key is the room's own and kept only once
the TV allowed it, the TV is turned on over its own connection when there is no MAC address to wake, and a join switches to the
room Pi's input every time, because the TV cannot say which input it shows."""
import stat

import pytest

from croom.tv.errors import TvError
from croom.tv.firetv import FireTvClient
from croom.tv.wake import wake_for
from tests.unit.tv.adb_device import AdbDevice
from tests.unit.tv.helpers import build_service, until
from tests.unit.tv.test_firetv import DESCRIBE, HDMI_2, POWER, TV_INPUT


class Room:
    """A Fire TV whose power follows its keys, and a TV service set up for it with no MAC address."""

    def __init__(self, tmp_path, monkeypatch, power="Awake", **config):
        self.power = power
        self.tv = AdbDevice({
            DESCRIBE: "Amazon\nAFTMM\nBoardroom Fire TV\n", "dumpsys tv_input": TV_INPUT,
            POWER: lambda _: f"mWakefulness={self.power}\n", HDMI_2: "Starting: Intent { ... }\n",
            "input keyevent 224": lambda _: self._set("Awake"), "input keyevent 223": lambda _: self._set("Asleep"),
        })
        monkeypatch.setattr(FireTvClient, "POWER_POLL_INTERVAL", 0.05)
        self.tmp_path, self.config = tmp_path, dict({"brand": "firetv", "host": "127.0.0.1", "mac": "", "pi_input": "HDMI_2"}, **config)
        self.service = None

    def _set(self, power):
        self.power = power
        return ""

    async def __aenter__(self):
        await self.tv.__aenter__()
        self.service = build_service(
            self.tmp_path, factory=lambda host, key: FireTvClient(host, key, port=self.tv.port), key=None,
            waker=lambda mac: wake_for("firetv", mac), **self.config)
        return self

    async def __aexit__(self, *args):
        await self.service.stop()
        await self.tv.__aexit__()

    async def pair(self):
        self.tv.allow.set()
        await self.service.pair()
        self.tv.allow.clear()

    def keys(self):
        """The key events and input switches the TV received, without the reads."""
        return [c.replace("input keyevent ", "") if c.startswith("input keyevent") else "HDMI_2" if c == HDMI_2 else c
                for c in self.tv.commands if c.startswith(("input keyevent", "am start"))]


async def test_pairing_keeps_the_key_the_tv_allowed_and_the_table_shows_the_tv(tmp_path, monkeypatch):
    async with Room(tmp_path, monkeypatch) as room:
        await room.pair()
        key = tmp_path / "tv-client-key"
        assert key.read_text().startswith("-----BEGIN PRIVATE KEY-----")
        assert stat.S_IMODE(key.stat().st_mode) == 0o600
        status = room.service.status()
        assert (status["paired"], status["reachable"], status["on"], status["name"]) == (True, True, True, "Boardroom Fire TV")
        assert status["brand"] == "firetv" and status["power_known"] is True
        assert status["inputs"] == [{"id": f"HDMI_{n}", "label": f"HDMI {n}"} for n in (1, 2, 3)]
        assert (status["volume"], status["muted"], status["input"]) == (None, None, None)     # not reported, and not made up
        capabilities = status["capabilities"]
        assert {k: capabilities[k] for k in ("pointer", "direct_inputs", "mute_state", "input_feedback")} == {
            "pointer": False, "direct_inputs": True, "mute_state": False, "input_feedback": False}
        assert "HOME" in capabilities["supported_keys"] and "TELETEXT" not in capabilities["supported_keys"]
        assert room.tv.errors == []


async def test_a_prompt_nobody_allows_leaves_the_room_unpaired(tmp_path, monkeypatch):
    async with Room(tmp_path, monkeypatch) as room:
        monkeypatch.setattr(room.service, "PAIR_WAIT_S", 0.2)
        monkeypatch.setattr(room.service, "PAIR_FINISH_S", 0.1)
        with pytest.raises(TvError, match="Nobody accepted the prompt on the TV"):
            await room.service.pair()
        assert not (tmp_path / "tv-client-key").exists() and room.service.status()["paired"] is False


async def test_the_tables_controls_reach_the_tv_as_key_events(tmp_path, monkeypatch):
    async with Room(tmp_path, monkeypatch) as room:
        await room.pair()
        await room.service.control("key", "home")
        await room.service.control("volume_up")
        await room.service.control("mute")                  # the remote's toggle: the TV does not say whether it is muted
        await room.service.control("input", "pi")           # tv.pi_input is HDMI_2
        assert room.keys() == ["3", "24", "164", "HDMI_2"]
        with pytest.raises(TvError, match="does not report its volume"):
            await room.service.control("volume", 12)
        with pytest.raises(TvError, match="no input called 'HDMI_4'"):
            await room.service.control("input", "HDMI_4")
        assert room.tv.errors == []


async def test_a_join_wakes_a_sleeping_tv_over_its_own_connection_and_switches_it_to_the_room_pi(tmp_path, monkeypatch):
    """There is no MAC address, so no packet: the TV answers in standby and is told to wake. It cannot say which input it
    shows, so it is switched to the room Pi's whatever it showed."""
    async with Room(tmp_path, monkeypatch) as room:
        await room.pair()
        await room.service.start()
        await room.service.control("power", "off")          # the table turned it off: it stays off until a join
        assert room.power == "Asleep" and room.service.status()["on"] is False and room.service.status()["held_off"] is True
        assert await room.service.before_join() is True
        assert room.power == "Awake" and room.service.status()["on"] is True
        assert room.keys() == ["223", "224", "HDMI_2"]
        assert await room.service.before_join() is True     # already on: not woken again, and switched again
        assert room.keys() == ["223", "224", "HDMI_2", "HDMI_2"]
        assert room.tv.errors == []


async def test_a_tv_that_went_to_sleep_by_itself_is_woken_again(tmp_path, monkeypatch):
    async with Room(tmp_path, monkeypatch) as room:
        await room.pair()
        monkeypatch.setattr(room.service, "REWAKE_AFTER_S", 0.05)
        await room.service.start()
        room.power = "Asleep"                               # its own sleep timer, or its own remote
        await until(lambda: "224" in room.keys(), timeout=5)
        await until(lambda: room.service.status()["on"], timeout=5)


async def test_turn_on_from_the_table_says_what_to_check_when_the_tv_has_left_the_network(tmp_path, monkeypatch):
    async with Room(tmp_path, monkeypatch) as room:
        await room.pair()
        await room.service.start()
        monkeypatch.setattr(room.service, "WAKE_TIMEOUT_S", 0.3)
        monkeypatch.setattr(room.service, "WAKE_POLL_S", 0.05)
        room.tv._server.close()                             # deep standby: the TV is off the network
        room.tv.drop()
        await until(lambda: not room.service.status()["reachable"], timeout=5)
        with pytest.raises(TvError, match="did not turn on: check that it stays on the network in standby .a network cable "
                                          "helps. and that ADB debugging is on"):
            await room.service.control("power", "on")


async def test_a_tv_that_forgot_the_room_is_not_tried_again_until_it_is_paired_again(tmp_path, monkeypatch):
    async with Room(tmp_path, monkeypatch) as room:
        await room.pair()
        monkeypatch.setattr(room.service, "RECONNECT_FIRST_S", 0.05)
        await room.service.start()
        room.tv.known.clear()                               # Always allow was not ticked, and the TV restarted
        room.tv.drop()
        await until(lambda: room.service.status()["refused"], timeout=5)
        connections = room.tv.connections
        with pytest.raises(TvError, match="no longer accepts this table: Forget TV, then Pair"):
            await room.service.control("key", "HOME")
        assert room.tv.connections == connections and len(room.tv.offered) == 1     # no more tries, and no prompt on the wall
        await room.service.forget()
        await room.pair()
        assert len(room.tv.offered) == 2 and room.service.status()["refused"] is False
        await room.service.control("key", "HOME")
        assert room.keys()[-1] == "3"
