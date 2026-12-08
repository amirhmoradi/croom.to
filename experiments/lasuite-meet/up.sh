#!/bin/sh
# A throwaway La Suite Meet for real joins (docs/superpowers/specs/2026-12-08-la-suite-meet-design.md, section 8): La Suite Meet
# 1.39.0's published backend and frontend, LiveKit, PostgreSQL, Redis and Keycloak as the identity provider, with docker compose
# (compose.yml), behind nginx (front.conf) with a certificate authority made for the run. Every port is on the loopback address only:
# https://meet.test:17443 (La Suite Meet), livekit.test:17444 (LiveKit's signalling; media on 127.0.0.1:17881/tcp and 17882/udp),
# elsewhere.test:17445 (a page on no list), auth.test:17446 (Keycloak). The names are not in any DNS: real_join.py tells its Chromium
# they are the loopback address (--host-resolver-rules). The run's files live in a folder of the temporary directory (CROOM_LSM_DIR
# names another); the compose project is croomlsm (CROOM_LSM_PROJECT names another).
#
#   up.sh up               start it; the backend's keys, LiveKit's key and the identity provider's client secret are random, and so
#                          is the password of its one account (`host`, a person who runs meetings), kept in the folder's host.json,
#                          which real_join.py reads and never prints
#   up.sh strict on | off  on: a code nobody has opened is refused to a person who is not signed in (ALLOW_UNREGISTERED_ROOMS
#                          false, as La Suite Meet's production settings ship), and a person alone in a call is shown the idle
#                          warning after 10 seconds (FRONTEND_IDLE_DISCONNECT_WARNING_DELAY); off: as `up` leaves it. The backend
#                          starts again
#   up.sh manage <code>    run Python in the backend's Django shell (what real_join.py does to set up its meetings)
#   up.sh stop | start <service>   stop a service, or start it again (real_join.py stops LiveKit for a lost connection)
#   up.sh ps | logs [service] [lines]
#   up.sh down [images]    remove the containers, their volumes and network, and the folder; with `images`, the images too
#
# Nothing is installed on this machine and no port is opened to the network. It needs Docker with compose, and openssl.
set -eu
HERE="$(cd "$(dirname "$0")" && pwd)"
CROOM_LSM_DIR="${CROOM_LSM_DIR:-${TMPDIR:-/tmp}/croom-lasuite-meet-experiment}"
export CROOM_LSM_DIR
P="${CROOM_LSM_PROJECT:-croomlsm}"
compose() { docker compose -p "$P" -f "$HERE/compose.yml" "$@"; }

pw() { head -c 18 /dev/urandom | od -An -tx1 | tr -d ' \n'; }

case "${1:-}" in
up)
  mkdir -p "$CROOM_LSM_DIR/certs"
  cd "$CROOM_LSM_DIR"
  umask 077
  if [ ! -f certs/ca.crt ]; then
    # A certificate authority for this run only, and one certificate for the four names
    # (with the key usages Python 3.13's strict checks ask of both, for the backend's own calls)
    openssl req -x509 -newkey rsa:2048 -nodes -keyout certs/ca.key -out certs/ca.crt -days 2 -subj "/CN=Croom La Suite Meet experiment" \
      -addext "basicConstraints=critical,CA:TRUE" -addext "keyUsage=critical,keyCertSign,cRLSign" 2>/dev/null
    printf '%s\n' "subjectAltName=DNS:meet.test,DNS:livekit.test,DNS:elsewhere.test,DNS:auth.test" "basicConstraints=CA:FALSE" \
      "keyUsage=critical,digitalSignature,keyEncipherment" "extendedKeyUsage=serverAuth" "authorityKeyIdentifier=keyid,issuer" \
      "subjectKeyIdentifier=hash" > certs/ext.cnf
    openssl req -newkey rsa:2048 -nodes -keyout certs/site.key -out certs/site.csr -subj "/CN=meet.test" 2>/dev/null
    openssl x509 -req -in certs/site.csr -CA certs/ca.crt -CAkey certs/ca.key -CAcreateserial -out certs/site.crt -days 2 \
      -extfile certs/ext.cnf 2>/dev/null
    chmod 644 certs/ca.crt certs/site.crt certs/site.key
    chmod 755 certs
  fi
  if [ ! -f backend.env ]; then
    db="$(pw)"; lk_key="croom$(pw | cut -c1-8)"; lk="$(pw)$(pw)"; client="$(pw)"; host="$(pw)"; django="$(pw)$(pw)"
    printf 'POSTGRES_DB=meet\nPOSTGRES_USER=meet\nPOSTGRES_PASSWORD=%s\n' "$db" > postgres.env
    printf 'KC_BOOTSTRAP_ADMIN_USERNAME=admin\nKC_BOOTSTRAP_ADMIN_PASSWORD=%s\n' "$(pw)" > keycloak.env
    sed -e "s/@CLIENT@/$client/" -e "s/@HOST@/$host/" "$HERE/realm.json" > realm.json
    printf '{"username": "host", "password": "%s"}\n' "$host" > host.json
    cat > livekit.yaml <<EOF
port: 7880
redis: {address: "redis:6379"}
keys:
  $lk_key: $lk
rtc: {udp_port: 17882, tcp_port: 17881, use_external_ip: false, node_ip: 127.0.0.1}
webhook:
  api_key: $lk_key
  urls: ["http://backend:8000/api/v1.0/rooms/webhooks-livekit/"]
