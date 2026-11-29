"""The Roku TV adapter against a Roku's External Control Protocol on a socket of this machine (roku_tv.py)."""
import pytest

from croom.tv.errors import TvError
from croom.tv.roku import RokuClient, RokuPairError, device_info, mac_of, name_of
from tests.unit.tv.helpers import build_service, until
from tests.unit.tv.roku_tv import RokuTv

SERIAL = "YN00H5555555"


async def connected(tv: RokuTv, key=SERIAL) -> RokuClient:
    client = RokuClient("127.0.0.1", key, port=tv.port)
    assert await client.connect() is True
    return client


async def test_the_first_connection_takes_the_tvs_serial_number_as_what_stands_for_the_pairing():
    async with RokuTv() as tv:
        client = RokuClient("127.0.0.1", None, port=tv.port)
        assert await client.connect() is True
        assert client.client_key == SERIAL                  # nothing to accept on the TV: it answers its network
        assert client.tv_info.hello_info == {"deviceName": "Boardroom Roku"}
        assert client.tv_info.system_info == {"modelName": "Onn 100005844"}
        await client.disconnect()
        assert not client.is_connected()


async def test_another_roku_at_the_tvs_address_is_not_taken_for_the_rooms_tv():
    """The router gave the address to another Roku: the room's keys must not land on it."""
    async with RokuTv(**{"serial-number": "X00000OTHER"}) as tv:
        client = RokuClient("127.0.0.1", SERIAL, port=tv.port)
        with pytest.raises(RokuPairError) as refusal:
            await client.connect()
        assert isinstance(refusal.value, ConnectionRefusedError) and tv.posts() == []
        from croom.tv.service import _declined
        assert _declined(refusal.value)


async def test_the_tvs_inputs_are_its_hdmi_sockets_by_the_names_given_at_the_tv():
    async with RokuTv() as tv:
        client = await connected(tv)
        assert client.tv_state.inputs == {
            "HDMI_1": {"id": "HDMI_1", "label": "Room computer"}, "HDMI_2": {"id": "HDMI_2", "label": "Satellite TV"},
        }                                                   # in order, and without the tuner
        assert await client.get_apps() == [{"id": "12", "title": "Netflix"}, {"id": "13", "title": "Prime Video"}]
        assert client.tv_state.is_on is True and client.tv_state.current_input == "HDMI_2"
        assert client.tv_state.current_app_id == "tvinput.hdmi2"
        assert (await client.get_volume(), await client.get_muted()) == (None, None)       # not reported, and not made up
        await client.disconnect()


@pytest.mark.parametrize("mode, state, on", [
    ("PowerOn", {"state": "Active"}, True), ("DisplayOff", {"state": "Active Standby"}, False),
    ("Ready", {"state": "Active Standby"}, False), ("Headless", {"state": "Active Standby"}, False),
    ("PowerOff", {"state": "Active Standby"}, False),
])
async def test_power_is_the_tvs_own_power_mode(mode, state, on):
    async with RokuTv(**{"power-mode": mode}) as tv:
        client = await connected(tv)
        assert await client.get_power_state() == state and client.tv_state.is_on is on
        if not on:
            assert client.tv_state.current_input is None    # a TV in standby is not asked what it shows
            assert "GET /query/active-app" not in tv.requests
        await client.disconnect()


@pytest.mark.parametrize("name, key", [
    ("HOME", "Home"), ("BACK", "Back"), ("ENTER", "Select"), ("UP", "Up"), ("LEFT", "Left"), ("INFO", "Info"),
    ("VOLUMEUP", "VolumeUp"), ("MUTE", "VolumeMute"), ("REWIND", "Rev"), ("FASTFORWARD", "Fwd"), ("PLAY", "Play"),
    ("PAUSE", "Play"), ("CHANNELUP", "ChannelUp"), ("7", "Lit_7"),
])
async def test_remote_keys_are_rokus_key_names(name, key):
    async with RokuTv() as tv:
        client = await connected(tv)
        await client.button(name)
        assert tv.posts() == [f"/keypress/{key}"]
        await client.disconnect()


