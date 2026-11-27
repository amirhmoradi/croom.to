"""Safety net for the remote-operations tests.

``croom.dashboard.remote`` runs ``sudo shutdown``, ``sudo systemctl restart``
and ``sudo apt-get install``. A test that forgets to patch the right function
would run them for real on any machine with passwordless sudo, so no test in
this directory may start a process: both asyncio entry points are replaced by
a stand-in that records the call and reports success with no output.
"""

from unittest.mock import AsyncMock, MagicMock

import pytest


def _fake_process():
    process = MagicMock()
    process.returncode = 0
    process.communicate = AsyncMock(return_value=(b"", b""))
    process.wait = AsyncMock(return_value=0)
    return process


@pytest.fixture(autouse=True)
def no_real_processes(monkeypatch):
    """Replace asyncio's process creation for every test in this directory."""
    calls = []

    async def fake_exec(*args, **kwargs):
        calls.append(("exec", args))
        return _fake_process()

    async def fake_shell(cmd, **kwargs):
        calls.append(("shell", (cmd,)))
        return _fake_process()

    monkeypatch.setattr("asyncio.create_subprocess_exec", fake_exec)
    monkeypatch.setattr("asyncio.create_subprocess_shell", fake_shell)
    return calls
