"""
A webhook receiver that checks each request with Standard Webhooks' own reference library (the Python package standardwebhooks), as an
organization's automation would: run in a python:3.12-slim container by up.sh, never on this machine and never by the room.

POST /hooks/notes: the first request of each webhook-id is answered 503 (so that the room tries again, and the id can be seen to stay the
same); later ones are verified by the library and answered 204, or 400 when the signature does not hold. GET /log: what was received.
"""

import json
from http.server import BaseHTTPRequestHandler, HTTPServer

from standardwebhooks.webhooks import Webhook

SECRET = "whsec_AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8="     # the tests' own: tests/unit/notes/destination_stand_in.py
HOOK = Webhook(SECRET)
LOG = []
SEEN = set()


class Receiver(BaseHTTPRequestHandler):
    def do_POST(self):
        body = self.rfile.read(int(self.headers.get("Content-Length", "0")))
        headers = {k.lower(): v for k, v in self.headers.items()}
        msg_id = headers.get("webhook-id", "")
        entry = {"id": msg_id, "timestamp": headers.get("webhook-timestamp"), "bytes": len(body)}
        if self.path != "/hooks/notes":
            status = 404
        elif msg_id not in SEEN:
            SEEN.add(msg_id)
            status = 503
        else:
            try:
                data = HOOK.verify(body, headers)
                entry.update(verified=True, type=data.get("type"), keys=sorted(data.get("data", {})))
                status = 204
            except Exception as e:  # noqa: BLE001 - what the library says is what the log shows
                entry.update(verified=False, error=f"{type(e).__name__}: {e}")
                status = 400
        entry["status"] = status
        LOG.append(entry)
        self.send_response(status)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self):
        body = json.dumps(LOG).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass


HTTPServer(("0.0.0.0", 8080), Receiver).serve_forever()