async def test_power_uses_the_discrete_keys_and_says_at_once_what_the_tv_answers():
    async with RokuTv() as tv:
        client = await connected(tv)
        states = []

        async def on_state(state):
            states.append((state.is_on, state.current_input))
        await client.register_state_update_callback(on_state)
        await client.power_off()
        await client.power_on()
        assert tv.posts() == ["/keypress/PowerOff", "/keypress/PowerOn"]
        assert states == [(False, None), (True, "HDMI_2")]
        await client.disconnect()


async def test_an_input_is_shown_by_launching_it_and_the_tv_says_which_one_it_shows():
    async with RokuTv() as tv:
        client = await connected(tv)
        await client.set_input("HDMI_1")
        assert tv.posts() == ["/launch/tvinput.hdmi1"]
        assert await client.get_input() == "tvinput.hdmi1" and client.tv_state.current_input == "HDMI_1"
        await client.button("HOME")
        assert await client.get_current_app() == "Roku" and client.tv_state.current_input is None
        with pytest.raises(TvError, match="no input called 'HDMI_3'"):
            await client.set_input("HDMI_3")
        with pytest.raises(TvError, match="no input called"):
            await client.set_input("HDMI_1/../../keypress/PowerOff")     # only a name from the TV's list becomes a request
        assert tv.posts() == ["/launch/tvinput.hdmi1", "/keypress/Home"]
        await client.disconnect()


async def test_an_app_is_started_by_its_id_and_what_is_not_an_id_is_not_sent():
    async with RokuTv() as tv:
        client = await connected(tv)
        await client.launch_app("12")
        with pytest.raises(TvError, match="not one of the Roku TV's apps"):
            await client.launch_app("12/../../keypress/PowerOff")
        assert tv.posts() == ["/launch/12"]
        await client.disconnect()


@pytest.mark.parametrize("call, words", [
    (lambda c: c.set_volume(20), "does not report its volume"),
    (lambda c: c.set_mute(True), "does not report whether it is muted"),
    (lambda c: c.send_message("hello"), "does not support an on-screen message"),
    (lambda c: c.move(1, 1), "pointer control is unavailable"),
    (lambda c: c.button("TELETEXT"), "does not support this remote key"),
    (lambda c: c.set_channel("7-1"), "whole channel numbers"),
])
async def test_what_a_roku_tv_cannot_do_is_said_and_nothing_is_sent(call, words):
    async with RokuTv() as tv:
        client = await connected(tv)
        with pytest.raises(TvError, match=words):
            await call(client)
        assert tv.posts() == []
        await client.disconnect()


async def test_a_tv_that_does_not_allow_commands_says_which_setting_to_change():
    async with RokuTv() as tv:
        client = await connected(tv)
        tv.limited = True
        with pytest.raises(TvError, match="switch Control by mobile apps to Enabled on the TV .Settings › System › Advanced "
                                          "system settings › Control by mobile apps."):
            await client.button("HOME")
        await client.disconnect()
    async with RokuTv(**{"ecp-setting-mode": "limited"}) as tv:      # newer TVs say so before a key is tried
        with pytest.raises(TvError, match="does not take commands from the network: switch Control by mobile apps"):
            await RokuClient("127.0.0.1", None, port=tv.port).connect()


async def test_what_answers_and_is_not_a_roku_is_not_connected_to():
    from aiohttp import web

    async def other(request):
        return web.Response(text="<html>a printer</html>", content_type="text/html")
    app = web.Application()
    app.router.add_route("*", "/{tail:.*}", other)
    runner = web.AppRunner(app)
    await runner.setup()
    site = web.TCPSite(runner, "127.0.0.1", 0)
    await site.start()
    try:
        client = RokuClient("127.0.0.1", None, port=site._server.sockets[0].getsockname()[1])
        with pytest.raises(ConnectionError, match="is not a Roku"):
            await client.connect()
        assert client.client_key is None and not client.is_connected()
    finally:
        await runner.cleanup()


