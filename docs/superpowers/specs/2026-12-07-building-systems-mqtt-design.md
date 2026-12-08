# The room's state for building systems, over MQTT

**Date:** 2026-12-07. **Status:** roadmap item `building-systems`, approved by the owner as an item; written before the code.
**Builds on:** `2026-10-29-room-settings-design.md` (settings, key files, Check), `2026-11-30-ai-in-the-room-design.md` (the rule
of "on this network", the mail relay's choice of encryption) and the dashboard client (`src/croom/dashboard/client.py`: an outbound
connection that comes back by itself).

## 1. Intent

A building's own systems (Home Assistant, a building management system behind an MQTT broker) want to know whether a meeting
room is booked and whether it is in use, to drive the light, the heating, the air or a corridor display. The room knows both. So:
when an administrator switches it on, the room publishes a few facts to an MQTT broker the organization names, and Home Assistant
finds them by itself through its MQTT discovery. **Off by default; nothing is sent, and no connection is opened, until it is on.**

Out of scope: anything sent from the broker to the room (the room subscribes to nothing, so no command reaches it this way), a
history of the room's use, and the fleet dashboard.

## 2. What MQTT and Home Assistant say, as read on 2026-12-07

- **MQTT 3.1.1**, OASIS Standard, 29 October 2014 (`docs.oasis-open.org/mqtt/mqtt/v3.1.1/os/mqtt-v3.1.1-os.html`): CONNECT is
  `0x10`, protocol name `MQTT`, level 4, flags user name (bit 7), password (6), will retain (5), will QoS (4-3), will (2), clean
  session (1) (3.1.2); the payload is the client identifier, will topic, will message, user name, password, in that order (3.1.3);
  a server must accept a client identifier of 1 to 23 letters and digits (3.1.3.1). CONNACK's return codes are 0 accepted, 1 bad
  protocol version, 2 identifier rejected, 3 server unavailable, 4 bad user name or password, 5 not authorized (3.2.2.3). PUBLISH
  carries QoS in bits 2-1 and RETAIN in bit 0, and a packet identifier at QoS 1 (3.3), answered by PUBACK `0x40` (3.4). A
  zero-byte retained PUBLISH removes the retained message of its topic (3.3.1.3). A server publishes the will when the connection
  ends without a DISCONNECT, and discards it on a DISCONNECT (3.1.2.5, 3.14.4). A server cuts a client that sends nothing for 1.5
  times its keep alive (3.1.2.10); PINGREQ `0xC0`, PINGRESP `0xD0`.
- **MQTT 5.0**, OASIS Standard, 7 March 2019, adds properties, reason codes and session expiry. Nothing the room sends needs them.
- **Home Assistant's MQTT integration** (`home-assistant.io/integrations/mqtt/`, `.../binary_sensor.mqtt/`, `.../sensor.mqtt/`):
  a discovery message is published to `<discovery_prefix>/<component>/[<node_id>/]<object_id>/config`, the prefix being
  `homeassistant` unless changed; a component's config names its `state_topic`, a `unique_id` and a `device` (`identifiers`,
  `name`, and optionally `manufacturer`, `model`, `sw_version`); `availability_topic` with `online` and `offline` by default; a
  binary sensor's states are `ON` and `OFF` by default; an empty retained payload on the config topic removes the entity. Home
  Assistant prefers discovery sent again when it publishes `online` on `homeassistant/status`, which needs a subscription: the
  room retains its discovery messages instead, which the same page allows, and warns that retained configs bring back entities
  someone deleted by hand. A sensor's payload `None` makes its state unknown.

## 3. Decisions

1. **A small publish-only MQTT 3.1.1 client in the standard library** (`src/croom/building/mqtt.py`, asyncio streams and `ssl`),
   not a dependency. Why: a new package needs the owner; what the room needs is CONNECT with a will, a user name and password,
   PUBLISH at QoS 1 with its PUBACK, PINGREQ, DISCONNECT, over TLS: about two hundred lines, all of it readable, none of it
   subscribing. Why 3.1.1 and not 5: every broker in use takes 3.1.1 (Mosquitto, EMQX, HiveMQ, Home Assistant's Mosquitto add-on,
   VerneMQ), and nothing the room sends needs a property of 5. The cost: no QoS 2, no subscription, no session kept across a
   reconnection. None is needed: at each connection the room sends everything again.
2. **What is sent: four facts, and nothing else.** The test holds the list (`tests/unit/building/test_publisher.py`).

   | Topic (under `croom/<room id>/`) | Payload | When |
   |---|---|---|
   | `status` | `online`, and `offline` as the will and at a clean stop | always |
   | `booked` | `ON` when a booking of the room's calendar is under way now, else `OFF` | always |
   | `in_use` | `ON` when a call is joined or joining, the laptop has the room's camera and microphone, or the people counter saw someone at its last look; else `OFF` | always |
   | `people` | the number counted at the last look, or `None` when it is not known (Laptop mode, the camera off in a call, no look yet) | only while **Count the people in the room** is on |
   | `next_start` | the start of today's next booking, ISO 8601 with the room's offset, or `None` | always |
   | `next_title` | its title, or `None` | only while **Send the next booking's title** is on (off by default) |

   Never sent: a picture, a sound, a name of a person (organizer, attendees, who booked), a meeting link, the room's address, the
   calendar's address, a title unless the setting allows it. The room name is in the discovery messages, as the device's name.
