#!/bin/sh
# Throwaway GLPIs (12.0.3 and 11.0.14, each with MariaDB) and a throwaway Zammad 7.3.1 (PostgreSQL, Elasticsearch, Redis, memcached)
# for Report a problem's by-hand run (docs/superpowers/specs/2026-12-08-report-a-problem-design.md, section 7). On the loopback address
# only: GLPI 12 http://127.0.0.1:19181, GLPI 11 http://127.0.0.1:19182, Zammad http://127.0.0.1:19183. real_send.py then makes the
# rooms' accounts and their keys through each helpdesk's API, sends a report through the room's own code and reads the tickets back.
#
#   up.sh up     start both (images pulled once: about 8.1 GB; GLPI installs itself in a few minutes, Zammad too), then:
#                GLPI: the API, login with credentials and login with an external token switched on (Setup, General, API, by
#                GLPI's own console), the administrator "glpi" given a password made here, and the API client "full access from
#                localhost" widened to the Docker gateway this machine's requests come from (real_send.py narrows it back);
#                Zammad: the first administrator (admin@example.org) with a password made here, as the setup wizard would.
#                The passwords are written to $D/setup.json (mode 600), never printed.
#   up.sh down   remove the containers and their volumes (the images stay: docker image rm them to free the space)
#
# Nothing is installed on this machine and no port is opened to the network. It needs Docker with compose.
set -eu
D="${CROOM_HELPDESKS_DIR:-${TMPDIR:-/tmp}/croom-helpdesks}"
HERE=$(cd "$(dirname "$0")" && pwd)
ENV="$D/compose.env"
made() { head -c 18 /dev/urandom | od -An -tx1 | tr -d ' \n'; }
glpi() { docker compose -p glpi-t018 -f "$HERE/glpi.yml" --env-file "$ENV" "$@"; }
zammad() { docker compose -p zammad-t018 -f "$HERE/zammad.yml" --env-file "$ENV" "$@"; }

wait_for() {  # wait_for <what> <seconds> <command...>
  what=$1; limit=$2; shift 2; i=0
  until "$@" >/dev/null 2>&1; do i=$((i + 5)); [ $i -lt "$limit" ] || { echo "$what: not ready after $limit s"; exit 1; }; sleep 5; done
}

case "${1:-}" in
up)
  mkdir -p "$D"; chmod 700 "$D"
  umask 077
  if [ ! -f "$ENV" ]; then
    printf 'GLPI_DB_PASSWORD=%s\nZAMMAD_DB_PASSWORD=%s\n' "db-$(made)" "db-$(made)" > "$ENV"
  fi
  glpi up -d
  zammad up -d
  GLPI_ADMIN="Glpi-$(made)"
  ZAMMAD_ADMIN="Zammad-$(made)"
  for v in 12 11; do
    echo "Waiting for GLPI $v to install itself..."
    wait_for "GLPI $v" 900 sh -c "docker logs glpi-t018-glpi$v-1 2>&1 | grep -q 'installation completed'"
    glpi exec -T "glpi$v" sh -c 'cd /var/www/glpi && for k in enable_api enable_api_login_credentials enable_api_login_external_token; do
      php bin/console config:set "$k" 1 --no-interaction >/dev/null; done; php bin/console --version --no-ansi | head -1'
    HASH=$(glpi exec -T -e P="$GLPI_ADMIN" "glpi$v" php -r 'echo password_hash(getenv("P"), PASSWORD_DEFAULT);')
    GATEWAY=$(docker network inspect glpi-t018_default -f '{{(index .IPAM.Config 0).Gateway}}')
    glpi exec -T -e H="$HASH" -e G="$GATEWAY" "db$v" sh -c 'mariadb -uglpi -p"$MARIADB_PASSWORD" glpi -e "
      UPDATE glpi_users SET password = \"$H\", password_last_update = NOW() WHERE name = \"glpi\";
      UPDATE glpi_apiclients SET ipv4_range_end = INET_ATON(\"$G\") WHERE id = 1;"'
  done
  echo "Waiting for Zammad to set itself up and answer..."
  wait_for "Zammad's setup" 1200 sh -c "docker inspect -f '{{.State.Status}} {{.State.ExitCode}}' zammad-t018-zammad-init-1 | grep -qx 'exited 0'"
  wait_for "Zammad" 900 sh -c "curl -sf http://127.0.0.1:19183/api/v1/getting_started"
  docker cp "$HERE/zammad_admin.rb" zammad-t018-zammad-railsserver-1:/tmp/zammad_admin.rb
  zammad exec -T -e ZAMMAD_ADMIN_PASS="$ZAMMAD_ADMIN" zammad-railsserver bundle exec rails r /tmp/zammad_admin.rb 2>/dev/null | tail -1
  printf '{"glpi_admin": "%s", "zammad_admin": "%s", "gateway": "%s"}\n' "$GLPI_ADMIN" "$ZAMMAD_ADMIN" "$GATEWAY" > "$D/setup.json"
  echo "Ready: $D/setup.json"
  ;;
down)
  mkdir -p "$D"; [ -f "$ENV" ] || printf 'GLPI_DB_PASSWORD=x\nZAMMAD_DB_PASSWORD=x\n' > "$ENV"
  glpi down -v --remove-orphans
  zammad down -v --remove-orphans
  rm -rf "$D"
  ;;
*)
  sed -n '2,15p' "$0"
  ;;
esac
