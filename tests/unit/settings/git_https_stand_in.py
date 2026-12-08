"""
A stand-in for an organization's git mirror (spec 2026-12-07 updates from a mirror, section 5): bare repositories served over HTTPS
from 127.0.0.1 with a test authority, by git's own `git http-backend` (the smart protocol, with filters and fetches of one commit
allowed, as Forgejo, Gitea and GitLab allow them) or as plain files (git's dumb protocol, which knows no filter). It can also answer
every request with a redirect to a plain http:// address.

    with GitMirror(tmp_path) as mirror:
        repo = mirror.repository("it/croom.to")      # a working clone to commit and push from
        mirror.url("it/croom.to")                    # https://localhost:<port>/it/croom.to.git
        mirror.env                                   # GIT_SSL_CAINFO for the test authority (the system store is not used)

Real git runs against it. Nothing leaves this machine.
"""

import os
import shutil
import ssl
import subprocess
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Dict, List, Optional

from tests.unit.notes.smtp_stand_in import certificates

HTTP_BACKEND = "/usr/lib/git-core/git-http-backend"
QUIET = {"GIT_CONFIG_GLOBAL": "/dev/null", "GIT_CONFIG_NOSYSTEM": "1", "GIT_AUTHOR_NAME": "Croom test", "GIT_AUTHOR_EMAIL": "t@example.org",
         "GIT_COMMITTER_NAME": "Croom test", "GIT_COMMITTER_EMAIL": "t@example.org"}


def git(*args: str, cwd: Optional[Path] = None, env: Optional[Dict[str, str]] = None) -> str:
    done = subprocess.run(["git", *args], cwd=cwd, capture_output=True, text=True, env={**os.environ, **QUIET, **(env or {})}, check=False)
    if done.returncode != 0:
        raise AssertionError(f"git {' '.join(args)} said {done.returncode}: {done.stderr}")
    return done.stdout.strip()


class Repository:
    """A working clone of one of the mirror's repositories: commit, tag, branch, and push to the mirror."""

    def __init__(self, work: Path, bare: Path, mirror: "GitMirror"):
        self.work, self.bare, self.mirror = work, bare, mirror

    def commit(self, title: str, files: Optional[Dict[str, str]] = None, branch: str = "main") -> str:
        if git("symbolic-ref", "--short", "HEAD", cwd=self.work) != branch:
            if self.has(branch):
                git("checkout", "-q", branch, cwd=self.work)
            elif self.has("HEAD"):
                git("checkout", "-q", "-b", branch, cwd=self.work)
            else:
                git("symbolic-ref", "HEAD", f"refs/heads/{branch}", cwd=self.work)
        for name, content in (files or {"notes.txt": title}).items():
            path = self.work / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(content)
            git("add", name, cwd=self.work)
        git("commit", "-q", "--allow-empty", "-m", title, cwd=self.work)
        sha = git("rev-parse", "HEAD", cwd=self.work)
        self.push(branch)
        return sha

    def has(self, branch: str) -> bool:
        return subprocess.run(["git", "rev-parse", "--verify", "-q", branch], cwd=self.work, capture_output=True).returncode == 0

    def push(self, branch: str = "main", force: bool = False) -> None:
        git("push", "-q", *(["--force"] if force else []), str(self.bare), f"HEAD:refs/heads/{branch}", cwd=self.work)
        self.mirror.refresh(self.bare)

    def tag(self, name: str, commit: str, annotated: bool = True) -> None:
        git("tag", "-f", *(["-a", "-m", name] if annotated else []), name, commit, cwd=self.work)
        git("push", "-q", "--force", str(self.bare), f"refs/tags/{name}", cwd=self.work)
        self.mirror.refresh(self.bare)

    def branch_at(self, branch: str, commit: str) -> None:
        git("push", "-q", "--force", str(self.bare), f"{commit}:refs/heads/{branch}", cwd=self.work)
        self.mirror.refresh(self.bare)

    def reset(self, commit: str, branch: str = "main") -> None:
        """Rewrite the branch to `commit` (a force-push)."""
        git("checkout", "-q", "-B", branch, commit, cwd=self.work)
        self.push(branch, force=True)


