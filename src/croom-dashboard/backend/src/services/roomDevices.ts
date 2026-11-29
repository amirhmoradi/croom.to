/**
 * A room's own devices: its table screens and door signs, as the room reports
 * them (spec 2026-11-29 room devices on the dashboard).
 *
 * None of them speaks to the dashboard. The room knows each one (they check in
 * with it every 5 seconds), and sends the list in `room_devices` over the
 * connection it has authenticated; the dashboard keeps the newest list of each
 * room, whole, in `devices."roomDevices"`, and shows it. It is read-only: the
 * dashboard asks nothing of a table screen or a door sign.
 *
 * What a room sends is checked here before it is kept: how many, the type of
 * every field, the length of every text. A list that fails is not kept, in
 * whole. Fields this dashboard does not know are left out, so a newer room can
 * send more. The room sends ages in seconds (how long ago it saw a device),
 * not times: the dashboard turns them into times by its own clock, so a room
 * whose clock is wrong is not a device "last seen" next year.
 */

/** A room has one table screen and a door sign or two; a list longer than this is not a room's. */
export const MAX_ROOM_DEVICES = 32;
/** The things a device may say it cannot do: its five jobs, the door sign's camera, sound and people, and room to grow. */
export const MAX_CANNOT = 16;
export const MAX_TEXT = 64;
/**
 * A joined device that has not checked in with its room for this long is "not
 * seen". Devices check in every 5 seconds; a reboot, a change of Wi-Fi (90
 * seconds at most) and an update take a device away for a while, and the room
 * itself gives a door sign 5 minutes to come back from an update before it
 * calls the update failed. So: 5 minutes, sixty check-ins missed.
 */
export const NOT_SEEN_AFTER_MS = 5 * 60 * 1000;

const DEVICE_ID = /^[A-Za-z0-9_-]{16,64}$/; // as the room takes them (croom/settings/checkin.py, DEVICE_ID)
const WORD = /^[a-z][a-z0-9_]{0,23}$/; // a kind ("touch", "sign"), a thing a device cannot do ("update", "camera")
const STATES = ['waiting', 'joined'] as const;
const MAX_AGE_S = 50 * 365 * 24 * 3600;
const MAX_COUNT = 10_000;

export type RoomDeviceUpdate = { state: 'pending'; to: string } | { state: 'failed'; at: string | null };

/** One device as the dashboard keeps it. */
export interface RoomDevice {
  id: string;
  kind: string;
  name: string;
  state: (typeof STATES)[number];
  /** Whether the room counted it as checking in when it reported. */
  online: boolean;
  /** When it last checked in with its room, by the dashboard's clock; null when the room could not say. */
  lastSeen: string | null;
  version: string;
  versionName: string;
  cannot: string[];
  update: RoomDeviceUpdate | null;
}

