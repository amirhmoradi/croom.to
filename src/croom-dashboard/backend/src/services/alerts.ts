/**
 * A message to a webhook when a room has been offline for some minutes, and
 * another when it is back (spec 2026-12-07 dashboard metrics and alerts).
 *
 * Off unless ALERT_WEBHOOK_URL is set. The WebSocket server says when a room
 * connects and when it is gone; this decides when that is worth a message:
 *
 * - offline, once the room has been away for ALERT_OFFLINE_MINUTES, counted
 *   from the first time it went away (a return shorter than BACK_AFTER_MS does
 *   not restart the count);
 * - back, once the room has stayed connected for BACK_AFTER_MS, and only after
 *   an offline message.
 *
 * A message carries the room's name, what happened and when: nothing else.
 * Each is tried again after RETRY_DELAYS_MS when the webhook cannot be reached
 * or answers 429 or 5xx. Neither the URL nor the token is ever logged: a
 * Slack-style URL is itself a secret.
 */

import { randomUUID } from 'crypto';
import { Device } from '../models';
import { logger } from './logger';

export const ALERT_FORMATS = ['json', 'ntfy', 'matrix', 'slack-compatible'] as const;
export type AlertFormat = (typeof ALERT_FORMATS)[number];
export const DEFAULT_OFFLINE_MINUTES = 5;
export const MAX_OFFLINE_MINUTES = 24 * 60;
/** How long a room stays connected before it counts as back. */
export const BACK_AFTER_MS = 60_000;
/** The waits between the four tries of a message. */
export const RETRY_DELAYS_MS = [10_000, 60_000, 300_000] as const;
export const SEND_TIMEOUT_MS = 10_000;
/** Messages waiting beyond this push the oldest out. */
export const MAX_QUEUED = 100;

export interface AlertSettings {
  url: string;
  format: AlertFormat;
  token: string | null;
  offlineAfterMs: number;
}

export class AlertSettingsError extends Error {}

/** The alert settings from the environment; null when ALERT_WEBHOOK_URL is unset. Throws, in words, on a setting that cannot work. */
export function alertSettings(env: NodeJS.ProcessEnv = process.env): AlertSettings | null {
  const url = (env.ALERT_WEBHOOK_URL || '').trim();
  if (!url) return null;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new AlertSettingsError('ALERT_WEBHOOK_URL is not a URL: give the whole address of the webhook, starting with https:// or http://');
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new AlertSettingsError('ALERT_WEBHOOK_URL must start with https:// or http://');
  }
  const format = (env.ALERT_WEBHOOK_FORMAT || 'json').trim().toLowerCase();
  if (!(ALERT_FORMATS as readonly string[]).includes(format)) {
    throw new AlertSettingsError(`ALERT_WEBHOOK_FORMAT must be one of ${ALERT_FORMATS.join(', ')} (json when it is not set)`);
  }
  const minutesText = (env.ALERT_OFFLINE_MINUTES || '').trim();
  const minutes = minutesText ? Number(minutesText) : DEFAULT_OFFLINE_MINUTES;
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > MAX_OFFLINE_MINUTES) {
    throw new AlertSettingsError(`ALERT_OFFLINE_MINUTES must be a whole number of minutes from 1 to ${MAX_OFFLINE_MINUTES} (${DEFAULT_OFFLINE_MINUTES} when it is not set)`);
  }
  const token = (env.ALERT_WEBHOOK_TOKEN || '').trim() || null;
  if (format === 'matrix') {
    if (!token) throw new AlertSettingsError('ALERT_WEBHOOK_FORMAT is matrix and ALERT_WEBHOOK_TOKEN is not set: give the access token of a Matrix user in the room');
    if (!/\/_matrix\/client\/[^/]+\/rooms\/[^/]+\/send\/m\.room\.message\/?$/.test(parsed.pathname)) {
      throw new AlertSettingsError(
        "ALERT_WEBHOOK_URL is not a Matrix room's send address: it is https://<server>/_matrix/client/v3/rooms/<room id>/send/m.room.message"
      );
    }
  }
  return { url, format: format as AlertFormat, token, offlineAfterMs: minutes * 60_000 };
}

export interface Alert {
  /** The message's own id: Matrix's transaction id, so a retry that reached the server is not posted twice. */
  id: string;
  event: 'room_offline' | 'room_online';
  room: string;
  offlineSince: Date;
  at: Date;
}

