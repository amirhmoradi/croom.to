#!/bin/sh
# A throwaway self-hosted Element Call stack for the room's Element Call provider (docs/superpowers/specs/2026-12-08-element-call-design.md,
# sections 8 and 11): Element Call, Synapse, lk-jwt-service and LiveKit at the releases named below, behind nginx with a certificate
# authority made for this run, every port on the loopback address only (https://call.localhost:18443, https://matrix.localhost:18443,
# https://rtc.localhost:18443; Chromium sends *.localhost to the loopback address by itself). Its files live in a folder of the
# temporary directory (CROOM_EC_DIR names another).
#
#   up.sh up               start it, with two accounts on the homeserver (the room's and a member's), their passwords random and
#                          kept in that folder's accounts.json, which real_checks.py reads and never prints
#   up.sh guest on | off   open Synapse's registration to anyone, with no email, captcha or token (what Element Call's guest join
#                          needs, spec section 12), or close it again as `up` leaves it; Synapse restarts
#   up.sh ps | logs [container] [lines]
#   up.sh down [images]    remove the containers, their network and the folder; with `images`, the images too
#
# The containers and their network are named croomec-* (CROOM_EC_NAME names another prefix, for a run beside another one: the ports
# stay the same, so only one runs at a time). Nothing is installed on this machine and no port is opened to the network. It needs
# Docker and openssl.
set -eu
HERE="$(cd "$(dirname "$0")" && pwd)"
D="${CROOM_EC_DIR:-${TMPDIR:-/tmp}/croom-element-call-experiment}"
P="${CROOM_EC_NAME:-croomec}"
NET="$P"
SYNAPSE=matrixdotorg/synapse:v1.166.0
ELEMENT_CALL=ghcr.io/element-hq/element-call:v0.30.1
LK_JWT=ghcr.io/element-hq/lk-jwt-service:0.10.0
LIVEKIT=livekit/livekit-server:v1.13.11
NGINX=nginx:alpine

pw() { head -c 18 /dev/urandom | od -An -tx1 | tr -d ' \n'; }

