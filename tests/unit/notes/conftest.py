"""The meeting notes tests' stand-in services, on this machine only."""

import pytest
from aiohttp.test_utils import TestServer

from tests.unit.notes.stand_in import Services


@pytest.fixture
async def services():
    stand_in = Services()
    server = TestServer(stand_in.app, host="127.0.0.1")
    await server.start_server()
    stand_in.base = str(server.make_url("")).rstrip("/")
    yield stand_in
    await server.close()
