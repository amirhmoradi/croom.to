"""Finding Fire TVs: they answer the search every casting device answers (DIAL), so the description decides, and a TV of
another brand that answers it too stays what it is."""
import pytest

from croom.tv import discover
from tests.unit.tv.test_discover import LG, LG_LOCATION, answering, description, serving, ssdp_answer
from tests.unit.tv.test_discover_samsung import API, LOCATION, RENDERING, SAMSUNG, api_description, samsung_description

DIAL = discover.FIRE_TV_TARGET
FIRE = "10.0.0.60"
FIRE_LOCATION = f"http://{FIRE}:60000/upnp/dev/dd.xml"


def dial_description(manufacturer="Amazon", model="AFTMM", name="Boardroom Fire TV"):
    return (
        '<root xmlns="urn:schemas-upnp-org:device-1-0" xmlns:r="urn:restful-tv-org:schemas:upnp-dd"><device>'
        "<deviceType>urn:dial-multiscreen-org:device:dial:1</deviceType>"
        f"<friendlyName>{name}</friendlyName><manufacturer>{manufacturer}</manufacturer>"
        f"<modelName>{model}</modelName></device></root>"
    )


@pytest.fixture(autouse=True)
def no_real_neighbor_lookup(monkeypatch):
    async def unavailable(host):
        return ""
    monkeypatch.setattr(discover, "resolve_mac", unavailable)


async def test_a_fire_tv_is_found_by_the_casting_search_and_named_by_its_description():
    found = await discover.discover_tvs(
        send=answering((ssdp_answer(FIRE_LOCATION, DIAL), FIRE)), fetch=serving({FIRE_LOCATION: dial_description()}))
    assert found == [{"host": FIRE, "name": "Boardroom Fire TV", "location": FIRE_LOCATION, "brand": "firetv", "mac": ""}]


@pytest.mark.parametrize("manufacturer, model", [
    ("Amazon", "AFTMM"), ("Amazon.com, Inc.", ""), ("Xiaomi", "AFTDEC012E"), ("amazon", "Fire TV"),
])
async def test_amazon_as_the_maker_or_one_of_its_model_names_is_a_fire_tv(manufacturer, model):
    found = await discover.discover_tvs(
        send=answering((ssdp_answer(FIRE_LOCATION, DIAL), FIRE)),
        fetch=serving({FIRE_LOCATION: dial_description(manufacturer, model)}))
    assert [(tv["host"], tv["brand"]) for tv in found] == [(FIRE, "firetv")]


@pytest.mark.parametrize("page", [
    dial_description("Google Inc.", "Chromecast"), dial_description("Roku", "4660X"), dial_description("Amazonas TV", "AT1"),
    dial_description("", "aftmm"), dial_description("Sony", "KD-55X85J"), "<root><device></root>", ConnectionError("unreachable"),
])
async def test_another_casting_device_is_not_a_tv_the_room_controls(page):
    found = await discover.discover_tvs(
        send=answering((ssdp_answer(FIRE_LOCATION, DIAL), FIRE)), fetch=serving({FIRE_LOCATION: page}))
    assert found == []


@pytest.mark.parametrize("location", [None, "", "http://10.0.0.99/dd.xml", "file:///etc/passwd"])
async def test_a_description_that_is_not_on_the_answering_address_is_not_read_and_proves_nothing(location):
    fetch = serving({"http://10.0.0.99/dd.xml": dial_description()})
    found = await discover.discover_tvs(send=answering((ssdp_answer(location, DIAL), FIRE)), fetch=fetch)
    assert found == [] and fetch.asked == []


@pytest.mark.parametrize("order", [(DIAL, RENDERING), (RENDERING, DIAL)])
async def test_a_samsung_tv_that_also_answers_the_casting_search_stays_a_samsung(order):
    dial_location = f"http://{SAMSUNG}:7678/nservice/"
    locations = {DIAL: dial_location, RENDERING: LOCATION}
    fetch = serving({LOCATION: samsung_description(), dial_location: dial_description("Samsung Electronics", "QN65S90H"),
                     API: api_description()})
    found = await discover.discover_tvs(
        send=answering(*((ssdp_answer(locations[target], target), SAMSUNG) for target in order)), fetch=fetch)
    assert [(tv["host"], tv["brand"], tv["name"]) for tv in found] == [(SAMSUNG, "samsung", "Living room S90HD")]


