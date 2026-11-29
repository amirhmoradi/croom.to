"""The Sony Bravia adapter against a Bravia's REST API and IRCC service on a socket of this machine (sony_tv.py), and the
pairing by a code typed at the table, through the TV service."""
import asyncio

import pytest

from croom.tv.errors import TvError
from croom.tv.service import NO_CODE_WANTED
from croom.tv.sony import SonyClient, SonyPairError
from croom.tv.wake import wake_for
from tests.unit.tv.helpers import build_service, until
from tests.unit.tv.sony_tv import CODES, SonyTv


async def paired(tv: SonyTv) -> SonyClient:
    """A client the TV registered: the code it showed was typed."""
    client = SonyClient("127.0.0.1", None, port=tv.port)
    connecting = asyncio.create_task(client.connect())
    await until(lambda: client.awaiting_code)
    await client.submit_code(tv.pin)
    assert await connecting is True
    return client


async def test_pairing_makes_the_tv_show_a_code_and_registers_with_the_code_that_is_typed():
    async with SonyTv() as tv:
        client = SonyClient("127.0.0.1", None, port=tv.port)
        connecting = asyncio.create_task(client.connect())
        await until(lambda: client.awaiting_code)
        assert tv.pin and client.client_key is None and not client.is_connected()      # the TV shows its code: nothing is a pairing yet
        await client.submit_code(tv.pin)
        assert await connecting is True
        pin, _, client_id = client.client_key.partition(":")
        assert pin == tv.clients[client_id] and client_id.startswith("Croom:") and not client.awaiting_code
        await client.disconnect()
        again = SonyClient("127.0.0.1", client.client_key, port=tv.port)       # as after a restart: the key from the keystore
        assert await again.connect() is True
        assert tv.pin == ""                                                    # the TV was not made to show a code again
        await again.disconnect()


async def test_a_wrong_code_is_said_and_leaves_no_pairing():
    async with SonyTv() as tv:
        client = SonyClient("127.0.0.1", None, port=tv.port)
        connecting = asyncio.create_task(client.connect())
        await until(lambda: client.awaiting_code)
        await client.submit_code("0001" if tv.pin != "0001" else "0002")
        with pytest.raises(TvError, match="did not accept that code: tap Pair and type the new code it shows"):
            await connecting
        assert client.client_key is None and not client.is_connected() and tv.clients == {}
        with pytest.raises(TvError, match="not waiting for a code"):
            await client.submit_code("1234")


async def test_a_pairing_that_is_given_up_leaves_nothing_behind():
    async with SonyTv() as tv:
        client = SonyClient("127.0.0.1", None, port=tv.port)
        connecting = asyncio.create_task(client.connect())
        await until(lambda: client.awaiting_code)
        connecting.cancel()
        with pytest.raises(asyncio.CancelledError):
            await connecting
        assert client.client_key is None and not client.awaiting_code and not client.is_connected()


async def test_a_tv_that_forgot_the_table_declines_the_kept_code():
    async with SonyTv() as tv:
        client = await paired(tv)
        key = client.client_key
        await client.disconnect()
        tv.clients.clear()                                  # the registration was removed at the TV
        with pytest.raises(SonyPairError) as refusal:
            await SonyClient("127.0.0.1", key, port=tv.port).connect()
        from croom.tv.service import _declined
        assert _declined(refusal.value)


async def test_the_tv_is_read_as_the_connection_is_made():
    async with SonyTv() as tv:
        client = await paired(tv)
        assert client.tv_info.system_info == {"modelName": "Sony KD-55X85J"}
        assert client.tv_state.inputs == {
            "HDMI_1": {"id": "HDMI_1", "label": "HDMI 1"}, "HDMI_2": {"id": "HDMI_2", "label": "Room computer"},
        }                                                   # in order, by the label given at the TV, without the composite socket
        state = client.tv_state
        assert (state.is_on, state.volume, state.muted, state.current_input) == (True, 20, False, "HDMI_2")
        await client.disconnect()