class GitMirror:
    """Serves the bare repositories under `root/srv` over HTTPS. `dumb` serves them as files (no smart protocol, no filter);
    `redirect` answers every request with a redirect to that address. `requests` lists the paths asked."""

    def __init__(self, folder: Path, dumb: bool = False):
        self.folder = Path(folder)
        self.srv = self.folder / "srv"
        self.srv.mkdir(parents=True, exist_ok=True)
        self.dumb = dumb
        self.redirect: Optional[str] = None
        self.requests: List[str] = []
        self.paths = certificates(self.folder)
        self._server: Optional[ThreadingHTTPServer] = None

    @property
    def env(self) -> Dict[str, str]:
        return {"GIT_SSL_CAINFO": str(self.paths["authority"])}

    @property
    def port(self) -> int:
        return self._server.server_address[1]

    def url(self, name: str) -> str:
        return f"https://localhost:{self.port}/{name}.git"

    def repository(self, name: str) -> Repository:
        bare = self.srv / f"{name}.git"
        bare.parent.mkdir(parents=True, exist_ok=True)
        git("init", "-q", "--bare", "-b", "main", str(bare))
        git("config", "uploadpack.allowFilter", "true", cwd=bare)
        git("config", "uploadpack.allowAnySHA1InWant", "true", cwd=bare)
        git("config", "http.receivepack", "false", cwd=bare)
        work = self.folder / "work" / name
        work.mkdir(parents=True)
        git("init", "-q", "-b", "main", cwd=work)
        return Repository(work, bare, self)

    def refresh(self, bare: Path) -> None:
        if self.dumb:
            git("update-server-info", cwd=bare)

    def __enter__(self) -> "GitMirror":
        mirror = self

        class Handler(BaseHTTPRequestHandler):
            def log_message(self, *args):
                pass

            def do_GET(self):
                self._answer()

            def do_POST(self):
                self._answer()

            def _answer(self):
                mirror.requests.append(self.path)
                if mirror.redirect:
                    self.send_response(301)
                    self.send_header("Location", mirror.redirect + self.path)
                    self.send_header("Content-Length", "0")
                    self.end_headers()
                    return
                path, _, query = self.path.partition("?")
                if mirror.dumb:
                    self._file(path, query)
                else:
                    self._backend(path, query)

            def _file(self, path, query):
                target = (mirror.srv / path.lstrip("/")).resolve()
                if not str(target).startswith(str(mirror.srv.resolve())) or not target.is_file():
                    self.send_response(404)
                    self.send_header("Content-Length", "0")
                    self.end_headers()
                    return
                body = target.read_bytes()
                self.send_response(200)
                self.send_header("Content-Type", "application/octet-stream")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)

            def _backend(self, path, query):
                length = int(self.headers.get("Content-Length") or 0)
                body = self.rfile.read(length) if length else b""
                env = {**os.environ, **QUIET, "GIT_PROJECT_ROOT": str(mirror.srv), "GIT_HTTP_EXPORT_ALL": "1", "PATH_INFO": path,
                       "QUERY_STRING": query, "REQUEST_METHOD": self.command, "CONTENT_TYPE": self.headers.get("Content-Type", ""),
                       "CONTENT_LENGTH": str(len(body)), "REMOTE_ADDR": "127.0.0.1"}
                if self.headers.get("Git-Protocol"):
                    env["GIT_PROTOCOL"] = self.headers["Git-Protocol"]
                if self.headers.get("Content-Encoding"):
                    env["HTTP_CONTENT_ENCODING"] = self.headers["Content-Encoding"]
                done = subprocess.run([HTTP_BACKEND], input=body, capture_output=True, env=env, check=False)
                head, _, payload = done.stdout.partition(b"\r\n\r\n")
                status, headers = 200, []
                for line in head.decode("latin-1").split("\r\n"):
                    if not line:
                        continue
                    name, _, value = line.partition(":")
                    if name.lower() == "status":
                        status = int(value.strip().split()[0])
                    else:
                        headers.append((name, value.strip()))
                self.send_response(status)
                for name, value in headers:
                    self.send_header(name, value)
                self.send_header("Content-Length", str(len(payload)))
                self.end_headers()
                self.wfile.write(payload)

        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        context.load_cert_chain(str(self.paths["cert"]), str(self.paths["key"]))
        server.socket = context.wrap_socket(server.socket, server_side=True)
        self._server = server
        threading.Thread(target=server.serve_forever, daemon=True).start()
        return self

    def __exit__(self, *exc) -> None:
        if self._server is not None:
            self._server.shutdown()
            self._server.server_close()

    def remove(self) -> None:
        shutil.rmtree(self.srv, ignore_errors=True)
