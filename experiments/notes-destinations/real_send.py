"""
The room's own sending code (croom.notes.destination) against a real Nextcloud and a webhook receiver checked by Standard Webhooks' own
library, both in containers made by up.sh (spec 2026-12-08 notes to your tools, section 6). Not a test of the suite, and nothing the
room runs: it prints what each step got.

Nextcloud is reached as https://cloud.example.org through a TLS proxy of this script's own, whose authority alone the room's trust store
holds (made as the tests make theirs), and whose name resolves, for the room, to 127.0.0.1 (on this network). The proxy can drop the
answer of the next request after passing the request on, as a connection lost at the wrong moment would.

    sh experiments/notes-destinations/up.sh up
    PYTHONPATH=src:. python experiments/notes-destinations/real_send.py
    sh experiments/notes-destinations/up.sh down
"""

import asyncio
import json
import os
import ssl
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

from croom.core.config import NotesConfig
from croom.notes.destination import Sender, payload, sign, webhook_key
from tests.unit.notes.smtp_stand_in import certificates

D = Path(os.environ.get("CROOM_NC_DIR", Path(tempfile.gettempdir()) / "croom-notes-destinations"))
SETUP = json.loads((D / "setup.json").read_text())
NEXTCLOUD = ("127.0.0.1", 18205)
RECEIVER = "http://127.0.0.1:18206"
SECRET = "whsec_AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8="
UP = Path(__file__).with_name("up.sh")
NOW = time.time()
CONTENT = dict(room="Salle 3", notes="- Décidé : la revue est lundi.\n- Anna envoie le budget.",
               words=[{"at": "00:00:05", "where": "In the room", "text": "La revue est lundi."}], silent=[],
               delete_at=NOW + 24 * 3600, written_at=NOW)


class Proxy:
    """TLS on the outside, plain HTTP to Nextcloud inside. `drop_next`: pass the next request on, then close the room's connection
    without its answer."""

    def __init__(self, paths):
        self.context = ssl.create_default_context(ssl.Purpose.CLIENT_AUTH)
        self.context.load_cert_chain(paths["cert"], paths["key"])
        self.drop_next = False
        self.port = 0

    async def start(self):
        self.server = await asyncio.start_server(self.client, "127.0.0.1", 0, ssl=self.context)
        self.port = self.server.sockets[0].getsockname()[1]

    async def client(self, reader, writer):
        drop, self.drop_next = self.drop_next, False
        up_reader, up_writer = await asyncio.open_connection(*NEXTCLOUD)

        async def pipe(src, dst):
            try:
                while data := await src.read(65536):
                    dst.write(data)
                    await dst.drain()
            except (ConnectionError, asyncio.IncompleteReadError):
                pass
            finally:
                dst.close()

        if drop:
            to_up = asyncio.create_task(pipe(reader, up_writer))
            answer = await up_reader.read(65536)                 # Nextcloud answered: the room never sees it
            print(f"    (the proxy dropped Nextcloud's answer: {answer.split(b' ', 2)[1].decode()})")
            writer.close()
            to_up.cancel()
            up_writer.close()
            return
        await asyncio.gather(pipe(reader, up_writer), pipe(up_reader, writer))


def files(folder):
    """The names in one of the room's account folders, read as the account (not by the room's code, which reads nothing)."""
    request = urllib.request.Request(f"http://{NEXTCLOUD[0]}:{NEXTCLOUD[1]}/remote.php/dav/files/room/{folder}/", method="PROPFIND",
                                     headers={"Depth": "1"})
    import base64
    request.add_header("Authorization", "Basic " + base64.b64encode(f"room:{SETUP['account_password']}".encode()).decode())
    body = urllib.request.urlopen(request).read().decode()
    import re
    from urllib.parse import unquote
    return sorted(unquote(h.rsplit("/", 1)[-1]) for h in re.findall(r"<d:href>([^<]*[^/])</d:href>", body))


