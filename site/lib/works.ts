/**
 * The state of each row of "What works today, and what does not", group by
 * group, in the order of landing.works.groups (lib/locales/<lang>/site.ts).
 * A fact about the product, not a text: it is the same in every language, so
 * it lives here.
 *
 *   works    has run in real rooms;
 *   partly   works, with a limit the row's note names;
 *   standIn  built, and tested in a container or against a stand-in only;
 *   no       not built, or not supported.
 */
export type WorksStatus = "works" | "partly" | "standIn" | "no";

export const WORKS: readonly (readonly WorksStatus[])[] = [
  // Meetings
  [
    "works", // Zoom, on your own account
    "partly", // Zoom, hosted by another account
    "works", // Google Meet
    "standIn", // Jitsi Meet, on a server you name
    "standIn", // BigBlueButton, on servers you name
    "standIn", // La Suite Meet, on servers you name
    "standIn", // Nextcloud Talk, on servers you name
    "standIn", // Element Call, on servers you name
    "standIn", // Microsoft Teams, through Azure Communication Services
    "no", // Webex: not supported, not planned (a room joins only as a paid Webex organization's Service App guest; see the Teams and Webex design note)
  ],
  // Calendars
  [
    "works", // Google Calendar
    "standIn", // Microsoft 365 (read, and booked in when the room may write to the mailbox)
    "standIn", // Your own calendar server (CalDAV)
    "works", // No calendar
  ],
  // Room computers
  [
    "works", // Raspberry Pi 5
    "works", // Raspberry Pi 4 (4 GB)
    "standIn", // PC with Debian 13 or Ubuntu 24.04 LTS
  ],
  // TV control from the table
  [
    "standIn", // LG webOS
    "standIn", // Samsung Tizen
    "standIn", // Sony Bravia
    "standIn", // Roku TV
    "standIn", // Fire TV
    "standIn", // Google TV
  ],
  // Your own systems
  [
    "standIn", // Building systems, over MQTT
    "standIn", // Prometheus, Grafana and alerts, from the dashboard
    "standIn", // Updates from a mirror of your own
  ],
];

export const WORKS_STATUSES: readonly WorksStatus[] = ["works", "partly", "standIn", "no"];