async def test_volume_mute_input_and_power_are_the_apis_own_commands():
    async with SonyTv() as tv:
        client = await paired(tv)
        await client.volume_up()
        await client.volume_down()
        await client.set_volume(35)
        await client.set_mute(True)
        await client.set_input("HDMI_1")
        assert tv.did() == [
            "audio.setAudioVolume {'target': 'speaker', 'volume': '+1'}", "audio.setAudioVolume {'target': 'speaker', 'volume': '-1'}",
            "audio.setAudioVolume {'target': 'speaker', 'volume': '35'}", "audio.setAudioMute {'status': True}",
            "avContent.setPlayContent {'uri': 'extInput:hdmi?port=1'}",
        ]
        assert (await client.get_volume(), await client.get_muted()) == (35, True)
        assert await client.get_input() == "extInput:hdmi?port=1" and client.tv_state.current_input == "HDMI_1"
        with pytest.raises(TvError, match="no input called 'HDMI_3'"):
            await client.set_input("HDMI_3")
        await client.power_off()
        assert tv.power == "standby" and client.tv_state.is_on is False and client.tv_state.current_input is None
        await client.power_on()
        assert tv.power == "active" and client.tv_state.is_on is True
        await client.disconnect()


async def test_an_app_on_the_screen_is_not_an_input_and_is_not_unknown():
    """While an app is up the TV answers "Illegal State" for what is playing. That is a TV that is not on the room Pi, which a
    join must switch: it is told as an app, not as a TV that says nothing."""
    async with SonyTv() as tv:
        tv.playing = ""
        client = await paired(tv)
        assert client.tv_state.current_input is None and client.tv_state.current_app_id == "app"
        await client.disconnect()


async def test_a_tv_that_does_not_take_the_power_command_is_sent_the_remotes_wake_up_key():
    async with SonyTv() as tv:
        client = await paired(tv)
        await client.power_off()
        tv.power_command = False
        await client.power_on()
        assert tv.did()[-1] == f"ircc {CODES['WakeUp']}" and tv.power == "active" and client.tv_state.is_on is True
        await client.disconnect()


async def test_keys_are_sent_as_the_tvs_own_codes_and_the_service_is_found_whatever_its_case():
    """This TV names the service IRCC; the first key finds that out with an empty one, which is also what stops some TVs
    dropping the first key after a long silence."""
    async with SonyTv() as tv:
        client = await paired(tv)
        await client.button("HOME")
        await client.button("ENTER")
        assert tv.did() == [f"ircc {CODES['Home']}", f"ircc {CODES['Confirm']}"] and client._ircc_path == "IRCC"
        await client.set_channel("7")
        assert tv.did()[-2:] == [f"ircc {CODES['Num7']}", f"ircc {CODES['Confirm']}"]
        with pytest.raises(TvError, match="This Sony TV's remote has no guide key"):
            await client.button("GUIDE")                    # a key this model's list does not have
        with pytest.raises(TvError, match="does not support this remote key"):
            await client.button("TELETEXT")
        await client.disconnect()
        tv.ircc_path, tv.calls = "ircc", []                 # a model that names it in small letters
        client = SonyClient("127.0.0.1", client.client_key, port=tv.port)
        await client.connect()
        await client.button("HOME")
        await client.button("ENTER")                        # the empty key goes once, before the first after a silence
        assert tv.did() == ["ircc ", f"ircc {CODES['Home']}", f"ircc {CODES['Confirm']}"]
        await client.disconnect()


@pytest.mark.parametrize("call, words", [
    (lambda c: c.launch_app("netflix"), "not supported"),
    (lambda c: c.send_message("hello"), "does not support an on-screen message"),
    (lambda c: c.move(1, 1), "pointer control is unavailable"),
    (lambda c: c.set_channel("7-1"), "whole channel numbers"),
])
async def test_what_a_sony_tv_is_not_asked_to_do_is_said_and_nothing_is_sent(call, words):
    async with SonyTv() as tv:
        client = await paired(tv)
        with pytest.raises(TvError, match=words):
            await call(client)
        assert tv.did() == []
        await client.disconnect()


async def test_a_tv_with_ip_control_off_does_not_start_a_pairing_that_can_never_end():
    async with SonyTv() as tv:
        tv.ip_control = False
        client = SonyClient("127.0.0.1", None, port=tv.port)
        connecting = asyncio.create_task(client.connect())
        await until(lambda: client.awaiting_code)           # a refusal is also how a TV says "type my code": told apart by the code
        await client.submit_code("1234")
        with pytest.raises(TvError, match="did not accept that code"):
            await connecting