@pytest.mark.parametrize("order", [(DIAL, RENDERING), (RENDERING, DIAL)])
async def test_a_fire_tv_that_also_answers_as_a_media_renderer_is_still_found(order):
    """The generic renderer search is one a Samsung is found by: its description not naming Samsung must not lose the TV that
    the casting search's description shows to be a Fire TV."""
    renderer = f"http://{FIRE}:49152/renderer.xml"
    locations = {DIAL: FIRE_LOCATION, RENDERING: renderer}
    fetch = serving({FIRE_LOCATION: dial_description(), renderer: dial_description("Amazon", "AFTMM", "Renderer name")})
    found = await discover.discover_tvs(
        send=answering(*((ssdp_answer(locations[target], target), FIRE) for target in order)), fetch=fetch)
    assert found == [{"host": FIRE, "name": "Boardroom Fire TV", "location": FIRE_LOCATION, "brand": "firetv", "mac": ""}]


async def test_an_lg_tv_that_also_answers_the_casting_search_stays_an_lg():
    dial_location = f"http://{LG}:1900/dd.xml"
    fetch = serving({LG_LOCATION: description(), dial_location: dial_description("LG Electronics", "webOS TV")})
    found = await discover.discover_tvs(
        send=answering((ssdp_answer(dial_location, DIAL), LG), (ssdp_answer(LG_LOCATION), LG)), fetch=fetch)
    assert found == [{"host": LG, "name": "Boardroom TV", "location": LG_LOCATION, "brand": "lg", "mac": ""}]
    assert fetch.asked == [LG_LOCATION]                     # its dedicated service needs no second description


async def test_the_three_brands_are_found_in_one_search_and_a_description_is_read_once():
    fetch = serving({LG_LOCATION: description(), LOCATION: samsung_description(), API: api_description(),
                     FIRE_LOCATION: dial_description()})
    found = await discover.discover_tvs(send=answering(
        (ssdp_answer(LG_LOCATION), LG), (ssdp_answer(LOCATION, RENDERING), SAMSUNG),
        (ssdp_answer(FIRE_LOCATION, DIAL), FIRE), (ssdp_answer(FIRE_LOCATION, DIAL), FIRE),
    ), fetch=fetch)
    assert sorted((tv["host"], tv["brand"]) for tv in found) == [(LG, "lg"), (SAMSUNG, "samsung"), (FIRE, "firetv")]
    assert fetch.asked.count(FIRE_LOCATION) == 1


async def test_a_fire_tvs_mac_comes_from_the_neighbor_table_when_it_is_there():
    async def neighbor(host):
        return "AA-BB-CC-DD-EE-60" if host == FIRE else ""
    found = await discover.discover_tvs(
        send=answering((ssdp_answer(FIRE_LOCATION, DIAL), FIRE)), fetch=serving({FIRE_LOCATION: dial_description()}),
        mac_resolver=neighbor)
    assert found[0]["mac"] == "aa:bb:cc:dd:ee:60"


# A Roku TV: its own search, and its own word for whether it is a TV

ROKU = "10.0.0.70"
ROKU_LOCATION = f"http://{ROKU}:8060/"
ROKU_INFO = f"http://{ROKU}:8060/query/device-info"


def roku_info(**fields):
    info = dict({"serial-number": "YN00H5555555", "is-tv": "true", "user-device-name": "Boardroom Roku",
                 "network-type": "wifi", "wifi-mac": "d8:13:99:f8:b0:c6", "ethernet-mac": "d4:3a:2e:07:fd:cb"}, **fields)
    return "<device-info>" + "".join(f"<{name}>{value}</{name}>" for name, value in info.items()) + "</device-info>"