/** "1 minute", "12 minutes", "3 hours", "2 days". */
export function duration(ms: number): string {
  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const minutes = Math.max(1, Math.round(ms / 60_000));
  if (minutes < 120) return plural(minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (hours < 48) return plural(hours, 'hour');
  return plural(Math.round(hours / 24), 'day');
}

export function alertText(alert: Alert): string {
  const away = duration(alert.at.getTime() - alert.offlineSince.getTime());
  return alert.event === 'room_offline'
    ? `Croom: ${alert.room} has been offline for ${away}.`
    : `Croom: ${alert.room} is back online after ${away}.`;
}

export interface AlertRequest {
  method: 'POST' | 'PUT';
  url: string;
  headers: Record<string, string>;
  body: string;
}

/** The HTTP request of a message, in the webhook's format. */
export function alertRequest(settings: AlertSettings, alert: Alert): AlertRequest {
  const text = alertText(alert);
  const offline = alert.event === 'room_offline';
  const headers: Record<string, string> = {};
  if (settings.token) headers.Authorization = `Bearer ${settings.token}`;
  const json = (method: AlertRequest['method'], url: string, body: object): AlertRequest => ({
    method,
    url,
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  switch (settings.format) {
    case 'ntfy':
      return {
        method: 'POST',
        url: settings.url,
        headers: {
          ...headers,
          'Content-Type': 'text/plain; charset=utf-8',
          // ASCII only in the headers: the room's name is in the body
          Title: offline ? 'Croom: room offline' : 'Croom: room back online',
          Tags: offline ? 'warning' : 'white_check_mark',
          Priority: offline ? 'high' : 'default',
        },
        body: text,
      };
    case 'matrix':
      return json('PUT', `${settings.url.replace(/\/+$/, '')}/${encodeURIComponent(alert.id)}`, { msgtype: 'm.text', body: text });
    case 'slack-compatible':
      return json('POST', settings.url, { text });
    default:
      return json('POST', settings.url, {
        event: alert.event,
        room: alert.room,
        offlineSince: alert.offlineSince.toISOString(),
        at: alert.at.toISOString(),
        text,
      });
  }
}

export interface Outcome {
  ok: boolean;
  /** Whether trying again may help: the webhook could not be reached, or answered 429 or 5xx. */
  retry: boolean;
  /** The answer's status, or why there was none (a timeout, a refused connection). */
  why: string;
}

/** Send one message once. */
export async function deliver(settings: AlertSettings, alert: Alert): Promise<Outcome> {
  const request = alertRequest(settings, alert);
  try {
    const res = await fetch(request.url, {
      method: request.method,
      headers: request.headers,
      body: request.body,
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
      // A redirect would carry the message, and on 307 or 308 its token, to wherever it points: it is not followed
      redirect: 'manual',
    });
    await res.arrayBuffer().catch(() => undefined);
    if (res.ok) return { ok: true, retry: false, why: String(res.status) };
    if (res.status >= 300 && res.status < 400) {
      return { ok: false, retry: false, why: `it answered ${res.status}; the dashboard does not follow redirects` };
    }
    return { ok: false, retry: res.status === 429 || res.status >= 500, why: `it answered ${res.status}` };
  } catch (error) {
    // The error's own words can carry the URL: only its kind is kept.
    const cause = (error as any)?.cause?.code || (error as Error)?.name || 'error';
    return { ok: false, retry: true, why: `it could not be reached (${cause})` };
  }
}

interface RoomState {
  connected: boolean;
  /** An offline message went out, and no back message yet. */
  reported: boolean;
  /** When the room went away, kept across returns shorter than BACK_AFTER_MS; null while it is connected for good. */
  offlineSince: number | null;
  offlineTimer?: NodeJS.Timeout;
  backTimer?: NodeJS.Timeout;
}

interface Queued {
  id: string;
  deviceId: string;
  event: Alert['event'];
  offlineSince: number;
  at: number;
}

export interface AlertDeps {
  /** The room's name now; null when it was removed from the dashboard, and nothing is sent. */
  nameOf: (deviceId: string) => Promise<string | null>;
  send?: (alert: Alert) => Promise<Outcome>;
}

export class RoomAlerts {
  private rooms = new Map<string, RoomState>();
  private queue: Queued[] = [];
  private running = false;
  private stopped = false;
  private readonly send: (alert: Alert) => Promise<Outcome>;

  constructor(private readonly settings: AlertSettings, private readonly deps: AlertDeps) {
    this.send = deps.send || ((alert) => deliver(settings, alert));
  }

  private state(deviceId: string): RoomState {
    let state = this.rooms.get(deviceId);
    if (!state) {
      state = { connected: false, reported: false, offlineSince: null };
      this.rooms.set(deviceId, state);
    }
    return state;
  }

  /**
   * The rooms as the dashboard starts, none connected yet. A room seen within the minutes was connected before the dashboard
   * stopped: it has the rest of them to come back. A room seen longer ago counts as reported offline, so its return is announced.
   */
  start(rooms: Array<{ id: string; lastSeen: Date | null }>, now: number = Date.now()): void {
    for (const room of rooms) {
      const seen = room.lastSeen ? new Date(room.lastSeen).getTime() : now;
      const state = this.state(room.id);
      state.offlineSince = Math.min(seen, now);
      state.reported = now - state.offlineSince >= this.settings.offlineAfterMs;
      if (!state.reported) this.arm(room.id, state);
    }
  }

  /** The room authenticated. */
  online(deviceId: string): void {
    if (this.stopped) return;
    const state = this.state(deviceId);
    state.connected = true;
    if (state.offlineSince === null) return;
    clearTimeout(state.backTimer);
    state.backTimer = setTimeout(() => this.back(deviceId), BACK_AFTER_MS);
  }

  /** The room's connection is gone. */
  offline(deviceId: string): void {
    if (this.stopped) return;
    const state = this.state(deviceId);
    state.connected = false;
    clearTimeout(state.backTimer);
    state.backTimer = undefined;
    if (state.offlineSince === null) state.offlineSince = Date.now();
    if (!state.reported && !state.offlineTimer) this.arm(deviceId, state);
  }

  stop(): void {
    this.stopped = true;
    for (const state of this.rooms.values()) {
      clearTimeout(state.offlineTimer);
      clearTimeout(state.backTimer);
    }
    this.queue = [];
  }

  private arm(deviceId: string, state: RoomState): void {
    const delay = Math.max(0, (state.offlineSince as number) + this.settings.offlineAfterMs - Date.now());
    state.offlineTimer = setTimeout(() => {
      state.offlineTimer = undefined;
      if (state.connected || state.reported || state.offlineSince === null) return;
      state.reported = true;
      this.enqueue(deviceId, 'room_offline', state.offlineSince);
    }, delay);
  }

  private back(deviceId: string): void {
    const state = this.state(deviceId);
    state.backTimer = undefined;
    if (!state.connected || state.offlineSince === null) return;
    clearTimeout(state.offlineTimer);
    state.offlineTimer = undefined;
    if (state.reported) this.enqueue(deviceId, 'room_online', state.offlineSince);
    state.reported = false;
    state.offlineSince = null;
  }

  private enqueue(deviceId: string, event: Alert['event'], offlineSince: number): void {
    if (this.stopped) return;
    this.queue.push({ id: randomUUID(), deviceId, event, offlineSince, at: Date.now() });
    if (this.queue.length > MAX_QUEUED) {
      const dropped = this.queue.shift() as Queued;
      logger.warn(`More than ${MAX_QUEUED} alerts wait for the webhook: the oldest (${dropped.event} of ${dropped.deviceId}) is dropped`);
    }
    if (!this.running) void this.run();
  }

  private async run(): Promise<void> {
    this.running = true;
    try {
      while (this.queue.length && !this.stopped) {
        const item = this.queue.shift() as Queued;
        let room: string | null;
        try {
          room = await this.deps.nameOf(item.deviceId);
        } catch (error) {
          logger.error(`Could not read the name of room ${item.deviceId} for its alert:`, error);
          room = null;
        }
        if (room === null) continue; // removed from the dashboard meanwhile
        const alert: Alert = { id: item.id, event: item.event, room, offlineSince: new Date(item.offlineSince), at: new Date(item.at) };
        await this.deliverWithRetries(alert, item.deviceId);
      }
    } finally {
      this.running = false;
    }
  }

  private async deliverWithRetries(alert: Alert, deviceId: string): Promise<void> {
    for (let attempt = 0; ; attempt++) {
      const outcome = await this.send(alert);
      if (outcome.ok) {
        logger.info(`Alert sent: ${alert.event} of room ${deviceId}`);
        return;
      }
      if (!outcome.retry) {
        logger.error(`The alert webhook refused ${alert.event} of room ${deviceId}: ${outcome.why}. Check ALERT_WEBHOOK_URL and ALERT_WEBHOOK_TOKEN; it is not tried again`);
        return;
      }
      if (attempt >= RETRY_DELAYS_MS.length || this.stopped) {
        logger.error(`The alert webhook did not take ${alert.event} of room ${deviceId} after ${attempt + 1} tries: ${outcome.why}`);
        return;
      }
      const wait = RETRY_DELAYS_MS[attempt];
      logger.warn(`The alert webhook did not take ${alert.event} of room ${deviceId} (${outcome.why}): trying again in ${wait / 1000} seconds`);
      await new Promise((resolve) => setTimeout(resolve, wait));
    }
  }
}

/** What the alerts need of the devices' WebSocket. */
export interface PresenceSource {
  onPresence(listener: (deviceId: string, online: boolean) => void): void;
}

/** The alerts, started from the rooms in the database and listening to the WebSocket; null when ALERT_WEBHOOK_URL is unset. */
export async function startRoomAlerts(settings: AlertSettings | null, presence: PresenceSource): Promise<RoomAlerts | null> {
  if (!settings) return null;
  const alerts = new RoomAlerts(settings, {
    nameOf: async (deviceId) => (await Device.findByPk(deviceId))?.roomName ?? null,
  });
  const rooms = (await Device.findAll()).filter((d) => d.status !== 'provisioning');
  alerts.start(rooms.map((d) => ({ id: d.id, lastSeen: d.lastSeen })));
  presence.onPresence((deviceId, online) => (online ? alerts.online(deviceId) : alerts.offline(deviceId)));
  logger.info(
    `Alerts on: a room offline for ${duration(settings.offlineAfterMs)}, and its return, are sent to the webhook (${settings.format})`
  );
  return alerts;
}