async def test_a_change_at_the_tv_is_told_of_and_a_cookie_that_ran_out_ends_the_connection(monkeypatch):
    monkeypatch.setattr(SonyClient, "POLL_INTERVAL", 0.02)
    async with SonyTv() as tv:
        client = await paired(tv)
        states = []

        async def on_state(state):
            states.append((state.is_on, state.volume, state.current_input, client.is_connected()))
        await client.register_state_update_callback(on_state)
        tv.volume, tv.playing = 31, "extInput:hdmi?port=1"  # somebody used the TV's own remote
        await until(lambda: states)
        assert states == [(True, 31, "HDMI_1", True)]
        tv.tokens.clear()                                   # two weeks on: the TV wants a registration again
        await until(lambda: len(states) == 2)
        assert states[1][0] is False and states[1][3] is False
        assert await client.connect() is True               # which the next connection makes, with the kept code
        assert client.tv_state.is_on is True
        await client.disconnect()


# With the TV service: the code is typed at the table

async def test_the_service_says_a_code_is_wanted_takes_it_and_keeps_the_pairing(tmp_path, monkeypatch):
    monkeypatch.setattr(SonyClient, "POLL_INTERVAL", 0.05)
    async with SonyTv() as tv:
        service = build_service(tmp_path, factory=lambda host, key: SonyClient(host, key, port=tv.port), key=None,
                                waker=lambda mac: wake_for("sony", mac), brand="sony", host="127.0.0.1", mac="", pi_input="HDMI_1")
        try:
            assert service.status()["pairing_code"] is None
            with pytest.raises(TvError, match=NO_CODE_WANTED):
                await service.pairing_code("1234")
            pairing = asyncio.create_task(service.pair())
            await until(lambda: service.status()["pairing_code"])
            assert service.status()["pairing_code"] == {"length": 4, "kind": "digits"}
            for slip in ("12", "12345", "12a4", "", None, 1234):
                with pytest.raises(TvError, match="The code on the TV is 4 digits"):
                    await service.pairing_code(slip)        # a slip of the finger is not sent to the TV, which counts wrong codes
            assert tv.registrations == 1
            await service.pairing_code(f" {tv.pin[:2]} {tv.pin[2:]} ")     # typed with spaces, as people read codes out
            await pairing
            assert service.status()["pairing_code"] is None and service.status()["paired"] is True
            kept = (tmp_path / "tv-client-key").read_text()
            assert kept.partition(":")[2] in tv.clients
            await service.start()
            status = service.status()
            assert (status["on"], status["name"], status["volume"], status["muted"], status["input"]) == (
                True, "Sony KD-55X85J", 20, False, "HDMI_2")
            assert status["capabilities"]["mute_state"] is True and "power_known" not in status
            await service.control("volume", 12)
            assert tv.volume == 12 and service.status()["volume"] == 12
            await service.control("mute")
            assert tv.mute is True and service.status()["muted"] is True
            await service.control("power", "off")
            assert tv.power == "standby"
            assert await service.before_join() is True      # woken over its own connection, and switched to the room Pi
            assert tv.power == "active" and tv.playing == "extInput:hdmi?port=1" and service.status()["input"] == "HDMI_1"
        finally:
            await service.stop()


async def test_a_code_nobody_types_ends_the_pairing_in_words(tmp_path, monkeypatch):
    async with SonyTv() as tv:
        service = build_service(tmp_path, factory=lambda host, key: SonyClient(host, key, port=tv.port), key=None,
                                brand="sony", host="127.0.0.1")
        monkeypatch.setattr(service, "PAIR_WAIT_S", 0.2)
        monkeypatch.setattr(service, "PAIR_FINISH_S", 0.1)
        with pytest.raises(TvError, match="Nobody accepted the prompt on the TV"):
            await service.pair()
        assert service.status()["pairing_code"] is None and service.status()["paired"] is False
        await service.stop()


async def test_the_first_key_looks_for_the_service_however_long_the_machine_has_been_up():
    """The silence is counted on a clock that starts with the machine: a room that booted a minute ago has had no key yet, and
    its first one still finds out how this TV names the service."""
    async with SonyTv() as tv:
        client = await paired(tv)
        client._clock = lambda: 42.0
        await client.button("HOME")
        assert tv.did() == [f"ircc {CODES['Home']}"] and client._ircc_path == "IRCC"
        await client.disconnect()