EOF
    K=https://auth.test:17446/realms/meet/protocol/openid-connect
    cat > backend.env <<EOF
DJANGO_CONFIGURATION=Production
DJANGO_SETTINGS_MODULE=meet.settings
PYTHONPATH=/app
DJANGO_SECRET_KEY=$django
DJANGO_ALLOWED_HOSTS=meet.test:17443,meet.test,backend
NUM_PROXIES=1
MEET_BASE_URL=https://meet.test:17443
DB_HOST=postgresql
DB_NAME=meet
DB_USER=meet
DB_PASSWORD=$db
DB_PORT=5432
REDIS_URL=redis://redis:6379/1
DJANGO_CELERY_BROKER_URL=redis://redis:6379/0
LIVEKIT_API_URL=https://livekit.test:17444
LIVEKIT_API_KEY=$lk_key
LIVEKIT_API_SECRET=$lk
ALLOW_UNREGISTERED_ROOMS=True
OIDC_OP_JWKS_ENDPOINT=$K/certs
OIDC_OP_AUTHORIZATION_ENDPOINT=$K/auth
OIDC_OP_TOKEN_ENDPOINT=$K/token
OIDC_OP_USER_ENDPOINT=$K/userinfo
OIDC_OP_LOGOUT_ENDPOINT=$K/logout
OIDC_RP_CLIENT_ID=meet
OIDC_RP_CLIENT_SECRET=$client
OIDC_RP_SIGN_ALGO=RS256
OIDC_RP_SCOPES=openid email
LOGIN_REDIRECT_URL=https://meet.test:17443
LOGIN_REDIRECT_URL_FAILURE=https://meet.test:17443
LOGOUT_REDIRECT_URL=https://meet.test:17443
OIDC_REDIRECT_ALLOWED_HOSTS=["https://meet.test:17443"]
# The run's certificate authority, for the backend's calls to LiveKit and to the identity provider
SSL_CERT_FILE=/ca.crt
REQUESTS_CA_BUNDLE=/ca.crt
EOF
  fi
  cp "$HERE/front.conf" front.conf
  # Read inside the containers, by their own users; host.json stays this user's alone
  chmod 644 front.conf realm.json livekit.yaml
  compose up -d --quiet-pull >/dev/null 2>&1 || compose up -d
  printf 'Waiting for the backend'
  i=0
  until compose exec -T backend python manage.py migrate --noinput >/dev/null 2>&1; do
    i=$((i + 1)); [ $i -lt 90 ] || { echo " - migrations did not run within 3 minutes"; exit 1; }
    printf '.'; sleep 2
  done
  until curl -fsk --resolve meet.test:17443:127.0.0.1 https://meet.test:17443/api/v1.0/config/ >/dev/null 2>&1; do
    i=$((i + 1)); [ $i -lt 150 ] || { echo " - no answer from the backend"; exit 1; }
    printf '.'; sleep 2
  done
  until curl -fsk --resolve auth.test:17446:127.0.0.1 https://auth.test:17446/realms/meet/.well-known/openid-configuration >/dev/null 2>&1; do
    i=$((i + 1)); [ $i -lt 210 ] || { echo " - no answer from the identity provider"; exit 1; }
    printf '.'; sleep 2
  done
  echo
  echo "Up: https://meet.test:17443 (the host's account in $CROOM_LSM_DIR/host.json)"
  ;;
strict)
  e="$CROOM_LSM_DIR/backend.env"
  sed -i -e '/^ALLOW_UNREGISTERED_ROOMS=/d' -e '/^FRONTEND_IDLE_DISCONNECT_WARNING_DELAY=/d' "$e"
  if [ "${2:-}" = on ]; then
    printf 'ALLOW_UNREGISTERED_ROOMS=False\nFRONTEND_IDLE_DISCONNECT_WARNING_DELAY=10000\n' >> "$e"
  else
    echo 'ALLOW_UNREGISTERED_ROOMS=True' >> "$e"
  fi
  compose up -d backend >/dev/null 2>&1
  i=0
  until curl -fsk --resolve meet.test:17443:127.0.0.1 https://meet.test:17443/api/v1.0/config/ >/dev/null 2>&1; do
    i=$((i + 1)); [ $i -lt 90 ] || { echo "no answer from the backend"; exit 1; }
    sleep 2
  done
  echo "Strict ${2:-off}"
  ;;
manage)
  compose exec -T backend python manage.py shell -c "$2"
  ;;
down)
  compose down -v --remove-orphans >/dev/null 2>&1 || true
  if [ "${2:-}" = images ]; then
    docker image rm lasuite/meet-backend:v1.39.0 lasuite/meet-frontend:v1.39.0 quay.io/keycloak/keycloak:26.4 \
      livekit/livekit-server:v1.13.11 postgres:16 redis:7 nginx:alpine >/dev/null 2>&1 || true
  fi
  rm -rf "$CROOM_LSM_DIR"
  ;;
stop | start)
  compose "$1" "$2" >/dev/null 2>&1
  ;;
ps)
  compose ps -a --format '{{.Service}} {{.Status}}'
  ;;
logs)
  compose logs --no-log-prefix --tail "${3:-30}" "${2:-backend}" 2>&1 | tail -"${3:-30}"
  ;;
*)
  echo "usage: up.sh up | strict on|off | manage <python> | down [images] | ps | logs [service] [lines]"; exit 2 ;;
esac
