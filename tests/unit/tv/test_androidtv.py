"""The Google TV adapter on a stand-in for the androidtvremote2 library (android_tv.py): how the pairing is kept, what the
library is told, and what the room is told of the TV. The protocol itself is the library's, and is not tested here."""
import asyncio
import os
import stat
import sys

import pytest

from croom.tv.androidtv import AndroidTvClient, AndroidTvPairError
from croom.tv.errors import TvError
from croom.tv.wake import wake_for
from tests.unit.tv.android_tv import install
from tests.unit.tv.helpers import build_service, until


@pytest.fixture
def tv(monkeypatch):
    return install(monkeypatch)


async def paired(tv) -> AndroidTvClient:
    client = AndroidTvClient("10.0.0.90", None)
    connecting = asyncio.create_task(client.connect())
    await until(lambda: client.awaiting_code)
    await client.submit_code(tv.code)
    assert await connecting is True
    return client


async def test_pairing_shows_a_code_and_keeps_the_certificate_and_key_as_the_pairing(tv):
    client = AndroidTvClient("10.0.0.90", None)
    connecting = asyncio.create_task(client.connect())
    await until(lambda: client.awaiting_code)
    assert tv.pairing_started == 1 and client.client_key is None and not client.is_connected()
    folder = client._folder
    assert stat.S_IMODE(os.stat(folder).st_mode) == 0o700           # the library's files, in a folder of the agent's alone
    await client.submit_code(tv.code)
    assert await connecting is True
    assert "-----BEGIN CERTIFICATE-----" in client.client_key and "-----BEGIN PRIVATE KEY-----" in client.client_key
    assert client.tv_info.hello_info == {"deviceName": "Boardroom TV"} and client.tv_info.system_info == {"modelName": "TCL Smart TV Pro"}
    key = client.client_key
    await client.disconnect()
    assert not os.path.exists(folder)                               # nothing of the pairing is left outside the key file
    again = AndroidTvClient("10.0.0.90", key)                       # as after a restart: the key from the keystore
    assert await again.connect() is True and tv.pairing_started == 1
    for name in ("cert.pem", "key.pem"):
        assert stat.S_IMODE(os.stat(os.path.join(again._folder, name)).st_mode) == 0o600
    await again.disconnect()


async def test_a_wrong_code_is_said_and_leaves_no_pairing(tv):
    client = AndroidTvClient("10.0.0.90", None)
    connecting = asyncio.create_task(client.connect())
    await until(lambda: client.awaiting_code)
    folder = client._folder
    await client.submit_code("FFFFFF")
    with pytest.raises(TvError, match="did not accept that code: tap Pair and type the new code it shows"):
        await connecting
    assert client.client_key is None and tv.known == [] and not os.path.exists(folder)
    with pytest.raises(TvError, match="not waiting for a code"):
        await client.submit_code("A1B2C3")


async def test_a_pairing_that_is_given_up_leaves_nothing_behind(tv):
    client = AndroidTvClient("10.0.0.90", None)
    connecting = asyncio.create_task(client.connect())
    await until(lambda: client.awaiting_code)
    folder = client._folder
    connecting.cancel()
    with pytest.raises(asyncio.CancelledError):
        await connecting
    assert client.client_key is None and not client.awaiting_code and not os.path.exists(folder)


async def test_a_tv_that_forgot_the_table_declines_and_one_that_is_off_is_only_not_answering(tv):
    client = await paired(tv)
    key = client.client_key
    await client.disconnect()
    tv.reachable = False
    with pytest.raises(ConnectionError, match="is not answering"):
        await AndroidTvClient("10.0.0.90", key).connect()
    tv.reachable = True
    tv.known.clear()
    with pytest.raises(AndroidTvPairError) as refusal:
        await AndroidTvClient("10.0.0.90", key).connect()
    from croom.tv.service import _declined
    assert _declined(refusal.value)
    with pytest.raises(TvError, match="cannot be read: Forget TV, then Pair"):
        await AndroidTvClient("10.0.0.90", "not a pairing").connect()


async def test_a_tv_that_cannot_be_reached_does_not_start_a_pairing(tv):
    tv.reachable = False
    client = AndroidTvClient("10.0.0.90", None)
    with pytest.raises(TvError, match="would not start pairing: check that it is on, and on this network"):
        await client.connect()
    assert not client.awaiting_code and client._folder is None


async def test_a_room_without_the_library_is_told_to_update_its_software(monkeypatch):
    """The library is a dependency, so only a room installed before it was one is without it: an update brings it (the release
    folders are root's, so a pip install by hand is not the way)."""
    monkeypatch.setitem(sys.modules, "androidtvremote2", None)      # as when it is not installed: the import fails
    with pytest.raises(TvError, match="The Google TV library is not installed on this device: update the room's software in "
                                      "Settings, Software"):
        await AndroidTvClient("10.0.0.90", None).connect()


async def test_the_tvs_state_is_the_librarys_with_the_volume_as_a_percentage(tv):
    client = await paired(tv)
    state = client.tv_state
    assert (state.is_on, state.volume, state.muted, state.current_app_id) == (True, 30, False, "com.google.android.tvlauncher")
    assert state.current_input is None and await client.get_input() is None           # which input it shows is not known
    assert [item["id"] for item in await client.get_inputs()] == ["HDMI_1", "HDMI_2", "HDMI_3", "HDMI_4"]
    states = []

    async def on_state(shown):
        states.append((shown.is_on, shown.volume, shown.muted, shown.current_app_id))
    await client.register_state_update_callback(on_state)
    tv.change(volume_info={"level": 40, "max": 40, "muted": True})
    tv.change(current_app="com.netflix.ninja")
    await until(lambda: states and states[-1] == (True, 100, True, "com.netflix.ninja"))
    tv.change(volume_info=None)                                     # a TV whose sound goes through a receiver says nothing
    await until(lambda: states[-1][1] is None and states[-1][2] is None)
    await client.disconnect()


