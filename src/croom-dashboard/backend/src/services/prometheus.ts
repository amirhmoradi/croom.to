/**
 * The rooms for Prometheus (spec 2026-12-07 dashboard metrics and alerts).
 *
 * `GET /metrics` answers Prometheus's text format, behind a bearer token of its
 * own (METRICS_TOKEN): the dashboard has one port, the web app, /api, /ws and
 * /metrics all answer on it, so the token is the only guard. Without a token
 * the route answers 404, as an unknown path does.
 *
 * The exposition is written here by hand: seven gauges do not need a library.
 * A room's name and id are the only labels; no meeting title, link or person
 * is in it.
 */

import { createHash, timingSafeEqual } from 'crypto';
import { Request, RequestHandler, Response } from 'express';
import { Op } from 'sequelize';
import { Device, Metrics } from '../models';
import { jwtSecretProblem } from '../security';
import { summarizeRoomDevices } from './roomDevices';
import { logger } from './logger';
import type { DeviceGateway } from '../websocket/server';

/** A room's last meeting event counts this long: a room that lost the dashboard during a call drops its meeting_left. */
export const MEETING_EVENTS_WINDOW_MS = 24 * 60 * 60 * 1000;
export const CONTENT_TYPE = 'text/plain; version=0.0.4; charset=utf-8';

/** What a room is to the exposition. */
export interface RoomSample {
  id: string;
  name: string;
  online: boolean;
  lastSeen: Date | null;
  inMeeting: boolean;
  /** Null for a room that does not report its table screens and door signs. */
  devicesNotSeen: number | null;
  devicesUpdateFailed: number | null;
}

interface Gauge {
  name: string;
  help: string;
  value: (room: RoomSample, now: number) => number | null;
}

const ROOM_GAUGES: Gauge[] = [
  { name: 'croom_room_online', help: '1 when the room is connected to the dashboard now, else 0.', value: (r) => (r.online ? 1 : 0) },
  {
    name: 'croom_room_last_checkin_age_seconds',
    help: "Seconds since the room's last heartbeat, status or list of its devices.",
    value: (r, now) => (r.lastSeen ? Math.max(0, Math.floor((now - r.lastSeen.getTime()) / 1000)) : null),
  },
  {
    name: 'croom_room_in_meeting',
    help: '1 when the room is connected and its last meeting event of the past 24 hours was a join.',
    value: (r) => (r.inMeeting ? 1 : 0),
  },
  { name: 'croom_room_devices_not_seen', help: "The room's table screens and door signs that are not seen.", value: (r) => r.devicesNotSeen },
  { name: 'croom_room_devices_update_failed', help: "The room's devices whose last update failed.", value: (r) => r.devicesUpdateFailed },
];

/** Every metric name the exposition can give. */
export const METRIC_NAMES = ['croom_rooms', 'croom_rooms_online', ...ROOM_GAUGES.map((g) => g.name)];

/** A label value as the text format wants it: backslash, double quote and line feed escaped. */
export function escapeLabel(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n');
}

/** The exposition of these rooms at `now`. */
export function exposition(rooms: RoomSample[], now: number = Date.now()): string {
  const lines: string[] = [];
  const gauge = (name: string, help: string) => lines.push(`# HELP ${name} ${help}`, `# TYPE ${name} gauge`);
  gauge('croom_rooms', 'Rooms on the dashboard, not counting tokens no room has used yet.');
  lines.push(`croom_rooms ${rooms.length}`);
  gauge('croom_rooms_online', 'Rooms connected to the dashboard now.');
  lines.push(`croom_rooms_online ${rooms.filter((r) => r.online).length}`);
  for (const { name, help, value } of ROOM_GAUGES) {
    gauge(name, help);
    for (const room of rooms) {
      const v = value(room, now);
      if (v !== null) lines.push(`${name}{room_id="${escapeLabel(room.id)}",room="${escapeLabel(room.name)}"} ${v}`);
    }
  }
  return lines.join('\n') + '\n';
}

/** The rooms as they are now: the database's rows, the WebSocket's connections, and the meeting events of the past day. */
export async function sampleRooms(gateway: DeviceGateway | undefined, now: Date = new Date()): Promise<RoomSample[]> {
  const devices = (await Device.findAll()).filter((d) => d.status !== 'provisioning');
  const online = (d: Device) => (gateway ? gateway.isConnected(d.id) : false);
  const events = await Metrics.findAll({
    attributes: ['deviceId', 'type', 'timestamp'],
    where: { type: { [Op.in]: ['meeting_joined', 'meeting_left'] }, timestamp: { [Op.gte]: new Date(now.getTime() - MEETING_EVENTS_WINDOW_MS) } },
    order: [['timestamp', 'DESC']],
    limit: 10_000,
  });
  const lastEvent = new Map<string, string>();
  for (const event of events) {
    if (!lastEvent.has(event.deviceId)) lastEvent.set(event.deviceId, event.type);
  }
  return devices.map((d) => {
    const connected = online(d);
    const summary = summarizeRoomDevices(d.roomDevices, gateway?.reportsDevices(d.id) === true, now);
    return {
      id: d.id,
      name: d.roomName,
      online: connected,
      lastSeen: d.lastSeen ? new Date(d.lastSeen) : null,
      inMeeting: connected && lastEvent.get(d.id) === 'meeting_joined',
      devicesNotSeen: summary ? summary.notSeen : null,
      devicesUpdateFailed: summary ? summary.updateFailed : null,
    };
  });
}

const digest = (value: string) => createHash('sha256').update(value, 'utf8').digest();

/** Whether `given` is the token, in constant time: both are hashed first, so neither the content nor the length leaks. */
export function sameToken(given: string, token: string): boolean {
  return timingSafeEqual(digest(given), digest(token));
}

/** The token from the environment, or null when /metrics is off (unset, or refused for being short or a placeholder). */
export function metricsToken(env: NodeJS.ProcessEnv = process.env): string | null {
  const token = (env.METRICS_TOKEN || '').trim();
  if (!token) return null;
  const problem = jwtSecretProblem(token);
  if (problem) {
    logger.error(`METRICS_TOKEN ${problem}, so /metrics stays off: use 32 or more random characters (openssl rand -hex 32)`);
    return null;
  }
  return token;
}

/** The token of an `Authorization: Bearer <token>` header, or ''. Read without a regular expression, in one pass. */
export function bearerToken(header: string): string {
  const value = header.trim();
  const space = value.search(/\s/);
  if (space < 0 || value.slice(0, space).toLowerCase() !== 'bearer') return '';
  return value.slice(space + 1).trim();
}

/** The handler of GET /metrics; null when there is no token, and the route is not mounted. */
export function prometheusHandler(env: NodeJS.ProcessEnv, gateway?: DeviceGateway): RequestHandler | null {
  const token = metricsToken(env);
  if (!token) return null;
  return async (req: Request, res: Response) => {
    const header = req.get('authorization') || '';
    const given = bearerToken(header);
    if (!sameToken(given, token)) {
      res.set('WWW-Authenticate', 'Bearer realm="croom-metrics"').status(401).json({ error: 'A valid bearer token is required' });
      return;
    }
    try {
      const text = exposition(await sampleRooms(gateway));
      // end, not send: send would rewrite the content type's parameters
      res.status(200).setHeader('Content-Type', CONTENT_TYPE);
      res.end(text);
    } catch (error) {
      logger.error('Error building /metrics:', error);
      res.status(500).json({ error: 'Failed to read the rooms' });
    }
  };
}
