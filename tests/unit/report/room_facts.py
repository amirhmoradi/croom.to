"""A room made of stand-ins with every part filled, and with things planted in it that must never leave the room in a report (spec
2026-12-08 report a problem, sections 3.4 and 7): a meeting title, a Zoom link with its passcode, a Jitsi link, an organizer's address, a
booking title inside a calendar problem, a people count, a device token, a Wi-Fi name and password in a device's job, a camera picture,
a sign's photo, notes being taken, and log lines holding a title and a link."""

from datetime import datetime, timedelta, timezone

from croom.report.build import Facts

MEETING_TITLE = "Acquisition of Northwind, board only"
ZOOM_LINK = "https://us02web.zoom.us/j/81234567890?pwd=SeCrEtPaSs123"
ZOOM_BARE = "zoom.us/j/81234567890?pwd=SeCrEtPaSs123"
JITSI_LINK = "https://meet.example.org/QuarterlyLayoffsPlan"
ORGANIZER = "ceo.private@example.org"
BOOKING_TITLE = "Salary review of Marie Curie"
PEOPLE = 7
DEVICE_TOKEN = "tok_8d1e5a0c4b7f9e2d"
WIFI_NAME, WIFI_PASSWORD = "Northwind-Guest", "wifi-pass-Zx81!"
PICTURE = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD"
SIGN_PHOTO = "sign-photo-0c9e1b.jpg"
NOTES_TEXT = "Summary: the layoffs are planned for March"
LOG_LINE = f"Join failed for {ZOOM_LINK}: the meeting has not started; Could not send the booking {BOOKING_TITLE}"
DEVICE_ADDRESS, DEVICE_MAC = "192.168.7.44", "dc:a6:32:01:02:03"
TV_MAC, TV_HOST = "a8:23:fe:11:22:33", "192.168.7.50"
KEY = "glpi-remote-key-must-not-leave"
PIN = "4826"

SECRETS = (MEETING_TITLE, "pwd=SeCrEtPaSs123", "SeCrEtPaSs123", "81234567890", "QuarterlyLayoffsPlan", ORGANIZER, BOOKING_TITLE,
           DEVICE_TOKEN, WIFI_NAME, WIFI_PASSWORD, PICTURE, "/9j/4AAQ", SIGN_PHOTO, NOTES_TEXT, "layoffs", DEVICE_ADDRESS, DEVICE_MAC,
           TV_MAC, TV_HOST, KEY, PIN, "Anna Participant", "chat message hello", "Join failed for")
AT = datetime(2026, 12, 8, 10, 4, tzinfo=timezone(timedelta(hours=1)))


def facts(category="sound", note="The speaker crackles when someone talks.", **changes):
    """Facts as the control service gathers them, the planted things in the blocks they come from."""
    meeting = {"state": "error", "platform": "zoom", "meeting_id": "81234567890", "title": MEETING_TITLE, "url": ZOOM_LINK,
               "error": f"Zoom refused {ZOOM_LINK} ({ZOOM_BARE}) for {MEETING_TITLE}: ask {ORGANIZER}",
               "participants": {"count": 2, "list": [{"name": "Anna Participant"}]},
               "chat": {"unread": 1, "messages": [{"text": "chat message hello"}]}, "dialog": {"title": "Recording", "text": NOTES_TEXT}}
    device = {"id": "a1b2c3d4", "kind": "sign", "name": "Lobby sign", "state": "joined", "online": True, "seenSecondsAgo": 3,
              "version": "5", "versionName": "1.5.0", "cannot": ["camera"], "update": {"state": "failed", "secondsAgo": 120},
              "token": DEVICE_TOKEN, "address": DEVICE_ADDRESS, "mac": DEVICE_MAC,
              "job": {"type": "wifi", "args": {"ssid": WIFI_NAME, "password": WIFI_PASSWORD}}, "photo": SIGN_PHOTO}
    found = dict(
        category=category, note=note, at=AT, time_zone="Europe/Paris",
        room={"name": "Lab", "location": "2nd floor", "asset_tag": "A-1234", "address": "http://192.168.1.20:8080/",
              "pin": PIN, "key": KEY},
        croom_version="2.0.0-dev",
        tv_software={"available": True, "version": "abc1234", "installed": "2026-12-01T09:00:00+01:00", "previous": "def5678",
                     "update": {"state": "done", "at": "2026-12-01T09:00:00+01:00", "commit": "abc1234", "lines": [LOG_LINE],
                                "why": LOG_LINE}},
        computer="Raspberry Pi", operating_system="Debian GNU/Linux 13 (trixie)",
        meeting=meeting,
        calendar={"kind": "google", "connected": False, "offline_since": "2026-12-08T09:30:00+01:00"},
        tv={"configured": True, "paired": True, "reachable": True, "on": False, "refused": False, "host": TV_HOST, "mac": TV_MAC},
        audio={"available": True, "device": "MeetUp Speakerphone", "level": 40},
        mic={"available": True, "device": "MeetUp Microphone", "level": 100},
        camera={"available": True, "device": "/dev/video0", "picture": PICTURE, "preview": True},
        laptop={"enabled": True, "holder": "room", "switching": False, "problem": None},
        dashboard={"state": "connected", "connected": True, "device_id": "dev-1", "url": "http://dash.example.lan:3001"},
        https_on=True,
        building={"enabled": True, "connected": False, "next_title": BOOKING_TITLE},
        notes_offered=True,
        devices={"devices": [device], "refused": 1, "more": 0},
        problems=[("meeting", meeting["error"], None),
                  ("calendar", f"Could not read the calendar: the booking {BOOKING_TITLE} by {ORGANIZER} failed\nsee {JITSI_LINK}",
                   "2026-12-08T09:30:00+01:00"),
                  ("dashboard", "The dashboard refused this room's key: enrol it again", None),
                  ("key", "There is no file at /etc/croom/zoom-credentials.json: upload the key again", None)],
        titles=[MEETING_TITLE, BOOKING_TITLE, ORGANIZER],
        warnings=3, errors=1,
    )
    found.update(changes)
    return Facts(**found)
