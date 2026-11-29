"""The Fire TV adapter against a TV's debug bridge on a socket of this machine (adb_device.py): the pairing, what is read as
the connection is made, every command as the TV receives it, and what the adapter refuses to pretend."""
import asyncio

import pytest

from croom.tv import adb
from croom.tv.errors import TvError
from croom.tv.firetv import FireTvClient, FireTvPairError, hdmi_inputs
from tests.unit.tv.adb_device import AdbDevice
from tests.unit.tv.helpers import until

KEY = adb.new_key()

# `dumpsys tv_input` as a television built on a MediaTek board prints its inputs: a tuner, a composite socket and three HDMI.
TV_INPUT = """TV INPUT MANAGER (dumpsys tv_input)
  UserState (0):
    inputMap: inputId -> TvInputState
      com.mediatek.tvinput/.tuner.TunerInputService/HW0: {info: TvInputInfo{id=com.mediatek.tvinput/.tuner.TunerInputService/HW0, pkg=com.mediatek.tvinput}, state: 0}
      com.mediatek.tvinput/.hdmi.HDMIInputService/HW7: {info: TvInputInfo{id=com.mediatek.tvinput/.hdmi.HDMIInputService/HW7, pkg=com.mediatek.tvinput}, state: 0}
      com.mediatek.tvinput/.hdmi.HDMIInputService/HW5: {info: TvInputInfo{id=com.mediatek.tvinput/.hdmi.HDMIInputService/HW5, pkg=com.mediatek.tvinput}, state: 0}
      com.mediatek.tvinput/.composite.CompositeInputService/HW1: {info: TvInputInfo{id=com.mediatek.tvinput/.composite.CompositeInputService/HW1}, state: 1}
      com.mediatek.tvinput/.hdmi.HDMIInputService/HW6: {info: TvInputInfo{id=com.mediatek.tvinput/.hdmi.HDMIInputService/HW6, pkg=com.mediatek.tvinput}, state: 1}
"""
DESCRIBE = "getprop ro.product.manufacturer; getprop ro.product.model; settings get global device_name"
POWER = "dumpsys power | grep mWakefulness="
HDMI_2 = ("am start -a android.intent.action.VIEW -d "
          "'content://android.media.tv/passthrough/com.mediatek.tvinput%2F.hdmi.HDMIInputService%2FHW6'")


def a_tv(**answers) -> AdbDevice:
    return AdbDevice({
        DESCRIBE: "Amazon\nAFTMM\nBoardroom Fire TV\n", "dumpsys tv_input": TV_INPUT, POWER: "  mWakefulness=Awake\n",
        HDMI_2: "Starting: Intent { act=android.intent.action.VIEW dat=content://android.media.tv/... }\n", **answers,
    })


async def connected(tv: AdbDevice, key=KEY) -> FireTvClient:
    """A client the TV knows and has let in."""
    client = FireTvClient("127.0.0.1", key, port=tv.port)
    if not tv.known:
        tv.known.append(adb._private(key).public_key())
    assert await client.connect() is True
    return client


async def test_pairing_makes_a_key_and_keeps_it_only_once_the_person_at_the_tv_allowed_it():
    async with a_tv() as tv:
        client = FireTvClient("127.0.0.1", None, port=tv.port)
        pairing = asyncio.create_task(client.connect())
        await asyncio.wait_for(tv.prompting.wait(), 5)
        assert client.client_key is None and not client.is_connected()     # the TV is asking: nothing is a pairing yet
        tv.allow.set()
        assert await pairing is True
        assert client.client_key.startswith("-----BEGIN PRIVATE KEY-----")
        await client.disconnect()
        again = FireTvClient("127.0.0.1", client.client_key, port=tv.port)  # as after a restart: the key from the keystore
        assert await again.connect() is True
        assert len(tv.offered) == 1                                         # the TV was not made to ask a second time
        await again.disconnect()
        assert tv.errors == []


async def test_a_pairing_that_is_given_up_leaves_no_key_and_nothing_connected():
    async with a_tv() as tv:
        client = FireTvClient("127.0.0.1", None, port=tv.port)
        pairing = asyncio.create_task(client.connect())
        await asyncio.wait_for(tv.prompting.wait(), 5)
        pairing.cancel()
        with pytest.raises(asyncio.CancelledError):
            await pairing
        assert client.client_key is None and not client.is_connected()


async def test_a_tv_that_forgot_the_key_declines_it_and_is_not_made_to_show_its_prompt():
    """Always allow was not ticked, or the TV was reset: the service stops trying (the error's name is the one it knows) and the
    table says Forget TV, then Pair. Offering the key again at every try would put a prompt on the room's wall every half minute."""
    async with a_tv() as tv:
        client = FireTvClient("127.0.0.1", KEY, port=tv.port)
        with pytest.raises(FireTvPairError) as refusal:
            await client.connect()
        assert isinstance(refusal.value, ConnectionRefusedError)
        assert tv.offered == [] and not client.is_connected()
        from croom.tv.service import _declined
        assert _declined(refusal.value)


