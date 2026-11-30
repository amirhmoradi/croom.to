#!/bin/sh
# A throwaway self-hosted Jitsi Meet for one real join (docs/superpowers/specs/2026-11-29-jitsi-meet-design.md, section 8): Jitsi's
# own docker compose, the release named below, on the loopback address only (https://localhost:18443, a self-signed certificate),
# with its files in a folder of the temporary directory (CROOM_JITSI_DIR names another).
#
#   up.sh up [guest|jwt]   start it: open to guests, or asking for a token (the application "croom" and the secret below)
#   up.sh ps | logs [service] [lines]
#   up.sh down [images]    remove the containers, their network and their config; with `images`, the images too
#
# Nothing is installed on this machine and no port is opened to the network. It needs Docker with the compose plugin.
set -eu
D="${CROOM_JITSI_DIR:-${TMPDIR:-/tmp}/croom-jitsi-experiment}"
RELEASE=stable-11509-1
PROJECT=croomjitsi
HTTPS_PORT=18443
mode="${2:-guest}"

case "${1:-}" in
up)
  mkdir -p "$D"
  cd "$D"
  base="https://raw.githubusercontent.com/jitsi/docker-jitsi-meet/$RELEASE"
  [ -f docker-compose.yml ] || curl -sS -m 60 -o docker-compose.yml "$base/docker-compose.yml"
  [ -f env.example ] || curl -sS -m 60 -o env.example "$base/env.example"
  # Every published port on the loopback address only
  sed -e "s#- '\${HTTP_PORT}:#- '127.0.0.1:\${HTTP_PORT}:#" -e "s#- '\${HTTPS_PORT}:#- '127.0.0.1:\${HTTPS_PORT}:#" \
      -e "s#- '\${JVB_PORT:-10000}:#- '127.0.0.1:\${JVB_PORT:-10000}:#" docker-compose.yml > compose.local.yml
  pw() { head -c 16 /dev/urandom | od -An -tx1 | tr -d ' \n'; }
  {
    echo "CONFIG=$D/cfg"
    echo "HTTP_PORT=18000"
    echo "HTTPS_PORT=$HTTPS_PORT"
    echo "TZ=UTC"
    echo "PUBLIC_URL=https://localhost:$HTTPS_PORT"
    echo "JVB_ADVERTISE_IPS=127.0.0.1"
    echo "JVB_PORT=10010"
    echo "JICOFO_REST_PORT=18888"
    echo "JVB_COLIBRI_PORT=18080"
    echo "JICOFO_AUTH_PASSWORD=$(pw)"
    echo "JVB_AUTH_PASSWORD=$(pw)"
    echo "JIGASI_XMPP_PASSWORD=$(pw)"
    echo "JIGASI_TRANSCRIBER_PASSWORD=$(pw)"
    echo "JIBRI_RECORDER_PASSWORD=$(pw)"
    echo "JIBRI_XMPP_PASSWORD=$(pw)"
    echo "ENABLE_LOBBY=1"
    echo "RESTART_POLICY=no"
    if [ "$mode" = jwt ]; then
      echo "ENABLE_AUTH=1"
      echo "AUTH_TYPE=jwt"
      echo "JWT_APP_ID=croom"
      echo "JWT_APP_SECRET=croom-experiment-secret-not-a-real-one"
      echo "ENABLE_GUESTS=${GUESTS:-0}"
    fi
  } > .env
  docker compose -p "$PROJECT" -f compose.local.yml --env-file .env down -v --remove-orphans >/dev/null 2>&1 || true
  docker run --rm -v "$D":/d alpine:3 sh -c 'rm -rf /d/cfg' 2>/dev/null || true
  # The folders the containers mount, made here so that they are this user's (uid 1000, the containers' own), not root's
  for sub in web web/custom-ca jicofo jicofo/custom-ca jvb jvb/custom-ca prosody/config prosody/custom-ca prosody/prosody-plugins-custom \
             storage/prosody storage/transcripts storage/web tmp/web-load-test; do
    mkdir -p "$D/cfg/$sub"
  done
  chmod -R a+rwX "$D/cfg"
  docker compose -p "$PROJECT" -f compose.local.yml --env-file .env up -d 2>&1 | tail -8
  ;;
down)
  cd "$D" 2>/dev/null || exit 0
  docker compose -p "$PROJECT" -f compose.local.yml --env-file .env down -v --remove-orphans 2>&1 | tail -6 || true
  if [ "${2:-}" = images ]; then
    docker images --format '{{.Repository}}:{{.Tag}}' | grep -E '^(ghcr.io/)?jitsi/(web|prosody|jicofo|jvb):' | xargs -r docker image rm 2>&1 | tail -4 || true
  fi
  # The containers wrote their config as root: a container removes it
  docker run --rm -v "$D":/d alpine:3 sh -c 'rm -rf /d/cfg' 2>/dev/null || true
  ;;
ps)
  cd "$D" && docker compose -p "$PROJECT" -f compose.local.yml --env-file .env ps --format '{{.Service}} {{.State}} {{.Status}}'
  ;;
logs)
  cd "$D" && docker compose -p "$PROJECT" -f compose.local.yml --env-file .env logs --tail "${3:-30}" "${2:-web}" 2>&1 | tail -"${3:-30}"
  ;;
*)
  echo "usage: up.sh up [guest|jwt] | down [images] | ps | logs [service] [lines]"; exit 2 ;;
esac
