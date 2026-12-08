#!/bin/sh
# A throwaway BigBlueButton 4.0 with Greenlight 3 in containers, for the room's BigBlueButton provider
# (docs/superpowers/specs/2026-12-07-bigbluebutton-design.md, section 8). Not part of the test suite, and nothing a room runs.
#
# It uses the BigBlueButton community's Docker setup (github.com/bigbluebutton/docker) at the commit named below, with its
# prebuilt images, and changes four things with compose.override.yml: no Let's Encrypt proxy, no TURN server and no office
# documents server; an nginx front of our own with a certificate authority made for this run, on the containers' own network
# only (https://bbb-t016.test at 10.7.7.60, which Chromium is told with --host-resolver-rules; no port is opened on this
# machine for it); LiveKit, which runs on the host's network as the setup has it, moved to ports 18780 and 18800-18899 (UDP).
# Its files live in a folder of the temporary directory (CROOM_BBB_DIR names another).
#
#   up.sh up               start it; the shared secret, the database's and Greenlight's are random, kept in that folder's
#                          bbb-docker/.env (real_join.py reads the shared secret from it and never prints it)
#   up.sh ps | logs [service] [lines]
#   up.sh down [images]    remove the containers, their network and the folder; with `images`, the images too
#
# Nothing is installed on this machine. It needs Docker, git and openssl, and about 9 GB of disk for the images.
set -eu
HERE="$(cd "$(dirname "$0")" && pwd)"
D="${CROOM_BBB_DIR:-${TMPDIR:-/tmp}/croom-bbb-experiment}"
P=bbb-t016
REPO=https://github.com/bigbluebutton/docker.git
COMMIT=f28a1747f063ecbd0aa535ffb8eec10a08907424      # 2026-12, BigBlueButton v4.0.2, Greenlight v3.9.0.1
NAME=bbb-t016.test

rand() { head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n'; }
compose() { (cd "$D/bbb-docker" && BBB_EXP="$HERE" BBB_RUN="$D" docker compose -p $P -f docker-compose.yml -f "$HERE/compose.override.yml" "$@"); }

case "${1:-}" in
up)
  mkdir -p "$D/certs"
  [ -d "$D/bbb-docker" ] || { git clone -q "$REPO" "$D/bbb-docker" && git -C "$D/bbb-docker" checkout -q "$COMMIT"; }
  cd "$D"
  if [ ! -f certs/site.crt ]; then
    # A certificate authority for this run only, and one certificate for the server's name
    openssl req -x509 -newkey rsa:2048 -nodes -keyout certs/ca.key -out certs/ca.crt -days 3 -subj "/CN=Croom BigBlueButton experiment" 2>/dev/null
    printf 'subjectAltName=DNS:%s\nbasicConstraints=CA:FALSE\n' "$NAME" > certs/ext.cnf
    openssl req -newkey rsa:2048 -nodes -keyout certs/site.key -out certs/site.csr -subj "/CN=$NAME" 2>/dev/null
    openssl x509 -req -in certs/site.csr -CA certs/ca.crt -CAkey certs/ca.key -CAcreateserial -out certs/site.crt -days 3 \
      -extfile certs/ext.cnf 2>/dev/null
    chmod 644 certs/site.key
  fi
  cd "$D/bbb-docker"
  if [ ! -f .env ]; then
    umask 077
    sed -e "s/^ENABLE_HTTPS_PROXY=.*/ENABLE_HTTPS_PROXY=false/" -e "s/^ENABLE_COLLABORA=.*/ENABLE_COLLABORA=false/" \
        -e "s/^ENABLE_COTURN=.*/ENABLE_COTURN=false/" -e "s/^ENABLE_GREENLIGHT=.*/ENABLE_GREENLIGHT=true/" \
        -e "s/^DOMAIN=.*/DOMAIN=$NAME/" -e "s/^EXTERNAL_IPv4=.*/EXTERNAL_IPv4=10.7.7.1/" \
        -e "s/^SHARED_SECRET=.*/SHARED_SECRET=$(rand)/" -e "s/^RAILS_SECRET=.*/RAILS_SECRET=$(rand)$(rand)/" \
        -e "s/^POSTGRESQL_SECRET=.*/POSTGRESQL_SECRET=$(rand)/" -e "s/^LIVEKIT_SECRET=.*/LIVEKIT_SECRET=$(rand)/" \
        -e "s/^TURN_SECRET=.*/TURN_SECRET=$(rand)/" -e "s/^PAGE_TOKEN_SECRET=.*/PAGE_TOKEN_SECRET=$(rand)/" sample.env > .env
    umask 022
    # bbb-web fetches the default presentation from its own nginx, not through the front (whose authority Java does not know);
    # meetings may be recorded (so a server that asks each person to agree can be tried), with no recording processed
    printf 'beans.presentationService.defaultUploadedPresentation=http://10.7.7.34:48087/default.pdf\ndisableRecordingDefault=false\n' \
      > conf/bbb-web.properties
  fi
  ./scripts/generate-compose
  compose up -d --no-build --quiet-pull
  printf 'Waiting for BigBlueButton'
  i=0
  until curl -fs --cacert "$D/certs/ca.crt" --resolve "$NAME:443:10.7.7.60" "https://$NAME/bigbluebutton/api" 2>/dev/null | grep -q SUCCESS; do
    i=$((i + 1)); [ $i -lt 120 ] || { echo " - not up after four minutes"; exit 1; }
    printf '.'; sleep 2
  done
  echo
  echo "Up: https://$NAME (10.7.7.60 on the containers' network)"
  ;;
ps)
  compose ps
  ;;
logs)
  compose logs --no-color --tail "${3:-80}" ${2:-}
  ;;
down)
  [ -d "$D/bbb-docker" ] && compose down -v --remove-orphans >/dev/null 2>&1 || true
  if [ "${2:-}" = images ] && [ -f "$D/bbb-docker/docker-compose.yml" ]; then
    # BigBlueButton's own images only: nginx:alpine and postgres:16-alpine are common, and other work may use them
    images="$(compose config --images 2>/dev/null | grep -E '^(alangecker|bigbluebutton)/|^redis:8' || true)"
    [ -z "$images" ] || docker image rm $images jwilder/dockerize >/dev/null 2>&1 || true
  fi
  # The containers wrote their data as their own users: removed from a container, as root inside it
  [ -d "$D" ] && docker run --rm -v "$D":/d --entrypoint sh nginx:alpine -c 'rm -rf /d/* /d/.[!.]*' >/dev/null 2>&1 || true
  rm -rf "$D"
  ;;
*)
  echo "usage: up.sh up | ps | logs [service] [lines] | down [images]" >&2
  exit 2
  ;;
esac
