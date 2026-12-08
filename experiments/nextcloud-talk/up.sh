#!/bin/sh
# A throwaway Nextcloud with Talk for one real join (docs/superpowers/specs/2026-12-08-nextcloud-talk-design.md, section 8): Nextcloud's
# own image with Talk from Nextcloud's app store, SQLite, no high-performance backend, behind nginx with a self-signed certificate on
# the loopback address only (https://localhost:18444), with its files in a folder of the temporary directory (CROOM_TALK_DIR names
# another).
#
#   up.sh up [image]     start it (image: nextcloud:apache by default, which was Nextcloud 35.0.3 on 2026-12-08)
#   up.sh ps | logs
#   up.sh down           remove the containers, their network and the folder
#
# Nothing is installed on this machine and no port is opened to the network. It needs Docker.
set -eu
D="${CROOM_TALK_DIR:-${TMPDIR:-/tmp}/croom-talk-experiment}"
NET=croomtalk
PORT=18444
IMAGE="${2:-nextcloud:apache}"

case "${1:-}" in
up)
  mkdir -p "$D"
  cd "$D"
  [ -f admin-password ] || head -c 18 /dev/urandom | od -An -tx1 | tr -d ' \n' > admin-password
  [ -f cert.pem ] || openssl req -x509 -newkey rsa:2048 -nodes -keyout key.pem -out cert.pem -days 2 -subj /CN=localhost \
    -addext subjectAltName=DNS:localhost 2>/dev/null
  cat > nginx.conf <<EOF
server {
  listen 443 ssl;
  server_name localhost;
  ssl_certificate /etc/nginx/tls/cert.pem;
  ssl_certificate_key /etc/nginx/tls/key.pem;
  client_max_body_size 64m;
  location / {
    proxy_pass http://croomtalk-nc:80;
    proxy_set_header Host localhost:$PORT;
    proxy_set_header X-Forwarded-Proto https;
    proxy_set_header X-Forwarded-For \$remote_addr;
    proxy_read_timeout 120s;
  }
}
EOF
  docker network inspect "$NET" >/dev/null 2>&1 || docker network create "$NET" >/dev/null
  docker run -d --name croomtalk-nc --network "$NET" \
    -e SQLITE_DATABASE=nextcloud -e NEXTCLOUD_ADMIN_USER=admin -e NEXTCLOUD_ADMIN_PASSWORD="$(cat admin-password)" \
    -e NEXTCLOUD_TRUSTED_DOMAINS="localhost:$PORT localhost" -e OVERWRITEPROTOCOL=https -e OVERWRITEHOST="localhost:$PORT" \
    -e TRUSTED_PROXIES="172.16.0.0/12 192.168.0.0/16 10.0.0.0/8" "$IMAGE" >/dev/null
  docker run -d --name croomtalk-tls --network "$NET" -p "127.0.0.1:$PORT:443" -v "$D/nginx.conf:/etc/nginx/conf.d/default.conf:ro" \
    -v "$D:/etc/nginx/tls:ro" nginx:alpine >/dev/null
  echo "Waiting for Nextcloud to install itself..."
  i=0
  until docker exec -u www-data croomtalk-nc php occ status 2>/dev/null | grep -q "installed: true"; do
    i=$((i + 1)); [ "$i" -lt 120 ] || { echo "Nextcloud did not install within 10 minutes" >&2; exit 1; }
    sleep 5
  done
  docker exec -u www-data croomtalk-nc php occ app:install spreed >/dev/null 2>&1 || docker exec -u www-data croomtalk-nc php occ app:enable spreed
  docker exec -u www-data croomtalk-nc php occ app:list --shipped=false | grep -A0 spreed || true
  echo "https://localhost:$PORT  user admin, password in $D/admin-password"
  ;;
ps) docker ps --filter name=croomtalk ;;
logs) docker logs --tail 50 croomtalk-nc ;;
down)
  docker rm -f croomtalk-nc croomtalk-tls >/dev/null 2>&1 || true
  docker network rm "$NET" >/dev/null 2>&1 || true
  rm -rf "$D"
  ;;
*) echo "usage: up.sh up [image] | ps | logs | down" >&2; exit 2 ;;
esac
