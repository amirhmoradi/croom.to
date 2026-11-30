"""
The meeting notes providers (spec 2026-11-30 AI in the room, section 7.3, decision 10): one file each, one class each, answering
one or both of the room's two sentences, `transcribe` and `write`.

Adding a provider is a file: a class with the interface of `base.Provider`, a line in the lists below, and a stand-in for its tests.

This package's own module names the providers without importing them (standard library only: the settings schema, which the root
helper imports, offers these lists); `provider_class` imports a provider's file when the room first uses it.
"""

import importlib
from typing import Dict, Tuple

OPENAI_COMPATIBLE = ("openai_compatible", "An OpenAI-compatible address")
ANTHROPIC = ("anthropic", "Anthropic")
# What Settings offers for each sentence: Anthropic sells no speech service
SPEECH: Tuple[Tuple[str, str], ...] = (OPENAI_COMPATIBLE,)
TEXT: Tuple[Tuple[str, str], ...] = (OPENAI_COMPATIBLE, ANTHROPIC)
_MODULES: Dict[str, str] = {
    "openai_compatible": "croom.notes.providers.openai_compatible",
    "anthropic": "croom.notes.providers.anthropic",
}


def provider_class(name: str):
    """The provider class the config names; KeyError for a name that is none."""
    return importlib.import_module(_MODULES[name]).PROVIDER