async def test_a_change_at_the_tv_is_told_of_and_a_tv_that_goes_away_reads_as_off(monkeypatch):
    monkeypatch.setattr(RokuClient, "POLL_INTERVAL", 0.02)
    async with RokuTv() as tv:
        client = await connected(tv)
        states = []

        async def on_state(state):
            states.append((state.is_on, state.current_input, client.is_connected()))
        await client.register_state_update_callback(on_state)
        tv.active = "tvinput.hdmi1"                         # somebody used the TV's own remote
        await until(lambda: states)
        assert states == [(True, "HDMI_1", True)]
        tv.down = True
        await until(lambda: len(states) == 2)
        assert states[1] == (False, "HDMI_1", False)
        with pytest.raises(ConnectionError):
            await client.button("HOME")


def test_the_device_information_is_read_as_plain_xml_and_nothing_else():
    info = device_info("<device-info><is-tv>true</is-tv><network-type>ethernet</network-type><wifi-mac>aa:bb:cc:dd:ee:01"
                       "</wifi-mac><ethernet-mac>aa:bb:cc:dd:ee:02</ethernet-mac><friendly-device-name>A \n TV\u200b"
                       "</friendly-device-name></device-info>")
    assert info["is-tv"] == "true" and mac_of(info) == "aa:bb:cc:dd:ee:02"
    assert name_of(info) == "A TV"                          # one printable line, as every name a TV gives itself
    assert mac_of({"network-type": "wifi", "wifi-mac": "aa:bb:cc:dd:ee:01"}) == "aa:bb:cc:dd:ee:01"
    for page in ("<apps/>", '<!DOCTYPE d [<!ENTITY x "y">]><device-info>&x;</device-info>', "not xml"):
        with pytest.raises(Exception):
            device_info(page)


# With the TV service

async def test_the_service_turns_a_roku_tv_on_over_its_own_connection_and_switches_only_when_it_shows_something_else(tmp_path, monkeypatch):
    """It has no MAC address here, so no packet: a Roku TV with Fast TV start answers in standby and is told to turn on. It
    says which input it shows, so a join switches it only when that is not the room Pi's."""
    from croom.tv.wake import wake_for
    monkeypatch.setattr(RokuClient, "POLL_INTERVAL", 0.05)
    async with RokuTv() as tv:
        service = build_service(tmp_path, factory=lambda host, key: RokuClient(host, key, port=tv.port), key=None,
                                waker=lambda mac: wake_for("roku", mac), brand="roku", host="127.0.0.1", mac="", pi_input="HDMI_1")
        try:
            await service.pair()                            # there is no prompt: the TV answers, and its serial number is kept
            assert (tmp_path / "tv-client-key").read_text() == SERIAL
            await service.start()
            status = service.status()
            assert (status["on"], status["name"], status["input"], status["brand"]) == (True, "Boardroom Roku", "HDMI_2", "roku")
            assert status["inputs"][0] == {"id": "HDMI_1", "label": "Room computer"}
            assert status["capabilities"]["input_feedback"] is True and "power_known" not in status
            await service.control("power", "off")
            assert tv.info["power-mode"] == "DisplayOff" and service.status()["on"] is False
            assert await service.before_join() is True
            assert tv.posts() == ["/keypress/PowerOff", "/keypress/PowerOn", "/launch/tvinput.hdmi1"]
            assert service.status()["input"] == "HDMI_1"
            assert await service.before_join() is True      # it shows the room Pi: left alone
            assert tv.posts()[-1] == "/launch/tvinput.hdmi1" and len(tv.posts()) == 3
            await service.control("mute")
            assert tv.posts()[-1] == "/keypress/VolumeMute"
        finally:
            await service.stop()
