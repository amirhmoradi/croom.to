"""A machine's time zone for a test: /etc/localtime as systemd keeps it, a link into the zone files, in a folder of the test's own.
croom.settings.zone reads the two places by their module names each time, so a room page served in the test reads these."""
from croom.settings import zone


def set_machine_zone(monkeypatch, folder, name):
    """Make the machine's zone `name` ("Europe/London") for this test; None is a machine that names none."""
    link = folder / "localtime"
    if link.is_symlink():
        link.unlink()
    if name:
        link.symlink_to(f"/usr/share/zoneinfo/{name}")
    monkeypatch.setattr(zone, "LOCALTIME", link)
    monkeypatch.setattr(zone, "NAMED", folder / "no-timezone-file")
