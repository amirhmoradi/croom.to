"""The Google TV adapter and the real androidtvremote2 library, which is one of the room software's dependencies.

The adapter's own tests (test_androidtv.py) run on a stand-in for the library, written from the library's source. These hold the
stand-in and the adapter to the library that is installed: its names, what it is called with, the numbers of its keys, and the
certificate it makes. No TV is spoken to: the two connections made here are to this machine, where nothing answers."""
import asyncio
import inspect
import re
import ssl
from pathlib import Path

import androidtvremote2
import pytest
from androidtvremote2.certificate_generator import generate_selfsigned_cert
from androidtvremote2.remotemessage_pb2 import RemoteKeyCode

from croom.tv import androidtv
from croom.tv.androidtv import _HDMI_1, _KEYS, _POWER, HDMI_INPUTS, AndroidTvClient
from croom.tv.errors import TvError
from tests.unit.tv import android_tv as stand_in

# Everything the adapter calls on the library's remote, with what it gives each
CALLS = {
    "async_generate_cert_if_missing": (), "async_start_pairing": (), "async_finish_pairing": ("A1B2C3",), "async_connect": (),
    "async_get_name_and_mac": (), "add_is_on_updated_callback": (print,), "add_current_app_updated_callback": (print,),
    "add_volume_info_updated_callback": (print,), "add_is_available_updated_callback": (print,), "keep_reconnecting": (print,),
    "disconnect": (), "send_key_command": (26,), "send_launch_app_command": ("com.google.android.youtube.tv",),
}
READS = ("is_on", "current_app", "volume_info", "device_info")
ERRORS = ("CannotConnect", "ConnectionClosed", "InvalidAuth")
# The table's names for the remote's keys, by the names the protocol gives the numbers the adapter sends
KEY_NAMES = {
    "LEFT": "DPAD_LEFT", "RIGHT": "DPAD_RIGHT", "UP": "DPAD_UP", "DOWN": "DPAD_DOWN", "ENTER": "DPAD_CENTER", "BACK": "BACK",
    "HOME": "HOME", "MENU": "MENU", "INFO": "INFO", "GUIDE": "GUIDE", "INPUT_HUB": "TV_INPUT", "MUTE": "VOLUME_MUTE",
    "VOLUMEUP": "VOLUME_UP", "VOLUMEDOWN": "VOLUME_DOWN", "CHANNELUP": "CHANNEL_UP", "CHANNELDOWN": "CHANNEL_DOWN",
    "PLAY": "MEDIA_PLAY", "PAUSE": "MEDIA_PAUSE", "STOP": "MEDIA_STOP", "REWIND": "MEDIA_REWIND",
    "FASTFORWARD": "MEDIA_FAST_FORWARD", "RED": "PROG_RED", "GREEN": "PROG_GREEN", "YELLOW": "PROG_YELLOW", "BLUE": "PROG_BLUE",
    "POWER": "POWER", **{str(number): str(number) for number in range(10)},
}


def test_the_library_is_installed_with_the_room_software_and_is_the_one_asked_for():
    import tomllib
    from importlib.metadata import version

    from packaging.requirements import Requirement
    project = tomllib.loads((Path(__file__).resolve().parents[3] / "pyproject.toml").read_text(encoding="utf-8"))["project"]
    asked = {requirement.name: requirement for requirement in map(Requirement, project["dependencies"])}
    assert "androidtvremote2" in asked and asked["androidtvremote2"].marker is None
    assert asked["androidtvremote2"].specifier.contains(version("androidtvremote2"))
    assert "googletv" not in project["optional-dependencies"]            # not an extra any more: every room has it


def test_the_library_has_everything_the_adapter_calls_and_takes_what_it_is_given():
    real = androidtvremote2.AndroidTVRemote
    inspect.signature(real.__init__).bind(None, androidtv.CLIENT_NAME, "/tmp/cert.pem", "/tmp/key.pem", "10.0.0.90")
    for name, given in CALLS.items():
        function = getattr(real, name)
        inspect.signature(function).bind(None, *given)
        assert inspect.iscoroutinefunction(function) is name.startswith("async_"), name
    for name in READS:
        assert isinstance(inspect.getattr_static(real, name), property), name
    for name in ERRORS:
        assert issubclass(getattr(androidtvremote2, name), Exception), name