3. **Retained, QoS 1.** Every state, the availability and every discovery message is retained, so that a building system that
   starts after the room learns the room's state at once; QoS 1, so that the broker confirms each one. The availability makes a
   retained state honest: when the room is gone, the broker publishes the retained will `offline`, and Home Assistant shows the
   room's entities as unavailable rather than their last state.
4. **Discovery.** One config message for each fact, on `<prefix>/binary_sensor/croom_<id>/booked/config`,
   `.../binary_sensor/croom_<id>/in_use/config` (device class `occupancy`), `<prefix>/sensor/croom_<id>/people/config` (unit
   `people`, state class `measurement`), `<prefix>/sensor/croom_<id>/next_start/config` (device class `timestamp`) and
   `<prefix>/sensor/croom_<id>/next_title/config`. Each names the same device (`identifiers` `croom_<id>`, `name` the room's name,
   `manufacturer` Croom, `model` Croom room, `sw_version` the room software's version) and the availability topic. When the counter
   or the title setting is off, the room publishes an empty retained config and an empty retained state for that fact, which
   removes it: the broker then holds nothing of it.
5. **The room id** is `croom_` and the first 12 hex digits of the SHA-256 of the machine's `/etc/machine-id` (of its host name
   when there is none): stable across a rename of the room, and not the machine id itself. The client identifier is
   `croom-` and the same 12 digits (18 characters, within the 23 every server takes).
6. **TLS always, unless the administrator picks "No encryption" for a broker on this network**, as the mail relay does. TLS 1.2 at
   least, the broker's certificate and name verified against the room computer's trusted authorities, with no way to skip it: a
   broker with a certificate of the organization's own authority needs that authority in the room computer's trust store.
   "No encryption" is refused, at save by the broker's text and at each connection by what its name resolves to then, when the
   broker is outside this network (`croom.notes.network`'s rule); the room connects to the very address it judged. A broker
   outside this network with TLS needs no other switch: what is sent is not a meeting's content.
7. **The password** is the key file `/etc/croom/mqtt-credentials.json`, `{"password": "..."}`, mode 600, saved by the root helper
   from Settings (**Type the password**, **Upload** or **From USB stick**) as the room's other keys are; never in `config.yaml`,
   never logged, never read back. A user name with no password, or a password with no user name, is not sent (3.1.2.9).
8. **Reconnection.** A connection that fails or drops is tried again after 5 seconds, doubled each time up to 60, as the dashboard
   client does; the delay goes back to 5 once a connection is accepted. A refusal by the broker (a bad password, not authorized) is
   tried the same way, and said once in the journal and in **Check**. Keep alive 60 seconds; a PINGRESP or PUBACK that does not
   come within 15 seconds ends the connection.
9. **When the facts are sent.** At each connection: `online`, every discovery message, every fact. Then the room looks at its state
   every 5 seconds and sends what changed. At a clean stop of the room software it sends `offline` (retained) and DISCONNECT.
10. **Where the facts come from**: the room page's own state (`ControlService.building_facts`), the one `/api/status` draws from;
    so a room whose room page is off sends nothing. Settings apply when the room software restarts, as the dashboard's do.
11. **Settings**: a group **Building systems (MQTT)** on **AI & dashboard**, in English as all of Settings: **Send the room's state
    to an MQTT broker** (`building.enabled`, off), **MQTT broker** (`building.broker_host`), **MQTT broker port**
    (`building.broker_port`, 8883), **How the broker is reached** (`building.security`, `tls` or `none`), **MQTT user name**
    (`building.user`), **MQTT password** (`building.credentials_path`), **Home Assistant discovery prefix**
    (`building.discovery_prefix`, `homeassistant`), **Send the next booking's title** (`building.send_title`, off). **Check** gets
    **Building systems**: where the running client stands (connected to which broker, with which TLS version, since when; or why
    not), and the topics it publishes. It opens no connection of its own.

## 4. What is verified, and how

- `tests/unit/building/`: the client against a stand-in MQTT broker written for the tests (plain and TLS with a test authority):
  the bytes of CONNECT (will, user name, password, keep alive), the refusals of CONNACK, QoS 1 publishes and their PUBACKs, the
  keep alive, a drop and the reconnection with its delays, the clean stop's `offline`; the publisher's exact list of topics and
  payloads, what the counter and title settings add and take away, and that nothing connects while it is off; the settings, the
  key file and the Check.
- By hand, once: the room software's client against Eclipse Mosquitto in Docker with TLS (a test authority given to the client
  through `SSL_CERT_FILE`) and a password file, and Home Assistant in Docker discovering the entities. The results go in the PR.
- Never against a building's real broker, a real building management system, or on a Raspberry Pi.