/** A room's list as the dashboard keeps it (the JSON of `devices."roomDevices"`). */
export interface RoomDevices {
  reportedAt: string;
  devices: RoomDevice[];
  /** How many devices the room has refused: it keeps nothing of them but that they were. */
  refused: number;
  /** How many more the room has than it sent. */
  more: number;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const isText = (value: unknown): value is string => typeof value === 'string' && value.length <= MAX_TEXT;
const isCount = (value: unknown, most: number): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= most;
const ago = (seconds: number, now: Date) => new Date(now.getTime() - seconds * 1000).toISOString();

function parseUpdate(value: unknown, now: Date): RoomDeviceUpdate | null | undefined {
  if (value === null || value === undefined) return null;
  if (!isObject(value)) return undefined;
  if (value.state === 'pending') {
    if (value.to !== undefined && !isText(value.to)) return undefined;
    return { state: 'pending', to: (value.to as string | undefined) || '' };
  }
  if (value.state === 'failed') {
    if (value.secondsAgo === undefined || value.secondsAgo === null) return { state: 'failed', at: null };
    if (!isCount(value.secondsAgo, MAX_AGE_S)) return undefined;
    return { state: 'failed', at: ago(value.secondsAgo, now) };
  }
  return undefined;
}

function parseDevice(value: unknown, now: Date): RoomDevice | null {
  if (!isObject(value)) return null;
  const { id, kind, name, state, online, seenSecondsAgo, version, versionName, cannot } = value;
  if (typeof id !== 'string' || !DEVICE_ID.test(id)) return null;
  if (typeof kind !== 'string' || !WORD.test(kind)) return null;
  if (!STATES.includes(state as any) || typeof online !== 'boolean') return null;
  if (!isText(name ?? '') || !isText(version ?? '') || !isText(versionName ?? '')) return null;
  if (seenSecondsAgo !== null && seenSecondsAgo !== undefined && !isCount(seenSecondsAgo, MAX_AGE_S)) return null;
  const things = cannot ?? [];
  if (!Array.isArray(things) || things.length > MAX_CANNOT || things.some((thing) => typeof thing !== 'string' || !WORD.test(thing))) return null;
  const update = parseUpdate(value.update, now);
  if (update === undefined) return null;
  return {
    id,
    kind,
    name: (name as string | undefined) ?? '',
    state: state as RoomDevice['state'],
    online,
    lastSeen: typeof seenSecondsAgo === 'number' ? ago(seenSecondsAgo, now) : null,
    version: (version as string | undefined) ?? '',
    versionName: (versionName as string | undefined) ?? '',
    cannot: [...new Set(things as string[])],
    update,
  };
}

/** The payload of a `room_devices` message as it is kept, received at `now`; null when it is not one. */
export function parseRoomDevices(payload: unknown, now: Date): RoomDevices | null {
  if (!isObject(payload) || !Array.isArray(payload.devices) || payload.devices.length > MAX_ROOM_DEVICES) return null;
  const refused = payload.refused ?? 0;
  const more = payload.more ?? 0;
  if (!isCount(refused, MAX_COUNT) || !isCount(more, MAX_COUNT)) return null;
  const devices: RoomDevice[] = [];
  const ids = new Set<string>();
  for (const entry of payload.devices) {
    const device = parseDevice(entry, now);
    if (!device || ids.has(device.id)) return null;
    ids.add(device.id);
    devices.push(device);
  }
  return { reportedAt: now.toISOString(), devices, refused, more };
}

/**
 * Whether a device is "not seen": joined, not checking in when the room last
 * said, and quiet for NOT_SEEN_AFTER_MS. For a room that is connected and
 * reporting the time runs to now (the room reports at once when a device
 * checks in again, so no news is the same news); for any other room, to its
 * last report, which is all the dashboard knows.
 */
function notSeen(device: RoomDevice, until: number): boolean {
  if (device.state !== 'joined' || device.online) return false;
  return device.lastSeen === null || until - new Date(device.lastSeen).getTime() >= NOT_SEEN_AFTER_MS;
}

/** The count and the marks of a room's devices, for the list of rooms. */
export interface RoomDevicesSummary {
  reportedAt: string;
  /**
   * Whether the list is as things are now: the room is connected and has sent it on this connection. False for a
   * room that is away, and for one that came back with software that does not send the list (rolled back, say).
   */
  current: boolean;
  total: number;
  waiting: number;
  notSeen: number;
  updateFailed: number;
  refused: number;
}

export interface RoomDevicesView extends RoomDevicesSummary {
  devices: Array<RoomDevice & { notSeen: boolean }>;
  more: number;
}

/**
 * What the web app is given of a room's devices: null for a room that has
 * never reported any (its software is from before it did).
 */
export function viewRoomDevices(stored: unknown, current: boolean, now: Date = new Date()): RoomDevicesView | null {
  if (!isObject(stored) || !Array.isArray(stored.devices) || typeof stored.reportedAt !== 'string') return null;
  const list = stored as unknown as RoomDevices;
  const until = current ? now.getTime() : new Date(list.reportedAt).getTime();
  const devices = list.devices.map((device) => ({ ...device, notSeen: notSeen(device, until) }));
  return {
    reportedAt: list.reportedAt,
    current,
    total: devices.length + (list.more || 0),
    waiting: devices.filter((device) => device.state === 'waiting').length,
    notSeen: devices.filter((device) => device.notSeen).length,
    updateFailed: devices.filter((device) => device.update?.state === 'failed').length,
    refused: list.refused || 0,
    devices,
    more: list.more || 0,
  };
}

export function summarizeRoomDevices(stored: unknown, current: boolean, now: Date = new Date()): RoomDevicesSummary | null {
  const view = viewRoomDevices(stored, current, now);
  if (!view) return null;
  const { reportedAt, total, waiting, notSeen: quiet, updateFailed, refused } = view;
  return { reportedAt, current, total, waiting, notSeen: quiet, updateFailed, refused };
}
