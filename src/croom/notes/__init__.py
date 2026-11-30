"""
Meeting notes (spec 2026-11-30 AI in the room). This version is the spec's phase 1, "the services, and no microphone": the provider
interface of section 7.3 with its two provider files, the Settings group of section 7.4, the services' key file, Check, and "on this
network" or "outside this network" from an address. Nothing here records: there is no Take notes, no microphone and no `pw-record`.

- `network`: where an address is, and the rule that an address outside this network must be https:// and is refused until Allow
  services outside this network is on.
- `keys`: the key file /etc/croom/notes-credentials.json, which the root helper saves from Settings.
- `providers`: the interface (`base`) and the two files, `openai_compatible` and `anthropic`.
- `check`: Settings' Check: a recording that ships with the room to the speech service, and fixed texts to the language model.

`network`, `keys` and `providers` (the package, not its files) use the standard library only: the root helper and the settings schema
import them. The provider files import aiohttp and Anthropic's package.
"""