async def test_a_tv_with_debugging_off_says_where_to_switch_it_on():
    async with a_tv() as tv:
        port = tv.port
    client = FireTvClient("127.0.0.1", None, port=port)          # nothing listens there: ADB debugging is off
    with pytest.raises(TvError, match="switch on ADB debugging on the TV .Settings › My Fire TV › Developer options."):
        await client.connect()
    assert client.client_key is None


async def test_the_tv_is_read_as_the_connection_is_made():
    async with a_tv() as tv:
        client = await connected(tv)
        assert client.tv_info.hello_info == {"deviceName": "Boardroom Fire TV"}
        assert client.tv_info.system_info == {"modelName": "Amazon AFTMM"}
        assert client.tv_state.inputs == {
            "HDMI_1": {"id": "HDMI_1", "label": "HDMI 1"}, "HDMI_2": {"id": "HDMI_2", "label": "HDMI 2"},
            "HDMI_3": {"id": "HDMI_3", "label": "HDMI 3"},
        }
        assert await client.get_inputs() == list(client.tv_state.inputs.values())
        assert client.tv_state.is_on is True and client.tv_state.power_state == {"state": "Active"}
        # What the bridge does not say is not made up
        assert (client.tv_state.volume, client.tv_state.muted, client.tv_state.current_input) == (None, None, None)
        assert (await client.get_volume(), await client.get_muted(), await client.get_input()) == (None, None, None)
        await client.disconnect()
        assert tv.errors == []


async def test_a_tv_with_no_name_of_its_own_is_called_by_its_model_from_its_hello():
    async with a_tv(**{DESCRIBE: "\n\nnull\n"}) as tv:
        client = await connected(tv)
        assert client.tv_info.hello_info == {} and client.tv_info.system_info == {"modelName": "AFTMM"}
        await client.disconnect()


@pytest.mark.parametrize("wakefulness, state, on", [
    ("Awake", {"state": "Active"}, True),
    ("Dreaming", {"state": "Active"}, True),                # its screensaver: on, and not to be woken
    ("Asleep", {"state": "Active Standby"}, False),
    ("Dozing", {"state": "Active Standby"}, False),
])
async def test_power_is_read_from_the_tvs_power_manager(wakefulness, state, on):
    async with a_tv(**{POWER: f"  mWakefulness={wakefulness}\n"}) as tv:
        client = await connected(tv)
        assert await client.get_power_state() == state and client.tv_state.is_on is on
        await client.disconnect()


async def test_a_tv_that_does_not_say_whether_it_is_awake_is_unknown_and_not_off():
    async with a_tv(**{POWER: ""}) as tv:
        client = await connected(tv)
        assert await client.get_power_state() == {} and client.tv_state.is_on is None
        await client.disconnect()


@pytest.mark.parametrize("name, code", [
    ("HOME", 3), ("BACK", 4), ("UP", 19), ("DOWN", 20), ("LEFT", 21), ("RIGHT", 22), ("ENTER", 23), ("MENU", 82),
    ("VOLUMEUP", 24), ("VOLUMEDOWN", 25), ("MUTE", 164), ("INPUT_HUB", 178), ("PLAY", 126), ("PAUSE", 127), ("0", 7), ("9", 16),
])
async def test_remote_keys_are_androids_key_events(name, code):
    async with a_tv() as tv:
        client = await connected(tv)
        await client.button(name)
        assert tv.commands[-1] == f"input keyevent {code}"
        await client.disconnect()


async def test_power_uses_the_discrete_keys_and_turning_on_says_at_once_what_the_tv_answers():
    """Sleep never turns a TV on and wake-up never turns one off, unlike the remote's power key. After the wake the TV is asked
    again at once: a join gives a TV it told to turn on half a second to say that it has, and the next look is seconds away."""
    power = {"now": "Asleep"}
    async with a_tv(**{POWER: lambda _: f"mWakefulness={power['now']}\n"}) as tv:
        client = await connected(tv)
        states = []

        async def on_state(state):
            states.append(state.is_on)
        await client.register_state_update_callback(on_state)
        assert client.tv_state.is_on is False
        power["now"] = "Awake"                              # what the wake-up key does to the TV
        await client.power_on()
        assert "input keyevent 224" in tv.commands and states == [True]
        power["now"] = "Asleep"                             # and what the sleep key does
        await client.power_off()
        assert tv.commands[-2:] == ["input keyevent 223", POWER] and states == [True, False]
        await client.disconnect()


async def test_an_input_is_shown_through_the_tvs_own_address_for_that_socket():
    async with a_tv() as tv:
        client = await connected(tv)
        await client.set_input("HDMI_2")                    # the second HDMI socket by hardware number: HW6
        assert tv.commands[-1] == HDMI_2
        with pytest.raises(TvError, match="no input called 'HDMI_4'"):
            await client.set_input("HDMI_4")
        with pytest.raises(TvError, match="no input called"):
            await client.set_input("HDMI_1'; reboot; '")    # only a name from the TV's own list reaches its shell
        assert tv.commands[-1] == HDMI_2
        await client.disconnect()