async def test_a_roku_tv_is_found_by_its_own_search_with_the_mac_of_the_network_it_is_on():
    found = await discover.discover_tvs(
        send=answering((ssdp_answer(ROKU_LOCATION, discover.ROKU_TARGET), ROKU)), fetch=serving({ROKU_INFO: roku_info()}))
    assert found == [{"host": ROKU, "name": "Boardroom Roku", "location": ROKU_LOCATION, "brand": "roku",
                      "mac": "d8:13:99:f8:b0:c6"}]
    wired = await discover.discover_tvs(
        send=answering((ssdp_answer(ROKU_LOCATION, discover.ROKU_TARGET), ROKU)),
        fetch=serving({ROKU_INFO: roku_info(**{"network-type": "ethernet"})}))
    assert wired[0]["mac"] == "d4:3a:2e:07:fd:cb"


@pytest.mark.parametrize("page", [
    roku_info(**{"is-tv": "false"}), "<device-info><serial-number>1GU48T017973</serial-number></device-info>",
    "<html>not a Roku</html>", '<!DOCTYPE d [<!ENTITY x "true">]><device-info><is-tv>&x;</is-tv></device-info>',
    ConnectionError("unreachable"),
])
async def test_a_roku_stick_or_box_or_what_only_claims_to_be_a_roku_is_not_listed(page):
    """Find TVs lists TVs. A stick answers the casting search too, and its description names Roku, which is no TV brand here."""
    dial = f"http://{ROKU}:8060/dial/dd.xml"
    fetch = serving({ROKU_INFO: page, dial: dial_description("Roku", "Roku 3")})
    found = await discover.discover_tvs(send=answering(
        (ssdp_answer(ROKU_LOCATION, discover.ROKU_TARGET), ROKU), (ssdp_answer(dial, DIAL), ROKU)), fetch=fetch)
    assert found == []


async def test_a_roku_location_on_another_address_is_not_asked():
    fetch = serving({"http://10.0.0.99:8060/query/device-info": roku_info()})
    found = await discover.discover_tvs(
        send=answering((ssdp_answer("http://10.0.0.99:8060/", discover.ROKU_TARGET), ROKU)), fetch=fetch)
    assert found == [] and fetch.asked == []


# A Sony Bravia: the service its REST API is announced by

SONY = "10.0.0.80"
SONY_LOCATION = f"http://{SONY}:52323/dmr.xml"


def sony_description(manufacturer="Sony Corporation", name="Boardroom Bravia"):
    return (
        '<root xmlns="urn:schemas-upnp-org:device-1-0" xmlns:av="urn:schemas-sony-com:av"><device>'
        "<deviceType>urn:schemas-upnp-org:device:MediaRenderer:1</deviceType>"
        f"<friendlyName>{name}</friendlyName><manufacturer>{manufacturer}</manufacturer>"
        "<modelName>KD-55X85J</modelName></device></root>"
    )


async def test_a_sony_tv_is_found_by_its_own_service_and_stays_a_sony_whatever_else_it_answers():
    """A Bravia is a renderer (a search a Samsung is found by) and a casting device (a search a Fire TV is found by) too."""
    dial = f"http://{SONY}:8008/ssdp/device-desc.xml"
    fetch = serving({SONY_LOCATION: sony_description(), dial: dial_description("Sony", "KD-55X85J", "Cast name")})
    found = await discover.discover_tvs(send=answering(
        (ssdp_answer(dial, DIAL), SONY), (ssdp_answer(SONY_LOCATION, RENDERING), SONY),
        (ssdp_answer(SONY_LOCATION, discover.SONY_TARGET), SONY),
    ), fetch=fetch)
    assert found == [{"host": SONY, "name": "Boardroom Bravia", "location": SONY_LOCATION, "brand": "sony", "mac": ""}]


@pytest.mark.parametrize("page", [sony_description("Sonyx Ltd"), sony_description(""), ConnectionError("unreachable")])
async def test_the_sony_service_needs_a_description_that_names_sony(page):
    found = await discover.discover_tvs(
        send=answering((ssdp_answer(SONY_LOCATION, discover.SONY_TARGET), SONY)), fetch=serving({SONY_LOCATION: page}))
    assert found == []


# A Google TV or Android TV: a casting device with the remote's port open

GOOGLE = "10.0.0.90"
CAST_LOCATION = f"http://{GOOGLE}:8008/ssdp/device-desc.xml"


def probing(*open_hosts):
    asked = []

    async def probe(host, port):
        asked.append((host, port))
        return host in open_hosts
    probe.asked = asked
    return probe


