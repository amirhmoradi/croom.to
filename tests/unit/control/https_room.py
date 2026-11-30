"""A room on HTTPS for the tests whose client is not on an event loop (the touch Pi's agent, the table screen's installer): the real
control service, with its second listener and its own authority, served from a thread of its own. No browser, no stand-in for the
room: only the names in its certificate are given, so that nothing is read from this machine's interfaces."""

import asyncio
import tempfile
import threading
from pathlib import Path

from croom.control.https import RoomHttps
from croom.control.service import ControlService


def no_room_devices():
    return {"speakers": [], "microphones": [], "cameras": []}


class NoKeyboard:
    def close(self):
        pass


class RoomOnHttps:
    """`with RoomOnHttps() as room`: room.port (HTTP), room.https_port, room.authority_file (what a screen that trusts the room
    trusts) and room.service. The certificate names 127.0.0.1 and localhost, and `names` beside them."""

    def __init__(self, names=()):
        self._folder = tempfile.TemporaryDirectory()
        self._names = list(names) + ["127.0.0.1", "localhost"]
        self.authority_file = Path(self._folder.name) / "https" / "authority.pem"
        self.port = self.https_port = self.service = None
        self._loop = asyncio.new_event_loop()
        self._ready = threading.Event()
        self._stop = None
        self._thread = threading.Thread(target=self._run, daemon=True)

    def _run(self):
        asyncio.set_event_loop(self._loop)
        try:
            self._loop.run_until_complete(self._main())
        finally:
            self._loop.close()

    async def _main(self):
        folder = Path(self._folder.name)
        self.service = ControlService(
            config={"host": "127.0.0.1", "port": 0, "room_name": "Lab", "settings_file": str(folder / "control-settings.json"),
                    "https_port": 0, "https_dir": str(folder / "https")},
            find_devices=no_room_devices, keyboard=NoKeyboard(), addresses=lambda port, host: {"url": None, "name_url": None},
            https=RoomHttps(folder / "https", names=lambda: list(self._names), hostname="croom-room"))
        await self.service.start()
        self.port, self.https_port = self.service.bound_port, self.service.https_bound_port
        self._stop = asyncio.Event()
        self._ready.set()
        await self._stop.wait()
        await self.service.stop()

    def __enter__(self):
        self._thread.start()
        assert self._ready.wait(10), "the room did not start"
        assert self.https_port, "the room has no HTTPS listener"
        return self

    def __exit__(self, *exc):
        if self._thread.is_alive():
            self._loop.call_soon_threadsafe(self._stop.set)
            self._thread.join(10)
        self._folder.cleanup()
