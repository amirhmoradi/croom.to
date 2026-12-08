#!/bin/sh
# A throwaway Nextcloud and a webhook receiver for the notes sent to the organization's own tools
# (docs/superpowers/specs/2026-12-08-notes-to-your-tools-design.md, section 6): the community nextcloud:apache image with SQLite on
# http://127.0.0.1:18205, and Standard Webhooks' reference library in a python:3.12-slim container on http://127.0.0.1:18206. Both on
# the loopback address only. real_send.py then runs the room's own sending code against them, through a TLS proxy of its own.
#
#   up.sh up          start both, make the room's account (user "room"), its app password, its folder "Notes", and a file drop
#                     (a public link to the folder "Drop", upload only, with a password); writes $D/setup.json
#   up.sh s2s on|off  Nextcloud's outgoing server-to-server sharing (the manual's exception to X-Requested-With on a file drop)
#   up.sh quota <q>   the room's account quota ("1 KB" to make a 507, "none" to undo)
#   up.sh down        remove both containers
#
# Nothing is installed on this machine and no port is opened to the network. It needs Docker.
set -eu
D="${CROOM_NC_DIR:-${TMPDIR:-/tmp}/croom-notes-destinations}"
NC=croom-nc-experiment
HOOK=croom-hook-experiment
H=http://127.0.0.1:18205
ADMIN_PASS="admin-$(date +%s)-x"
ROOM_PASS="room-$(date +%s)-account-pass"
DROP_PASS="Drop-pass-example-x9-$(date +%s)"
HERE=$(cd "$(dirname "$0")" && pwd)
occ() { docker exec -u www-data "$NC" php occ "$@"; }

case "${1:-}" in
up)
  mkdir -p "$D"
  docker run -d --name "$NC" -p 127.0.0.1:18205:80 -e SQLITE_DATABASE=nextcloud -e NEXTCLOUD_ADMIN_USER=admin \
    -e NEXTCLOUD_ADMIN_PASSWORD="$ADMIN_PASS" -e NEXTCLOUD_TRUSTED_DOMAINS="localhost 127.0.0.1 cloud.example.org" nextcloud:apache >/dev/null
  docker run -d --name "$HOOK" -p 127.0.0.1:18206:8080 -v "$HERE":/x:ro python:3.12-slim \
    sh -c "pip install -q standardwebhooks==1.4.2 && python -I /x/receiver.py" >/dev/null
  echo "Waiting for Nextcloud to install itself (about a minute)..."
  i=0
  until curl -s "$H/status.php" | grep -q '"installed":true'; do i=$((i + 1)); [ $i -lt 120 ] || { echo "not installed"; exit 1; }; sleep 3; done
  occ status --output=json | sed 's/^/  /'
  docker exec -u www-data -e OC_PASS="$ROOM_PASS" "$NC" php occ user:add --password-from-env room >/dev/null
  APP=$(docker exec -u www-data -e NC_PASS="$ROOM_PASS" "$NC" php occ user:auth-tokens:add --password-from-env --name=croom-room room | sed -n '/app password:/{n;p}' | tr -d ' \r')
  curl -s -o /dev/null -u "room:$ROOM_PASS" -X MKCOL "$H/remote.php/dav/files/room/Notes"
  curl -s -o /dev/null -u "room:$ROOM_PASS" -X MKCOL "$H/remote.php/dav/files/room/Drop"
  TOKEN=$(curl -s -u "room:$ROOM_PASS" -H 'OCS-APIRequest: true' -X POST "$H/ocs/v2.php/apps/files_sharing/api/v1/shares" \
    --data-urlencode "path=/Drop" -d shareType=3 -d permissions=4 --data-urlencode "password=$DROP_PASS" \
    | grep -o '<token>[^<]*</token>' | sed 's/<[^>]*>//g')
  [ -n "$APP" ] && [ -n "$TOKEN" ] || { echo "the account or the file drop could not be made"; exit 1; }
  printf '{"app_password": "%s", "account_password": "%s", "token": "%s", "drop_password": "%s"}\n' "$APP" "$ROOM_PASS" "$TOKEN" \
    "$DROP_PASS" > "$D/setup.json"
  echo "Ready: $D/setup.json"
  ;;
s2s)
  occ config:app:set files_sharing outgoing_server2server_share_enabled --value="$( [ "${2:-}" = on ] && echo yes || echo no )"
  ;;
quota)
  occ user:setting room files quota "${2:-none}"
  ;;
down)
  docker rm -f -v "$NC" "$HOOK" >/dev/null 2>&1 || true
  ;;
*)
  sed -n '2,13p' "$0"
  ;;
esac
