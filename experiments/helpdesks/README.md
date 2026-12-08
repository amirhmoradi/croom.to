# GLPI and Zammad in containers

Throwaway helpdesks for checking Report a problem against real servers
(`docs/superpowers/specs/2026-12-08-report-a-problem-design.md`, section 7). Not part of the test suite, and nothing a room runs.

- `up.sh` starts GLPI 12.0.3 and GLPI 11.0.14 from GLPI's own image (`glpi/glpi`), each with MariaDB 11.4 (`glpi.yml`, compose
  project `glpi-t018`), and Zammad 7.3.1 with PostgreSQL, Elasticsearch, Redis and memcached at the versions of
  `zammad-docker-compose` (`zammad.yml`, compose project `zammad-t018`). Every port is on the loopback address only: 19181 (GLPI
  12), 19182 (GLPI 11), 19183 (Zammad). It switches GLPI's API on with GLPI's own console, gives each administrator a password made
  for the run (`zammad_admin.rb` makes Zammad's first administrator, as the setup wizard would), and keeps the passwords in the
  run's folder, mode 600.
- `real_send.py` does, through each helpdesk's own API and as its administrator, what the reference asks an administrator to do
  (the rooms' account, its key, GLPI's API client and App-Token), with keys it makes and keeps in memory. Then the room's own code
  (`croom.report.send.Sender`) runs Settings' **Check** and sends a report of the tests' room of stand-ins
  (`tests/unit/report/room_facts.py`), and the ticket is read back as the administrator. It prints one line a check, PASS or FAIL,
  and never a key or a password.

```sh
sh experiments/helpdesks/up.sh up
PYTHONPATH=src:. python experiments/helpdesks/real_send.py
sh experiments/helpdesks/up.sh down
docker image rm glpi/glpi:12.0.3 glpi/glpi:11.0.14 mariadb:11.4 ghcr.io/zammad/zammad:7.3.1-0033 elasticsearch:9.5.7 \
  postgres:17.12-alpine redis:8.12.1-alpine memcached:1.6.46-alpine
```

What it cannot show: an organization's real helpdesk (its profiles, rules, entities and groups as someone set them up), GLPI or
Zammad over HTTPS or outside the network, a real room or a Raspberry Pi, and a mail turned into a ticket by GLPI's or Zammad's
mail receiver (the mail is checked against the meeting notes' stand-in relay only).