async def test_a_tv_that_will_not_show_the_input_says_so():
    async with a_tv(**{HDMI_2: "Starting: Intent { ... }\nError: Activity not started, unable to resolve Intent\n"}) as tv:
        client = await connected(tv)
        with pytest.raises(TvError, match="would not show that input: .*unable to resolve Intent"):
            await client.set_input("HDMI_2")
        await client.disconnect()


async def test_a_stick_or_a_box_has_no_inputs_and_the_table_is_told_whose_remote_chooses():
    async with a_tv(**{"dumpsys tv_input": "TV INPUT MANAGER (dumpsys tv_input)\n"}) as tv:
        client = await connected(tv)
        assert client.tv_state.inputs == {}
        with pytest.raises(TvError, match="lists no HDMI inputs .a stick or a box has none.: choose the input with the TV's own remote"):
            await client.set_input("HDMI_1")
        await client.disconnect()


def test_hdmi_sockets_are_ordered_by_their_hardware_number():
    assert hdmi_inputs(TV_INPUT) == [
        "com.mediatek.tvinput/.hdmi.HDMIInputService/HW5", "com.mediatek.tvinput/.hdmi.HDMIInputService/HW6",
        "com.mediatek.tvinput/.hdmi.HDMIInputService/HW7",
    ]
    # A TV whose names do not say HDMI: every input it has, in order (HW10 after HW9, not after HW1)
    assert hdmi_inputs("a.b/.In$Service/HW10 x a.b/.In$Service/HW9 y a.b/.In$Service/HW9") == [
        "a.b/.In$Service/HW9", "a.b/.In$Service/HW10",
    ]
    assert hdmi_inputs("") == [] and hdmi_inputs("no inputs here HW3") == []
    assert len(hdmi_inputs(" ".join(f"a.b/.Hdmi/HW{n}" for n in range(40)))) == 12


@pytest.mark.parametrize("call, words", [
    (lambda c: c.set_volume(20), "does not report its volume"),
    (lambda c: c.set_mute(True), "does not report whether it is muted"),
    (lambda c: c.launch_app("netflix"), "not supported"),
    (lambda c: c.send_message("hello"), "does not support an on-screen message"),
    (lambda c: c.move(1, 1), "pointer control is unavailable"),
    (lambda c: c.click(), "pointer control is unavailable"),
    (lambda c: c.scroll(0, 1), "pointer control is unavailable"),
    (lambda c: c.button("TELETEXT"), "does not support this remote key"),
    (lambda c: c.set_channel("7-1"), "whole channel numbers"),
])
async def test_what_a_fire_tv_cannot_do_is_said_and_nothing_is_sent(call, words):
    async with a_tv() as tv:
        client = await connected(tv)
        before = list(tv.commands)
        with pytest.raises(TvError, match=words):
            await call(client)
        assert tv.commands == before
        await client.disconnect()


async def test_a_channel_is_typed_as_the_remote_would(monkeypatch):
    monkeypatch.setattr(FireTvClient, "KEY_DELAY", 0)
    async with a_tv() as tv:
        client = await connected(tv)
        await client.set_channel("12")
        assert tv.commands[-3:] == ["input keyevent 8", "input keyevent 9", "input keyevent 23"]
        await client.disconnect()


async def test_the_tv_going_to_sleep_by_itself_is_told_of(monkeypatch):
    monkeypatch.setattr(FireTvClient, "POWER_POLL_INTERVAL", 0.02)
    power = {"now": "Awake"}
    async with a_tv(**{POWER: lambda _: f"mWakefulness={power['now']}\n"}) as tv:
        client = await connected(tv)
        states = []

        async def on_state(state):
            states.append((state.is_on, client.is_connected()))
        await client.register_state_update_callback(on_state)
        power["now"] = "Asleep"
        await until(lambda: states)
        assert states == [(False, True)]                    # in standby, and the bridge still up
        await client.disconnect()


async def test_a_tv_that_goes_away_is_told_of_as_a_tv_that_is_off(monkeypatch):
    monkeypatch.setattr(FireTvClient, "POWER_POLL_INTERVAL", 0.02)
    async with a_tv() as tv:
        client = await connected(tv)
        states = []

        async def on_state(state):
            states.append((state.is_on, state.power_state, client.is_connected()))
        await client.register_state_update_callback(on_state)
        tv.drop()
        await until(lambda: states)
        assert states == [(False, {}, False)]
        with pytest.raises(ConnectionError):
            await client.button("HOME")


async def test_a_command_the_tv_does_not_answer_ends_the_connection_and_not_the_table(monkeypatch):
    monkeypatch.setattr(FireTvClient, "COMMAND_TIMEOUT", 0.1)
    async with a_tv() as tv:
        client = await connected(tv)
        tv.silent = True
        with pytest.raises(asyncio.TimeoutError):
            await client.button("HOME")
        assert not client.is_connected()
        await client.disconnect()                           # and hanging up on it again is no trouble