async def test_a_casting_device_that_takes_the_remotes_connection_is_a_google_tv():
    probe = probing(GOOGLE)
    found = await discover.discover_tvs(
        send=answering((ssdp_answer(CAST_LOCATION, DIAL), GOOGLE)),
        fetch=serving({CAST_LOCATION: dial_description("TCL", "Smart TV Pro", "Boardroom TCL")}), probe=probe)
    assert found == [{"host": GOOGLE, "name": "Boardroom TCL", "location": CAST_LOCATION, "brand": "androidtv", "mac": ""}]
    assert probe.asked == [(GOOGLE, 6466)]


async def test_a_casting_device_without_the_remotes_port_or_without_a_description_is_not_listed():
    """A speaker, a Chromecast Audio, a set-top box of another kind: none of them is a TV the room can control."""
    probe = probing()
    found = await discover.discover_tvs(
        send=answering((ssdp_answer(CAST_LOCATION, DIAL), GOOGLE)),
        fetch=serving({CAST_LOCATION: dial_description("Google Inc.", "Chromecast Audio", "Kitchen")}), probe=probe)
    assert found == [] and probe.asked == [(GOOGLE, 6466)]
    probe = probing(GOOGLE)
    found = await discover.discover_tvs(
        send=answering((ssdp_answer(CAST_LOCATION, DIAL), GOOGLE)), fetch=serving({CAST_LOCATION: ConnectionError("x")}), probe=probe)
    assert found == [] and probe.asked == []                # nothing vouches for it: it is not even looked at


async def test_the_other_brands_are_decided_before_the_port_is_looked_at():
    """A Fire TV, a Samsung, a Sony and an LG are casting devices too, and stay what they are; none of them is probed."""
    probe = probing(FIRE, SAMSUNG, SONY, LG)
    samsung_dial, sony_dial, lg_dial = (f"http://{host}:8008/dd.xml" for host in (SAMSUNG, SONY, LG))
    fetch = serving({
        FIRE_LOCATION: dial_description(), LOCATION: samsung_description(), API: api_description(),
        samsung_dial: dial_description("Samsung Electronics", "QN65"), SONY_LOCATION: sony_description(),
        sony_dial: dial_description("Sony", "KD-55X85J"), LG_LOCATION: description(), lg_dial: dial_description("LG Electronics", "webOS"),
    })
    found = await discover.discover_tvs(send=answering(
        (ssdp_answer(FIRE_LOCATION, DIAL), FIRE), (ssdp_answer(samsung_dial, DIAL), SAMSUNG),
        (ssdp_answer(LOCATION, RENDERING), SAMSUNG), (ssdp_answer(sony_dial, DIAL), SONY),
        (ssdp_answer(SONY_LOCATION, discover.SONY_TARGET), SONY), (ssdp_answer(lg_dial, DIAL), LG), (ssdp_answer(LG_LOCATION), LG),
    ), fetch=fetch, probe=probe)
    assert sorted((tv["host"], tv["brand"]) for tv in found) == sorted(
        [(FIRE, "firetv"), (SAMSUNG, "samsung"), (SONY, "sony"), (LG, "lg")])
    assert probe.asked == []


async def test_a_search_with_stand_ins_never_opens_a_real_connection(monkeypatch):
    async def real(host, port):
        raise AssertionError("a test reached for the network")
    monkeypatch.setattr(discover, "listens", real)
    found = await discover.discover_tvs(
        send=answering((ssdp_answer(CAST_LOCATION, DIAL), GOOGLE)), fetch=serving({CAST_LOCATION: dial_description("TCL", "TV")}))
    assert found == []


async def test_the_real_probe_tells_an_open_port_from_a_closed_one_and_sends_nothing():
    import asyncio
    received = []

    async def serve(reader, writer):
        received.append(await reader.read())
        writer.close()
    server = await asyncio.start_server(serve, "127.0.0.1", 0)
    port = server.sockets[0].getsockname()[1]
    try:
        assert await discover.listens("127.0.0.1", port) is True
        await asyncio.sleep(0.05)
        assert received == [b""]
    finally:
        server.close()
        await server.wait_closed()
    assert await discover.listens("127.0.0.1", port) is False