def test_the_adapter_uses_nothing_of_the_library_that_is_not_held_here():
    """A call added to the adapter is added to CALLS, and so is checked against the library, or this fails."""
    source = Path(androidtv.__file__).read_text(encoding="utf-8")
    assert set(re.findall(r"\bremote\.(\w+)", source)) == set(CALLS) | set(READS)
    assert set(re.findall(r"\blibrary\.(\w+)", source)) == {"AndroidTVRemote", *ERRORS}


def test_the_stand_in_is_the_librarys_shape():
    """The adapter's other tests run on the stand-in, so the stand-in may not drift from the library."""
    real, fake = androidtvremote2.AndroidTVRemote, stand_in.AndroidTVRemote
    for name in CALLS:
        assert inspect.iscoroutinefunction(getattr(fake, name)) is inspect.iscoroutinefunction(getattr(real, name)), name
        taken = [p for p in list(inspect.signature(getattr(fake, name)).parameters.values())[1:] if p.default is p.empty]
        needed = [p for p in list(inspect.signature(getattr(real, name)).parameters.values())[1:] if p.default is p.empty]
        assert [p.name for p in taken] == [p.name for p in needed], name
    for name in READS:
        assert isinstance(inspect.getattr_static(fake, name), property), name
    assert list(inspect.signature(real.__init__).parameters)[:5] == list(inspect.signature(fake.__init__).parameters)[:5]
    assert set(stand_in.GoogleTv().volume) == set(androidtvremote2.VolumeInfo.__annotations__)
    assert {"manufacturer", "model"} <= set(androidtvremote2.DeviceInfo.__annotations__)        # what the TV's model is made of


def test_every_key_the_adapter_sends_is_the_key_the_protocol_means_by_that_number():
    assert set(KEY_NAMES) == set(_KEYS) == set(AndroidTvClient.supported_keys)
    for name, code in _KEYS.items():
        assert RemoteKeyCode.Name(code) == f"KEYCODE_{KEY_NAMES[name]}", name
    assert RemoteKeyCode.Name(_POWER) == "KEYCODE_POWER"
    assert [RemoteKeyCode.Name(_HDMI_1 + n) for n in range(HDMI_INPUTS)] == [f"KEYCODE_TV_INPUT_HDMI_{n}" for n in (1, 2, 3, 4)]


def test_the_certificate_the_library_makes_is_kept_and_written_back_as_the_library_reads_it():
    """A pairing is the certificate and the key as one text. The library writes the key as an RSA key in the older form; the adapter
    finds both in the text, and writes the two files that the library then loads as it does when it connects."""
    cert, key = generate_selfsigned_cert(androidtv.CLIENT_NAME)
    kept = cert.decode("ascii").strip() + "\n" + key.decode("ascii").strip() + "\n"       # as _pair reads the library's two files
    assert "-----BEGIN RSA PRIVATE KEY-----" in kept
    client = AndroidTvClient("127.0.0.1", kept)
    try:
        cert_path, key_path = client._write_files(kept)
        assert Path(cert_path).read_bytes() == cert and Path(key_path).read_bytes() == key
        ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT).load_cert_chain(cert_path, key_path)
    finally:
        client._remove_files()


@pytest.fixture
def nothing_listens():
    """Whether this machine has nothing on the two ports of the protocol, which is what these tests need."""
    import socket
    for port in (6466, 6467):
        with socket.socket() as probe:
            if probe.connect_ex(("127.0.0.1", port)) == 0:
                pytest.skip(f"something answers on port {port} of this machine")


async def test_the_library_itself_says_a_tv_that_is_not_there_is_not_answering(nothing_listens):
    """The real library, with a real pairing's files, asked to connect where nothing listens: it loads the certificate, is refused
    by the network, and the adapter says so in the room's words and leaves no file behind."""
    cert, key = generate_selfsigned_cert(androidtv.CLIENT_NAME)
    client = AndroidTvClient("127.0.0.1", cert.decode("ascii") + key.decode("ascii"))
    with pytest.raises(ConnectionError, match="The Google TV at 127.0.0.1 is not answering"):
        await asyncio.wait_for(client.connect(), 20)
    assert not client.is_connected() and client._folder is None


async def test_the_library_itself_makes_the_certificate_and_fails_to_start_a_pairing_where_no_tv_is(nothing_listens):
    client = AndroidTvClient("127.0.0.1", None)
    with pytest.raises(TvError, match="The Google TV at 127.0.0.1 would not start pairing"):
        await asyncio.wait_for(client.connect(), 20)
    assert client.client_key is None and not client.awaiting_code and client._folder is None
