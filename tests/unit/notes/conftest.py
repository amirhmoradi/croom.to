"""The meeting notes tests' stand-in services, on this machine only."""

import pytest
from aiohttp.test_utils import TestServer

from tests.unit.notes.stand_in import Elsewhere, Services


@pytest.fixture
async def services():
    stand_in = Services()
    server = TestServer(stand_in.app, host="127.0.0.1")
    await server.start_server()
    stand_in.base = str(server.make_url("")).rstrip("/")
    yield stand_in
    await server.close()


@pytest.fixture
async def elsewhere():
    """A server on another port: a host the table never named (where a redirect or a proxy would take a request)."""
    other = Elsewhere()
    server = TestServer(other.app, host="127.0.0.1")
    await server.start_server()
    other.base = str(server.make_url("")).rstrip("/")
    yield other
    await server.close()