async def main():
    paths = certificates(Path(tempfile.mkdtemp()), ("cloud.example.org",))
    proxy = Proxy(paths)
    await proxy.start()
    authority = str(paths["authority"])
    sender = Sender(resolver=lambda host: ("127.0.0.1",), context=lambda: ssl.create_default_context(cafile=authority),
                    sleep=lambda s: asyncio.sleep(0.5), timeout=30.0)
    base = f"https://cloud.example.org:{proxy.port}"
    account = NotesConfig(send_kind="webdav", send_address=f"{base}/remote.php/dav/files/room/Notes/", send_user="room")
    drop = NotesConfig(send_kind="webdav", send_address=f"{base}/public.php/dav/files/{SETUP['token']}/")
    version = subprocess.run(["docker", "exec", "-u", "www-data", "croom-nc-experiment", "php", "occ", "-V"], capture_output=True,
                             text=True).stdout.strip()
    print(f"{version}, through a TLS proxy as cloud.example.org\n")

    async def step(words, config, secret, item=None):
        got = await sender.deliver(item or payload("webdav", **CONTENT), config, secret)
        print(f"- {words}: {got}")
        return got

    print("An account's folder (user room, its app password):")
    await step("the notes", account, SETUP["app_password"])
    await step("the same meeting again (the name is taken: If-None-Match)", account, SETUP["app_password"])
    proxy.drop_next = True
    await step("the answer lost, then tried again", account, SETUP["app_password"], payload("webdav", **{**CONTENT, "written_at": NOW + 60}))
    await step("a folder that does not exist", NotesConfig(**{**account.__dict__, "send_address": f"{base}/remote.php/dav/files/room/Missing/"}),
               SETUP["app_password"])
    await step("a wrong app password", account, "wrong-wrong-wrong-wrong-wrong")
    subprocess.run(["sh", str(UP), "quota", "1 KB"], check=True, capture_output=True)
    await step("over the account's quota (1 KB)", account, SETUP["app_password"], payload("webdav", **{**CONTENT, "written_at": NOW + 120}))
    subprocess.run(["sh", str(UP), "quota", "none"], check=True, capture_output=True)
    print(f"  The folder Notes holds: {files('Notes')}")

    for s2s in ("on", "off"):
        subprocess.run(["sh", str(UP), "s2s", s2s], check=True, capture_output=True)
        print(f"\nA file drop (anonymous, the share's password), outgoing server-to-server sharing {s2s}:")
        await step("the notes", drop, SETUP["drop_password"], payload("webdav", **{**CONTENT, "written_at": NOW + (180 if s2s == 'on' else 240)}))
        proxy.drop_next = True
        await step("the answer lost, then tried again", drop, SETUP["drop_password"],
                   payload("webdav", **{**CONTENT, "written_at": NOW + (300 if s2s == 'on' else 360)}))
        await step("a wrong password", drop, "wrong")
        for header in (True, False):
            code = subprocess.run(["curl", "-s", "-o", "/dev/null", "-w", "%{http_code}", "-u", f"anonymous:{SETUP['drop_password']}",
                                   *(["-H", "X-Requested-With: XMLHttpRequest"] if header else []), "-T", "-",
                                   f"http://{NEXTCLOUD[0]}:{NEXTCLOUD[1]}/public.php/dav/files/{SETUP['token']}/curl-{s2s}-{header}.md"],
                                  input="x", capture_output=True, text=True).stdout
            print(f"- curl, {'with' if header else 'without'} X-Requested-With: {code}")
        for method in ("GET", "PROPFIND"):
            code = subprocess.run(["curl", "-s", "-o", "/dev/null", "-w", "%{http_code}", "-X", method, "-u",
                                   f"anonymous:{SETUP['drop_password']}", "-H", "X-Requested-With: XMLHttpRequest",
                                   f"http://{NEXTCLOUD[0]}:{NEXTCLOUD[1]}/public.php/dav/files/{SETUP['token']}/"],
                                  capture_output=True, text=True).stdout
            print(f"- curl {method} of the file drop: {code}")
    print(f"  The folder Drop holds (read as its owner): {files('Drop')}")
    one = files("Notes")[0]
    print(f"\nThe file {one!r} as Nextcloud keeps it:")
    request = urllib.request.Request(f"http://{NEXTCLOUD[0]}:{NEXTCLOUD[1]}/remote.php/dav/files/room/Notes/" + urllib.request.quote(one))
    import base64
    request.add_header("Authorization", "Basic " + base64.b64encode(f"room:{SETUP['account_password']}".encode()).decode())
    print("    " + urllib.request.urlopen(request).read().decode().replace("\n", "\n    "))

    print("A webhook receiver checking with standardwebhooks 1.4.2 (http:// on this network):")
    hook = NotesConfig(send_kind="webhook", send_address=f"{RECEIVER}/hooks/notes")
    item = payload("webhook", **CONTENT)
    await step("the notes (the receiver answers 503 to an id's first request)", hook, SECRET, item)
    stamp = str(int(time.time()))
    changed = item.body.replace(b"lundi", b"mardi")
    request = urllib.request.Request(f"{RECEIVER}/hooks/notes", data=changed, method="POST", headers={
        "Content-Type": "application/json", "webhook-id": item.msg_id, "webhook-timestamp": stamp,
        "webhook-signature": sign(webhook_key(SECRET), item.msg_id, int(stamp), item.body)})
    try:
        code = urllib.request.urlopen(request).status
    except urllib.error.HTTPError as e:
        code = e.code
    print(f"- the same id, a changed byte, the room's signature of the unchanged body: {code}")
    log = json.loads(urllib.request.urlopen(f"{RECEIVER}/log").read())
    for entry in log:
        print(f"    {entry}")


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
