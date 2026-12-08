"""
`python -m croom.admin`: the root helper, as croom-admin.service runs it.

    python -m croom.admin --owner pi --group pi
    python -m croom.admin --check

`--check` imports everything the helper runs and makes its jobs, without listening or touching the machine, and exits 0: an update
runs it with a new release's Python before switching to it, so that a release whose helper would not start is never switched to.

`--owner` and `--group` are the user the room software runs as and its group: the config and keys the helper writes are theirs, and
the socket's group is theirs, so that the room software (and only it, and root) can ask.

`--update-source` (spec 2026-12-07 updates from a mirror, section 4.1), run by root over SSH or by the installer, sets where the room's
updates come from, in /etc/croom/update-source.json, after checking every value and asking the source itself in the helper's own clone:

    python -m croom.admin --update-source https://git.example.org/it/croom.to.git [--branch main] [--hold v2.4.0]
                          [--door-sign github|none|URL] [--browser-download-host URL]
    python -m croom.admin --update-source github      # back to GitHub and main, with no hold: the file is removed
    python -m croom.admin --update-source show
"""

import argparse
import asyncio
import logging
import os
import signal
import sys

from croom.admin.client import SOCKET_PATH
from croom.admin.jobs import Host, Jobs, Paths
from croom.admin.server import AdminServer


def main(argv=None) -> None:
    parser = argparse.ArgumentParser(prog="python -m croom.admin", description="Croom root helper (croom-admin)")
    parser.add_argument("--socket", default=SOCKET_PATH, help=f"the socket to listen on (default {SOCKET_PATH})")
    parser.add_argument("--owner", default="croom", help="the user the room software runs as (default croom)")
    parser.add_argument("--group", default=None, help="the room software's group: the socket's and its files' (default the owner's name)")
    parser.add_argument("--check", action="store_true", help="make the jobs and exit 0, without listening: this release's helper starts")
    parser.add_argument("--update-source", metavar="URL|github|show", help="set where updates come from (root only), then exit")
    parser.add_argument("--branch", default=None, help="with --update-source: the branch (default main)")
    parser.add_argument("--hold", default=None, help="with --update-source: the version to hold the room at (a tag or a commit)")
    parser.add_argument("--door-sign", default=None, help="with --update-source: github, none, or the URL of the door sign's manifest")
    parser.add_argument("--browser-download-host", default=None, help="with --update-source: a mirror of Playwright's downloads")
    args = parser.parse_args(argv)
    if args.update_source is not None:
        update_source(args, Paths())
        return
    group = args.group or args.owner
    if args.check:
        AdminServer(args.socket, Jobs(Host(paths=Paths(), owner=args.owner, group=group)).table, group=group)
        print("The helper starts")
        return

    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")
    jobs = Jobs(Host(paths=Paths(), owner=args.owner, group=group))
    jobs.resume()
    try:
        asyncio.run(_serve(AdminServer(args.socket, jobs.table, group=group)))
    except KeyboardInterrupt:
        pass


def update_source(args: argparse.Namespace, paths: Paths) -> None:
    """--update-source: show, remove or write /etc/croom/update-source.json (exits 1 with the reason when a value or the source is
    not right; nothing is written then)."""
    from croom.settings.github import GitHub, GitHubError
    from croom.settings.update_source import UpdateSourceError, from_json, load, save
    from croom.settings.updates import PolicyError, UpdatePolicy

    def refuse(words: str) -> None:
        print(words, file=sys.stderr)
        sys.exit(1)

    more = {key: value for key, value in (("branch", args.branch), ("hold", args.hold), ("door_sign", args.door_sign),
                                          ("browser_download_host", args.browser_download_host)) if value}
    if args.update_source == "show":
        try:
            source = load(paths.config_dir, owner=os.geteuid())
        except UpdateSourceError as e:
            refuse(str(e))
        shown = source.shown()
        print(f"Updates from {shown['url']}, branch {shown['branch']}" + (f", held at {shown['hold']}" if shown["hold"] else "")
              + f"; door sign: {shown['door_sign']}" + ("" if source.to_json() else " (no update source file: GitHub and main)"))
        return
    if args.update_source == "github" and not more:
        save(paths.config_dir, None)
        print("Updates from GitHub, branch main: the update source file is removed")
        return
    data = dict(more) if args.update_source == "github" else dict(more, source=args.update_source)
    try:
        source = from_json(data)
    except UpdateSourceError as e:
        refuse(str(e).replace(" in /etc/croom/update-source.json", "").replace(": fix it over SSH", ""))
    paths.admin_dir.mkdir(mode=0o700, parents=True, exist_ok=True)
    policy = UpdatePolicy(GitHub(), paths.config_dir, paths.admin_dir / "source.git", owner=os.geteuid())
    try:
        held = policy.check_source(source)
    except PolicyError as e:
        refuse(str(e))
    except GitHubError as e:
        refuse(f"Can't use {source.url}, branch {source.branch}: {e}")
    save(paths.config_dir, source)
    print(f"Updates from {source.where}, branch {source.branch}" + (f", held at {source.hold} ({held[:7]})" if held else "")
          + f"; door sign: {source.door_sign_mode}")


async def _serve(server: AdminServer) -> None:
    """Serve until systemd stops the helper (SIGTERM), then remove the socket: a socket left behind would look like a helper there."""
    task = asyncio.current_task()
    asyncio.get_running_loop().add_signal_handler(signal.SIGTERM, task.cancel)
    try:
        await server.serve()
    except asyncio.CancelledError:
        pass


if __name__ == "__main__":
    main()