case "${1:-}" in
up)
  mkdir -p "$D/synapse" "$D/certs"
  cd "$D"
  # A certificate authority for this run only, and one certificate for the three names
  openssl req -x509 -newkey rsa:2048 -nodes -keyout certs/ca.key -out certs/ca.crt -days 2 -subj "/CN=Croom Element Call experiment" 2>/dev/null
  printf 'subjectAltName=DNS:call.localhost,DNS:matrix.localhost,DNS:rtc.localhost\nbasicConstraints=CA:FALSE\n' > certs/ext.cnf
  openssl req -newkey rsa:2048 -nodes -keyout certs/site.key -out certs/site.csr -subj "/CN=call.localhost" 2>/dev/null
  openssl x509 -req -in certs/site.csr -CA certs/ca.crt -CAkey certs/ca.key -CAcreateserial -out certs/site.crt -days 2 \
    -extfile certs/ext.cnf 2>/dev/null
  chmod 644 certs/site.key
  cp "$HERE/front.conf" "$HERE/config.json" .
  docker network create "$NET" >/dev/null 2>&1 || true
  [ -f synapse/homeserver.yaml ] || {
    docker run --rm -v "$D/synapse":/data -e SYNAPSE_SERVER_NAME=matrix.localhost -e SYNAPSE_REPORT_STATS=no -e UID="$(id -u)" \
      -e GID="$(id -g)" "$SYNAPSE" generate >/dev/null
    secret="$(pw)"
    sed "s/@SECRET@/$secret/" "$HERE/synapse-extra.yaml" >> synapse/homeserver.yaml
  }
  docker run -d --name $P-synapse --network "$NET" --network-alias synapse -e UID="$(id -u)" -e GID="$(id -g)" \
    -v "$D/synapse":/data "$SYNAPSE" >/dev/null
  docker run -d --name $P-ec --network "$NET" --network-alias ec -v "$D/config.json":/app/config.json:ro "$ELEMENT_CALL" >/dev/null
  docker run -d --name $P-livekit --network "$NET" --network-alias livekit -p 127.0.0.1:7881:7881 -p 127.0.0.1:7882:7882/udp \
    "$LIVEKIT" --dev --bind 0.0.0.0 --node-ip 127.0.0.1 >/dev/null
  # LiveKit's --dev key pair is public (devkey/secret); the authorization service names the one homeserver it serves
  docker run -d --name $P-lkjwt --network "$NET" --network-alias lkjwt -e LIVEKIT_URL=wss://rtc.localhost:18443/livekit/sfu \
    -e LIVEKIT_KEY=devkey -e LIVEKIT_SECRET=secret -e LIVEKIT_FULL_ACCESS_HOMESERVERS=matrix.localhost \
    -e LIVEKIT_INSECURE_SKIP_VERIFY_TLS=YES_I_KNOW_WHAT_I_AM_DOING "$LK_JWT" >/dev/null
  docker run -d --name $P-front --network "$NET" --network-alias matrix.localhost --network-alias call.localhost \
    --network-alias rtc.localhost -p 127.0.0.1:18443:18443 -v "$D/front.conf":/etc/nginx/conf.d/front.conf:ro \
    -v "$D/certs":/certs:ro "$NGINX" >/dev/null
  printf 'Waiting for Synapse'
  i=0
  until docker exec $P-synapse curl -fs http://localhost:8008/health >/dev/null 2>&1; do
    i=$((i + 1)); [ $i -lt 60 ] || { echo " - not up after a minute"; exit 1; }
    printf '.'; sleep 1
  done
  echo
  room="$(pw)"; member="$(pw)"
  docker exec $P-synapse register_new_matrix_user -c /data/homeserver.yaml -u room-1 -p "$room" --no-admin http://localhost:8008 >/dev/null
  docker exec $P-synapse register_new_matrix_user -c /data/homeserver.yaml -u member -p "$member" --admin http://localhost:8008 >/dev/null
  umask 077
  printf '{"room": {"user": "@room-1:matrix.localhost", "password": "%s"}, "member": {"user": "member", "password": "%s"}}\n' \
    "$room" "$member" > accounts.json
  echo "Up: https://call.localhost:18443 (accounts in $D/accounts.json)"
  ;;
down)
  docker rm -f $P-front $P-lkjwt $P-livekit $P-ec $P-synapse >/dev/null 2>&1 || true
  docker network rm "$NET" >/dev/null 2>&1 || true
  if [ "${2:-}" = images ]; then
    docker image rm "$SYNAPSE" "$ELEMENT_CALL" "$LK_JWT" "$LIVEKIT" "$NGINX" >/dev/null 2>&1 || true
  fi
  # Synapse wrote its files as this user (UID above); the folder goes with the run
  rm -rf "$D"
  ;;
guest)
  y="$D/synapse/homeserver.yaml"
  sed -i '/^enable_registration_without_verification:/d' "$y"
  if [ "${2:-}" = on ]; then
    sed -i 's/^enable_registration: false$/enable_registration: true/' "$y"
    echo 'enable_registration_without_verification: true' >> "$y"
  else
    sed -i 's/^enable_registration: true$/enable_registration: false/' "$y"
  fi
  docker restart $P-synapse >/dev/null
  i=0
  until docker exec $P-synapse curl -fs http://localhost:8008/health >/dev/null 2>&1; do
    i=$((i + 1)); [ $i -lt 60 ] || { echo "Synapse not up after a minute"; exit 1; }
    sleep 1
  done
  echo "Guest registration ${2:-off}"
  ;;
ps)
  docker ps -a --filter "name=$P-" --format '{{.Names}} {{.Status}}'
  ;;
logs)
  docker logs --tail "${3:-30}" "$P-${2:-synapse}" 2>&1 | tail -"${3:-30}"
  ;;
*)
  echo "usage: up.sh up | guest on|off | down [images] | ps | logs [container] [lines]"; exit 2 ;;
esac
