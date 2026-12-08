"""The publish-only MQTT 3.1.1 client (spec 2026-12-07 building systems, decision 1), against a stand-in broker written for the tests
(broker_stand_in.py: plain or TLS under a certificate the test makes, misbehaving on request). No real broker is used."""

import asyncio
import ssl

import pytest

from croom.building import mqtt
from tests.unit.building.broker_stand_in import PASSWORD, USER, Broker
from tests.unit.notes.smtp_stand_in import certificates


@pytest.fixture
def paths(tmp_path):
    return certificates(tmp_path)


def trusting(paths):
    context = ssl.create_default_context(cafile=str(paths["authority"]))
    context.minimum_version = ssl.TLSVersion.TLSv1_2
    return context


WILL = mqtt.Will("croom/croom_abc/status", b"offline")


# --- the bytes, as the standard has them


def test_remaining_length_is_seven_bits_a_byte():
    assert mqtt.remaining_length(0) == b"\x00"
    assert mqtt.remaining_length(127) == b"\x7f"
    assert mqtt.remaining_length(128) == b"\x80\x01"
    assert mqtt.remaining_length(16_383) == b"\xff\x7f"
    assert mqtt.remaining_length(268_435_455) == b"\xff\xff\xff\x7f"
    with pytest.raises(ValueError):
        mqtt.remaining_length(268_435_456)


def test_connect_is_mqtt_level_4_with_a_clean_session_a_retained_will_and_a_password_only_with_a_user():
    packet = mqtt.connect_packet("croom-abc", user="u", password="p", will=WILL, keep_alive=60)
    assert packet[0] == 0x10
    body = packet[2:]
    assert body[:6] == b"\x00\x04MQTT" and body[6] == 4
    assert body[7] == 0x80 | 0x40 | 0x20 | 0x08 | 0x04 | 0x02      # user, password, will retain, will QoS 1, will, clean session
    assert body[8:10] == b"\x00\x3c"
    assert mqtt.connect_packet("croom-abc", password="p")[9] == 0x02     # 3.1.2.9: no password without a user name
    assert mqtt.connect_packet("croom-abc", user="u")[9] == 0x82


def test_publish_is_qos_1_retained_with_a_packet_identifier_and_never_to_a_wildcard():
    packet = mqtt.publish_packet("a/b", b"ON", 7)
    assert packet == bytes([0x33, 9]) + b"\x00\x03a/b" + b"\x00\x07" + b"ON"
    assert mqtt.publish_packet("a/b", b"", 1, retain=True)[0] == 0x33      # an empty retained payload removes the topic's message
    for topic in ("a/+", "a/#", ""):
        with pytest.raises(ValueError):
            mqtt.publish_packet(topic, b"x", 1)


# --- against the stand-in


async def test_publishes_over_tls_with_a_user_and_password_and_the_broker_keeps_the_retained_messages(paths):
    broker = Broker(paths, user=USER, password=PASSWORD)
    port = await broker.start()
    client = mqtt.Client("croom-abc", user=USER, password=PASSWORD)
    try:
        await client.connect("127.0.0.1", port, context=trusting(paths), server_name="localhost", will=WILL)
        assert client.tls_version in ("TLSv1.2", "TLSv1.3")
        await client.publish("croom/croom_abc/booked", "ON")
        await client.publish("croom/croom_abc/booked", "OFF")
        assert broker.topics() == {"croom/croom_abc/booked": "OFF"}
        assert broker.connects[0]["client_id"] == "croom-abc" and broker.connects[0]["will"]["payload"] == b"offline"
        assert all(qos == 1 and retain for _, _, qos, retain in broker.published)
        await client.close()
        await asyncio.sleep(0.05)
        assert broker.disconnects == 1
        assert "croom/croom_abc/status" not in broker.retained      # a DISCONNECT: the broker discards the will
    finally:
        await client.close()
        await broker.close()


async def test_a_connection_lost_without_disconnect_has_the_broker_publish_the_will(paths):
    broker = Broker(paths)
    port = await broker.start()
    client = mqtt.Client("croom-abc")
    try:
        await client.connect("127.0.0.1", port, context=trusting(paths), server_name="localhost", will=WILL)
        await broker.drop_all()
        await asyncio.wait_for(client.closed.wait(), 2)
        assert client.problem
        await asyncio.sleep(0.05)
        assert broker.topics()["croom/croom_abc/status"] == "offline"
    finally:
        await client.close()
        await broker.close()


async def test_a_certificate_that_does_not_verify_or_a_wrong_name_is_refused_and_nothing_is_sent(paths, tmp_path):
    broker = Broker(paths)
    port = await broker.start()
    try:
        with pytest.raises(mqtt.MqttError) as e:
            await mqtt.Client("croom-abc").connect("127.0.0.1", port, context=ssl.create_default_context(), server_name="localhost")
        assert e.value.code == "certificate"
        with pytest.raises(mqtt.MqttError) as e:
            await mqtt.Client("croom-abc").connect("127.0.0.1", port, context=trusting(paths), server_name="broker.elsewhere.org")
        assert e.value.code == "certificate"
        assert broker.connects == []
    finally:
        await broker.close()


