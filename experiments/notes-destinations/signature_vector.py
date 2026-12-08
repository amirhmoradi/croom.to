"""
The value tests/unit/notes/test_destination.py holds the room's webhook signature to, made by Standard Webhooks' own reference library
in a throwaway container (the package is not added to the room or its tests):

    docker run --rm -v "$PWD/experiments/notes-destinations":/v:ro python:3.12-slim \
        sh -c "pip install -q standardwebhooks==1.4.2 && python -I /v/signature_vector.py"

Printed on 2026-12-08: SIGNATURE v1,1Fqh5tdsCiV/tOnrisOkStRK/CBxUOzM1Fg3E+6uOHU=
"""

import base64
from datetime import datetime, timezone

from standardwebhooks.webhooks import Webhook

secret = "whsec_" + base64.b64encode(bytes(range(32))).decode()
msg_id = "msg_0123456789abcdef0123456789abcdef"
ts = 1764500000
payload = '{"type":"meeting_notes.written","timestamp":"2025-11-30T10:53:20Z","data":{"room":"Salle 3","notes":"Décidé : lundi."}}'
wh = Webhook(secret)
signature = wh.sign(msg_id, datetime.fromtimestamp(ts, tz=timezone.utc), payload)
print("SECRET", secret)
print("SIGNATURE", signature)
# and the verification of it, as a receiver does
headers = {"webhook-id": msg_id, "webhook-timestamp": str(ts), "webhook-signature": signature}
try:
    wh.verify(payload, headers)
    print("VERIFY ok (unexpected: timestamp too old)")
except Exception as e:
    print("VERIFY", type(e).__name__, e)
