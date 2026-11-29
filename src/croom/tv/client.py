"""
The TV client's common interface, implemented by aiowebostv for LG and by the room's own adapters for the other brands (croom.tv.brands).
The service only ever sees a TvClient it was handed, so its tests run on a fake and never touch a TV or the library.
"""

from typing import Any, Awaitable, Callable, Dict, List, Optional, Protocol

from croom.tv.errors import TvError

StateCallback = Callable[[Any], Awaitable[None]]


class TvClient(Protocol):
    """The interface follows aiowebostv.WebOsClient; adapters provide compatible info and state.
    Optional features may raise TvError, and unavailable state is reported as None."""

    client_key: Optional[str]
    tv_info: Any
    tv_state: Any

    async def connect(self) -> bool: ...
    async def disconnect(self) -> None: ...
    def is_connected(self) -> bool: ...
    async def register_state_update_callback(self, callback: StateCallback) -> None: ...

    async def power_off(self) -> None: ...
    async def power_on(self) -> Dict[str, Any]: ...
    async def volume_up(self) -> Dict[str, Any]: ...
    async def volume_down(self) -> Dict[str, Any]: ...
    async def set_volume(self, volume: int) -> Dict[str, Any]: ...
    async def set_mute(self, mute: bool) -> Dict[str, Any]: ...
    async def channel_up(self) -> Dict[str, Any]: ...
    async def channel_down(self) -> Dict[str, Any]: ...
    async def set_channel(self, channel: str) -> Dict[str, Any]: ...
    async def get_inputs(self) -> Optional[List[Dict[str, Any]]]: ...
    async def set_input(self, input_id: str) -> Dict[str, Any]: ...
    async def get_apps(self) -> Optional[List[Dict[str, Any]]]: ...
    async def launch_app(self, app: str) -> Dict[str, Any]: ...
    async def send_message(self, message: str) -> Dict[str, Any]: ...

    # The remote's keys and the cursor, over the library's pointer socket
    async def button(self, name: str) -> None: ...
    async def move(self, d_x: int, d_y: int, down: int = 0) -> None: ...
    async def click(self) -> None: ...
    async def scroll(self, d_x: int, d_y: int) -> None: ...

    # A TV that is paired by a code it shows (Sony, Google TV) has, besides: `pairing_code`, the code's shape as
    # {"length", "kind"} with kind "digits" or "hex"; `awaiting_code`, true while connect() waits for the table to type it;
    # and `submit_code(code)`, which hands it over. The service asks for them by name, and the other clients have none.

    # Reads of the TV's state
    async def get_volume(self) -> Optional[int]: ...
    async def get_muted(self) -> Optional[bool]: ...
    async def get_input(self) -> Optional[str]: ...
    async def get_current_app(self) -> Optional[str]: ...
    async def get_current_channel(self) -> Dict[str, Any]: ...
    async def get_power_state(self) -> Dict[str, Any]: ...


ClientFactory = Callable[[str, Optional[str]], TvClient]


def adapter_class(brand: str) -> Optional[type]:
    """The room's own adapter for this brand; None for LG, whose client is the library's. TvError for a brand the room
    cannot control. An adapter is imported when it is asked for, so a room runs without the ones it does not use."""
    from croom.tv.brands import brand_of

    key = brand_of(brand).key
    if key == "samsung":
        from croom.tv.samsung import SamsungClient
        return SamsungClient
    if key == "firetv":
        from croom.tv.firetv import FireTvClient
        return FireTvClient
    if key == "roku":
        from croom.tv.roku import RokuClient
        return RokuClient
    if key == "sony":
        from croom.tv.sony import SonyClient
        return SonyClient
    if key == "androidtv":
        from croom.tv.androidtv import AndroidTvClient
        return AndroidTvClient
    return None


def real_client_factory(host: str, key: Optional[str], brand: str = "lg") -> TvClient:
    """A client for the real TV at host, paired with key (None to pair). Call it from a running event loop: the
    library binds to the loop it is created in. The library is imported here, not at the top of the module, so a
    room without a TV runs without it."""
    adapter = adapter_class(brand)
    if adapter is not None:
        return adapter(host, key)
    try:
        from aiowebostv import WebOsClient
    except ImportError as e:
        raise TvError("The TV library is not installed on this device: pip install aiowebostv") from e
    return WebOsClient(host, key)