async def test_the_brokers_refusal_is_said_in_words():
    broker = Broker(user=USER, password=PASSWORD)
    port = await broker.start()
    try:
        with pytest.raises(mqtt.MqttError) as e:
            await mqtt.Client("croom-abc", user=USER, password="wrong").connect("127.0.0.1", port, context=None, server_name="127.0.0.1")
        assert e.value.code == "refused" and "user name or password" in str(e.value)
        assert "wrong" not in str(e.value)
    finally:
        await broker.close()


async def test_nobody_listening_and_a_broker_that_never_answers_are_failures_not_hangs():
    broker = Broker()
    port = await broker.start()
    await broker.close()
    with pytest.raises(mqtt.MqttError) as e:
        await mqtt.Client("c", answer_s=1).connect("127.0.0.1", port, context=None, server_name="127.0.0.1")
    assert e.value.code == "unreachable"
    silent = Broker(misbehave={"silent"})
    port = await silent.start()
    try:
        with pytest.raises(mqtt.MqttError) as e:
            await mqtt.Client("c", answer_s=0.2).connect("127.0.0.1", port, context=None, server_name="127.0.0.1")
        assert e.value.code == "no_answer"
    finally:
        await silent.close()


async def test_a_publish_the_broker_does_not_confirm_ends_the_connection():
    broker = Broker(misbehave={"no_puback"})
    port = await broker.start()
    client = mqtt.Client("c", answer_s=0.2)
    try:
        await client.connect("127.0.0.1", port, context=None, server_name="127.0.0.1")
        with pytest.raises(mqtt.MqttError):
            await client.publish("a/b", "ON")
        assert client.closed.is_set() and "confirm" in client.problem
    finally:
        await client.close()
        await broker.close()


async def test_keep_alive_pings_and_a_broker_that_stops_answering_ends_the_connection():
    broker = Broker()
    port = await broker.start()
    client = mqtt.Client("c", keep_alive=1, answer_s=0.5)
    try:
        await client.connect("127.0.0.1", port, context=None, server_name="127.0.0.1")
        await asyncio.sleep(2.3)
        assert broker.pings >= 1 and not client.closed.is_set()
    finally:
        await client.close()
        await broker.close()
    quiet = Broker(misbehave={"no_pingresp"})
    port = await quiet.start()
    client = mqtt.Client("c", keep_alive=1, answer_s=0.3)
    try:
        await client.connect("127.0.0.1", port, context=None, server_name="127.0.0.1")
        await asyncio.wait_for(client.closed.wait(), 3)
        assert "stopped answering" in client.problem
    finally:
        await client.close()
        await quiet.close()


# --- what the broker sends is never more than an answer (review of PR #88, 4)


async def test_a_packet_longer_than_an_answer_is_refused_before_it_is_read():
    reader = asyncio.StreamReader()
    reader.feed_data(bytes([mqtt.PUBACK << 4]) + mqtt.remaining_length(268_435_455))     # 256 MB announced, none of it sent
    with pytest.raises(mqtt.MqttError) as e:
        await asyncio.wait_for(mqtt.read_packet(reader), 1)
    assert e.value.code == "protocol"
    reader = asyncio.StreamReader()
    reader.feed_data(bytes([mqtt.CONNACK << 4]) + mqtt.remaining_length(mqtt.MAX_ANSWER + 1))
    with pytest.raises(mqtt.MqttError):
        await asyncio.wait_for(mqtt.read_packet(reader), 1)
    reader = asyncio.StreamReader()
    reader.feed_data(bytes([mqtt.CONNACK << 4, 2, 0, 0]))
    assert await mqtt.read_packet(reader) == (mqtt.CONNACK, 0, b"\x00\x00")


async def test_a_broker_that_announces_a_huge_answer_to_connect_is_not_waited_for():
    async def huge(reader, writer):
        await reader.read(1024)
        writer.write(bytes([mqtt.CONNACK << 4]) + mqtt.remaining_length(100_000_000))
        await writer.drain()
        await asyncio.sleep(2)
        writer.close()

    server = await asyncio.start_server(huge, "127.0.0.1", 0)
    port = server.sockets[0].getsockname()[1]
    try:
        with pytest.raises(mqtt.MqttError) as e:
            await asyncio.wait_for(mqtt.Client("c", answer_s=5).connect("127.0.0.1", port, context=None, server_name="127.0.0.1"), 1.5)
        assert e.value.code in ("protocol", "no_answer")
    finally:
        server.close()
        await server.wait_closed()
