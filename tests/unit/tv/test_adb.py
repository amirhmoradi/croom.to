"""The debug bridge's wire protocol, against a device's side of it on a socket of this machine (adb_device.py, which checks
every checksum, every signature and the layout of an offered key itself)."""
import asyncio
import struct

import pytest

from croom.tv import adb
from croom.tv.adb import AdbConnection, AdbError, AdbUnauthorized
from tests.unit.tv.adb_device import AdbDevice

KEY = adb.new_key()             # one key for the module: making one takes a moment


async def paired(tv: AdbDevice, key: str = KEY) -> AdbConnection:
    """A connection the TV let in, the person at it having allowed the key."""
    connection = AdbConnection("127.0.0.1", tv.port)
    tv.allow.set()
    await connection.open(key, offer=True)
    tv.allow.clear()
    return connection


async def test_a_key_the_tv_does_not_know_is_refused_and_the_tv_is_not_made_to_ask():
    async with AdbDevice() as tv:
        connection = AdbConnection("127.0.0.1", tv.port)
        with pytest.raises(AdbUnauthorized):
            await connection.open(KEY)
        assert tv.offered == [] and not tv.prompting.is_set()
        assert not connection.is_open()
        assert tv.errors == []


async def test_an_offered_key_waits_for_the_person_at_the_tv_and_is_let_in_when_they_allow_it():
    async with AdbDevice({"echo hi": "hi\n"}) as tv:
        connection = AdbConnection("127.0.0.1", tv.port)
        opening = asyncio.create_task(connection.open(KEY, offer=True, accept_wait=5))
        await asyncio.wait_for(tv.prompting.wait(), 2)
        assert not opening.done()                           # nobody has answered the prompt yet
        tv.allow.set()
        await opening
        assert tv.offered[0].endswith(b" croom@room\x00")   # the name the TV shows beside the key
        assert connection.properties["ro.product.model"] == "AFTMM"
        assert await connection.shell("echo hi") == "hi\n"
        await connection.close()
        assert tv.errors == []


async def test_a_key_the_tv_knows_is_let_in_without_a_prompt():
    async with AdbDevice({"echo hi": "hi\n"}) as tv:
        await (await paired(tv)).close()
        connection = AdbConnection("127.0.0.1", tv.port)
        await connection.open(KEY)                          # not offered: the signature alone
        assert len(tv.offered) == 1 and not tv.prompting.is_set()
        assert await connection.shell("echo hi") == "hi\n"
        await connection.close()
        assert tv.errors == []


async def test_a_prompt_nobody_answers_ends_after_the_wait_with_nothing_connected():
    async with AdbDevice() as tv:
        connection = AdbConnection("127.0.0.1", tv.port)
        with pytest.raises(asyncio.TimeoutError):
            await connection.open(KEY, offer=True, accept_wait=0.2)
        assert not connection.is_open()


async def test_a_long_answer_comes_back_whole_and_commands_follow_one_another():
    long = "line\n" * 5000                                  # 25 kB: several messages, each acknowledged
    async with AdbDevice({"long": long, "short": "ok"}) as tv:
        connection = await paired(tv)
        assert await connection.shell("long") == long
        assert await connection.shell("short") == "ok"
        assert await asyncio.gather(connection.shell("short"), connection.shell("long")) == ["ok", long]   # each takes its turn
        assert tv.commands == ["long", "short", "short", "long"]
        await connection.close()
        assert tv.errors == []


async def test_a_command_that_is_cut_short_ends_the_connection():
    """What the TV would say next belongs to that command: the connection is no use for another."""
    async with AdbDevice() as tv:
        connection = await paired(tv)
        tv.silent = True
        with pytest.raises(asyncio.TimeoutError):
            await asyncio.wait_for(connection.shell("dumpsys power"), 0.2)
        assert not connection.is_open()
        with pytest.raises(AdbError, match="not connected"):
            await connection.shell("echo hi")


async def test_a_tv_that_goes_away_is_an_error_in_words_and_not_a_hang():
    async with AdbDevice() as tv:
        connection = await paired(tv)
        tv.silent = True
        asking = asyncio.create_task(connection.shell("dumpsys power"))
        await asyncio.sleep(0.05)
        tv.drop()
        with pytest.raises(AdbError, match="closed its debug bridge"):
            await asyncio.wait_for(asking, 2)
        assert not connection.is_open()


async def test_nothing_listening_is_the_systems_own_refusal():
    async with AdbDevice() as tv:
        port = tv.port
    connection = AdbConnection("127.0.0.1", port)           # the device has gone: nothing listens there now
    with pytest.raises(ConnectionRefusedError):
        await connection.open(KEY)


@pytest.mark.parametrize("reply", [
    b"HTTP/1.1 400 Bad Request\r\n\r\n" + b" " * 24,                       # not a debug bridge at all
    struct.pack("<6I", adb.STLS, 0x01000000, 0, 0, 0, adb.STLS ^ 0xFFFFFFFF),  # one that wants TLS
    struct.pack("<6I", adb.AUTH, 1, 0, 5 * 1024 * 1024, 0, adb.AUTH ^ 0xFFFFFFFF),   # a message longer than was agreed
])
async def test_what_does_not_answer_as_a_debug_bridge_is_refused_in_words(reply):
    async def serve(reader, writer):
        await reader.readexactly(24)
        writer.write(reply)
        await writer.drain()
        await reader.read()
        writer.close()
    server = await asyncio.start_server(serve, "127.0.0.1", 0)
    try:
        connection = AdbConnection("127.0.0.1", server.sockets[0].getsockname()[1])
        with pytest.raises(AdbError, match="debug"):
            await connection.open(KEY, offer=True)
        assert not connection.is_open()
    finally:
        server.close()
        await server.wait_closed()


@pytest.mark.parametrize("pem", ["", "not a key", "-----BEGIN PRIVATE KEY-----\nAAAA\n-----END PRIVATE KEY-----\n"])
async def test_a_kept_key_that_cannot_be_read_says_what_to_do(pem):
    async with AdbDevice() as tv:
        with pytest.raises(AdbError, match="Forget TV, then Pair"):
            await AdbConnection("127.0.0.1", tv.port).open(pem)


def test_a_new_key_is_a_private_key_of_the_size_a_tv_accepts():
    pem = adb.new_key()
    assert pem.startswith("-----BEGIN PRIVATE KEY-----") and pem != KEY
    assert len(adb.sign(pem, b"t" * 20)) == 256
    with pytest.raises(AdbError, match="not a token"):
        adb.sign(pem, b"short")
