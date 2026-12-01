"""
The room page's access log (aiohttp's "aiohttp.access" logger, which the agent writes at INFO when it is started with -v).

aiohttp's own line writes the request's path and its Referer, and a notes page's path is its link: `/notes/<id>/<key>`, the key
that opens a meeting's notes (spec 2026-11-30 AI in the room, section 9 point 10: never a notes link in the journal). This line is
aiohttp's default one with the path of any notes page written as `/notes/…` and no Referer at all (a page opened from the notes
page would carry its address there; the notes page also asks the browser to send none).
"""

from aiohttp.abc import AbstractAccessLogger

NOTES_PREFIX = "/notes/"
HIDDEN = "/notes/…"


def shown_path(path: str) -> str:
    """A request's path as the log may write it."""
    return HIDDEN if path.startswith(NOTES_PREFIX) else path


class RoomAccessLogger(AbstractAccessLogger):
    """`<address> "<method> <path> HTTP/1.1" <status> <bytes> "<user agent>"`, with no notes link and no Referer."""

    def log(self, request, response, time: float) -> None:
        if not self.logger.isEnabledFor(20):
            return
        version = f"{request.version.major}.{request.version.minor}" if request is not None else "-"
        line = (f'{request.remote if request is not None else "-"} "{request.method if request is not None else "-"} '
                f'{shown_path(request.path) if request is not None else "-"} HTTP/{version}" {response.status} '
                f'{response.body_length} "{request.headers.get("User-Agent", "-") if request is not None else "-"}"')
        self.logger.info(line.replace("\r", "\\r").replace("\n", "\\n"))
