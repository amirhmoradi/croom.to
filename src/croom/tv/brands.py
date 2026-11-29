"""
The TV brands the room can control, and what differs between them. One entry per brand: the service, the selection, the
search of the network, the check and the room page all read this table, so a brand is added here and in its adapter and
nowhere else by name.
"""

from dataclasses import dataclass
from typing import Any, Dict, Tuple

from croom.tv.errors import TvError


@dataclass(frozen=True)
class Brand:
    key: str                        # tv.brand in the config and in a saved selection
    name: str                       # as a person says it: "an LG TV", "a Fire TV"
    pointer: bool                   # the TV has a cursor the table's trackpad can move
    direct_inputs: bool             # an HDMI input can be chosen by name (else the TV's own source menu is opened)
    mute_state: bool                # the TV says whether it is muted (else Mute is the remote's toggle)
    input_feedback: bool = True     # the TV says which input it shows (else a join switches to the room Pi's each time)
    power_always_known: bool = True     # a TV that answers always says whether it is on
    wake_needs_mac: bool = True     # only Wake-on-LAN turns it on (else it is told to over its own connection as well)
    wake_setting: str = ""          # what to check on the TV when it does not turn on
    pair_error: str = ""            # the class name of the adapter's "the TV declined this table" error

    def capabilities(self) -> Dict[str, Any]:
        """What the room page asks before it draws a control."""
        return {"pointer": self.pointer, "direct_inputs": self.direct_inputs, "mute_state": self.mute_state,
                "input_feedback": self.input_feedback}


BRANDS: Dict[str, Brand] = {brand.key: brand for brand in (
    Brand("lg", "LG", pointer=True, direct_inputs=True, mute_state=True,
          wake_setting="check that Wake-on-LAN is enabled on it (Mobile TV On)", pair_error="WebOsTvPairError"),
    Brand("samsung", "Samsung", pointer=False, direct_inputs=False, mute_state=False, power_always_known=False,
          wake_setting="check that Wake-on-LAN is enabled on it (Power On with Mobile)", pair_error="SamsungPairError"),
    Brand("sony", "Sony", pointer=False, direct_inputs=True, mute_state=True, wake_needs_mac=False,
          wake_setting="check that Remote start is on (Settings › Network › Remote start), so that it answers in standby,",
          pair_error="SonyPairError"),
    Brand("roku", "Roku TV", pointer=False, direct_inputs=True, mute_state=False, wake_needs_mac=False,
          wake_setting="check that Fast TV start is on (Settings › System › Power), so that it answers in standby,",
          pair_error="RokuPairError"),
    Brand("firetv", "Fire TV", pointer=False, direct_inputs=True, mute_state=False, input_feedback=False,
          power_always_known=False, wake_needs_mac=False,
          wake_setting="check that it stays on the network in standby (a network cable helps) and that ADB debugging is on",
          pair_error="FireTvPairError"),
    Brand("androidtv", "Google TV", pointer=False, direct_inputs=True, mute_state=True, input_feedback=False,
          wake_needs_mac=False,
          wake_setting="check that it stays on the network in standby (a network cable helps),",
          pair_error="AndroidTvPairError"),
)}

# A brand written into the config by hand that the room does not know: the least a TV can do, so that nothing is promised.
UNKNOWN = Brand("", "TV", pointer=False, direct_inputs=False, mute_state=False,
                wake_setting="check that Wake-on-LAN is enabled on it")

PAIR_ERRORS: Tuple[str, ...] = tuple(brand.pair_error for brand in BRANDS.values())


def brand_of(key: Any) -> Brand:
    """The brand of this name; TvError, in words, for one the room cannot control."""
    brand = BRANDS.get(key) if isinstance(key, str) else None
    if brand is None:
        raise TvError(f"Unsupported TV brand: {key}")
    return brand


def brand_names(joiner: str = "and") -> str:
    """The brands in a sentence: "LG, Samsung and Fire TV"."""
    names = [brand.name for brand in BRANDS.values()]
    return names[0] if len(names) == 1 else f"{', '.join(names[:-1])} {joiner} {names[-1]}"