async def test_keys_inputs_and_apps_are_sent_as_android_numbers_them(tv):
    client = await paired(tv)
    for name in ("HOME", "ENTER", "UP", "INPUT_HUB", "7"):
        await client.button(name)
    await client.volume_up()
    await client.set_input("HDMI_1")
    await client.set_input("HDMI_4")
    assert tv.keys == [3, 23, 19, 178, 14, 24, 243, 246]
    await client.launch_app("com.netflix.ninja")
    assert tv.launched == ["com.netflix.ninja"]
    for call, words in ((lambda: client.set_input("HDMI_5"), "no input called 'HDMI_5'"),
                        (lambda: client.launch_app("market://launch?id=x;rm"), "not the name of an app"),
                        (lambda: client.button("TELETEXT"), "does not support this remote key"),
                        (lambda: client.set_volume(20), "cannot be set to a number"),
                        (lambda: client.send_message("hi"), "does not support an on-screen message"),
                        (lambda: client.move(1, 1), "pointer control is unavailable")):
        with pytest.raises(TvError, match=words):
            await call()
    assert len(tv.keys) == 8 and tv.launched == ["com.netflix.ninja"]
    await client.disconnect()


async def test_power_and_mute_are_toggles_that_are_sent_only_when_the_tv_is_in_the_other_state(tv):
    client = await paired(tv)
    await client.power_on()                                         # it is on: the power key would turn it off
    await client.set_mute(False)
    assert tv.keys == []
    await client.power_off()
    assert tv.keys == [26] and tv.is_on is False
    await until(lambda: client.tv_state.is_on is False)
    await client.power_off()
    assert tv.keys == [26]
    await client.power_on()
    await until(lambda: client.tv_state.is_on is True)
    await client.set_mute(True)
    await until(lambda: client.tv_state.muted is True)
    await client.set_mute(True)
    assert tv.keys == [26, 26, 164]
    await client.disconnect()


async def test_a_tv_that_goes_away_reads_as_off_and_keys_say_so(tv):
    client = await paired(tv)
    states = []

    async def on_state(shown):
        states.append((shown.is_on, client.is_connected()))
    await client.register_state_update_callback(on_state)
    tv.lose()
    await until(lambda: states)
    assert states == [(False, False)]
    with pytest.raises(ConnectionError):
        await client.button("HOME")
    await client.disconnect()


# With the TV service: the code is typed at the table, and a join switches the input every time

async def test_the_service_pairs_by_code_keeps_the_pairing_and_switches_to_the_room_pi_at_a_join(tv, tmp_path):
    service = build_service(tmp_path, factory=AndroidTvClient, key=None, waker=lambda mac: wake_for("androidtv", mac),
                            brand="androidtv", host="10.0.0.90", mac="", pi_input="HDMI_2")
    try:
        pairing = asyncio.create_task(service.pair())
        await until(lambda: service.status()["pairing_code"])
        assert service.status()["pairing_code"] == {"length": 6, "kind": "hex"}
        for slip in ("A1B2C", "A1B2CZ", "A1B2C3D"):
            with pytest.raises(TvError, match="The code on the TV is 6 characters .0 to 9 and A to F."):
                await service.pairing_code(slip)
        await service.pairing_code("a1 b2 c3")                      # as typed: small letters, and the gaps people read codes with
        await pairing
        kept = (tmp_path / "tv-client-key").read_text()
        assert "BEGIN CERTIFICATE" in kept and stat.S_IMODE((tmp_path / "tv-client-key").stat().st_mode) == 0o600
        await service.start()
        status = service.status()
        assert (status["on"], status["name"], status["volume"], status["muted"], status["input"]) == (True, "Boardroom TV", 30, False, None)
        assert status["capabilities"]["input_feedback"] is False and status["capabilities"]["mute_state"] is True
        await service.control("power", "off")
        assert tv.is_on is False and service.status()["on"] is False
        assert await service.before_join() is True                  # no MAC address: told to turn on over its own connection
        assert tv.is_on is True and tv.keys == [26, 26, 244]        # and switched to HDMI 2, which it cannot say it shows
        await service.control("mute")
        assert tv.keys[-1] == 164 and service.status()["muted"] is True
    finally:
        await service.stop()


async def test_a_tv_that_forgets_the_room_while_connected_ends_as_refused(tv, tmp_path, monkeypatch):
    service = build_service(tmp_path, factory=AndroidTvClient, key=None, brand="androidtv", host="10.0.0.90", mac="")
    monkeypatch.setattr(service, "RECONNECT_FIRST_S", 0.05)
    try:
        pairing = asyncio.create_task(service.pair())
        await until(lambda: service.status()["pairing_code"])
        await service.pairing_code(tv.code)
        await pairing
        await service.start()
        tv.forget()
        await until(lambda: service.status()["refused"], timeout=5)
        with pytest.raises(TvError, match="no longer accepts this table: Forget TV, then Pair"):
            await service.control("key", "HOME")
    finally:
        await service.stop()
