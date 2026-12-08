import { createServer, IncomingMessage, Server } from 'http';
import { AddressInfo } from 'net';
import {
  Alert,
  alertSettings,
  AlertSettings,
  alertText,
  BACK_AFTER_MS,
  deliver,
  duration,
  MAX_QUEUED,
  Outcome,
  RETRY_DELAYS_MS,
  RoomAlerts,
  startRoomAlerts,
} from '../services/alerts';
import { fakeDevices } from './fakeDevices';

jest.mock('../services/logger', () => ({
  oneLine: (value: unknown) => String(value),
  logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn(), http: jest.fn() },
}));
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { logger } = require('../services/logger');

const MINUTE = 60_000;
const URL_WITH_SECRET = 'https://hooks.example.com/services/T000/B000/secret-part';

describe('the settings', () => {
  it('are off without ALERT_WEBHOOK_URL, and default to json after 5 minutes', () => {
    expect(alertSettings({})).toBeNull();
    expect(alertSettings({ ALERT_WEBHOOK_URL: '  ' })).toBeNull();
    expect(alertSettings({ ALERT_WEBHOOK_URL: URL_WITH_SECRET })).toEqual({
      url: URL_WITH_SECRET, format: 'json', token: null, offlineAfterMs: 5 * MINUTE,
    });
    expect(alertSettings({ ALERT_WEBHOOK_URL: 'http://ntfy:80/rooms', ALERT_WEBHOOK_FORMAT: 'NTFY', ALERT_WEBHOOK_TOKEN: 'tk_x', ALERT_OFFLINE_MINUTES: '15' }))
      .toEqual({ url: 'http://ntfy:80/rooms', format: 'ntfy', token: 'tk_x', offlineAfterMs: 15 * MINUTE });
  });

  it('that cannot work stop the start, in words, and never repeat the URL', () => {
    const refusal = (env: NodeJS.ProcessEnv) => {
      try {
        alertSettings(env);
      } catch (error) {
        return (error as Error).message;
      }
      throw new Error('accepted');
    };
    expect(refusal({ ALERT_WEBHOOK_URL: 'hooks.example.com/x' })).toContain('ALERT_WEBHOOK_URL is not a URL');
    expect(refusal({ ALERT_WEBHOOK_URL: 'ftp://hooks.example.com/x' })).toBe('ALERT_WEBHOOK_URL must start with https:// or http://');
    expect(refusal({ ALERT_WEBHOOK_URL: URL_WITH_SECRET, ALERT_WEBHOOK_FORMAT: 'teams' }))
      .toBe('ALERT_WEBHOOK_FORMAT must be one of json, ntfy, matrix, slack-compatible (json when it is not set)');
    for (const minutes of ['0', '1441', '2.5', 'five']) {
      expect(refusal({ ALERT_WEBHOOK_URL: URL_WITH_SECRET, ALERT_OFFLINE_MINUTES: minutes })).toContain('ALERT_OFFLINE_MINUTES must be a whole number of minutes from 1 to 1440');
    }
    const matrix = 'https://matrix.example.org/_matrix/client/v3/rooms/%21abc%3Aexample.org/send/m.room.message';
    expect(refusal({ ALERT_WEBHOOK_URL: matrix, ALERT_WEBHOOK_FORMAT: 'matrix' })).toContain('ALERT_WEBHOOK_TOKEN is not set');
    expect(refusal({ ALERT_WEBHOOK_URL: 'https://matrix.example.org/hook', ALERT_WEBHOOK_FORMAT: 'matrix', ALERT_WEBHOOK_TOKEN: 'syt_x' }))
      .toContain("is not a Matrix room's send address");
    expect(alertSettings({ ALERT_WEBHOOK_URL: matrix, ALERT_WEBHOOK_FORMAT: 'matrix', ALERT_WEBHOOK_TOKEN: 'syt_x' })?.format).toBe('matrix');
    expect(refusal({ ALERT_WEBHOOK_URL: URL_WITH_SECRET, ALERT_WEBHOOK_FORMAT: 'x' })).not.toContain('secret-part');
  });
});

describe('the words', () => {
  it('say the room, and for how long, in minutes, hours or days', () => {
    expect([duration(30_000), duration(MINUTE), duration(5 * MINUTE), duration(119 * MINUTE), duration(3 * 60 * MINUTE), duration(50 * 60 * MINUTE)])
      .toEqual(['1 minute', '1 minute', '5 minutes', '119 minutes', '3 hours', '2 days']);
    const since = new Date('2026-12-07T09:00:00Z');
    const offline: Alert = { id: 'x', event: 'room_offline', room: 'Room 7', offlineSince: since, at: new Date('2026-12-07T09:05:00Z') };
    expect(alertText(offline)).toBe('Croom: Room 7 has been offline for 5 minutes.');
    expect(alertText({ ...offline, event: 'room_online', at: new Date('2026-12-07T09:12:00Z') })).toBe('Croom: Room 7 is back online after 12 minutes.');
  });
});

/** A stand-in webhook: what it was sent, and the statuses it answers, in turn (200 when none is left). */
class Webhook {
  readonly requests: Array<{ method: string; url: string; headers: IncomingMessage['headers']; body: string }> = [];
  statuses: number[] = [];
  location = '';
  private server: Server = createServer((req, res) => {
    let body = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      this.requests.push({ method: req.method || '', url: req.url || '', headers: req.headers, body });
      res.statusCode = this.statuses.shift() ?? 200;
      if (this.location && res.statusCode >= 300 && res.statusCode < 400) res.setHeader('Location', this.location);
      res.end('{}');
    });
  });
  base = '';

  async start(): Promise<void> {
    await new Promise<void>((resolve) => this.server.listen(0, '127.0.0.1', resolve));
    this.base = `http://127.0.0.1:${(this.server.address() as AddressInfo).port}`;
  }

  stop(): Promise<void> {
    return new Promise((resolve) => this.server.close(() => resolve()));
  }
}

describe('each format, sent to a stand-in webhook', () => {
  let hook: Webhook;
  const alert: Alert = {
    id: '0b6a7f3e-9d1c-4e2b-8a55-3f6d2c1b0a99',
    event: 'room_offline',
    room: 'Salle Écoute',
    offlineSince: new Date('2026-12-07T09:00:00Z'),
    at: new Date('2026-12-07T09:05:00Z'),
  };
  const settings = (format: AlertSettings['format'], path = '/hook', token: string | null = null): AlertSettings =>
    ({ url: hook.base + path, format, token, offlineAfterMs: 5 * MINUTE });

  beforeEach(async () => {
    hook = new Webhook();
    await hook.start();
  });
  afterEach(() => hook.stop());

  it('json: the event, the room, the two times and the words', async () => {
    expect(await deliver(settings('json'), alert)).toEqual({ ok: true, retry: false, why: '200' });
    const [req] = hook.requests;
    expect([req.method, req.url, req.headers['content-type'], req.headers.authorization]).toEqual(['POST', '/hook', 'application/json', undefined]);
    expect(JSON.parse(req.body)).toEqual({
      event: 'room_offline', room: 'Salle Écoute', offlineSince: '2026-12-07T09:00:00.000Z', at: '2026-12-07T09:05:00.000Z',
      text: 'Croom: Salle Écoute has been offline for 5 minutes.',
    });
  });

  it("ntfy: the words as the body, a title, tags and a priority in ASCII, and the access token", async () => {
    await deliver(settings('ntfy', '/croom-rooms', 'tk_ntfy'), alert);
    await deliver(settings('ntfy', '/croom-rooms'), { ...alert, event: 'room_online', at: new Date('2026-12-07T10:00:00Z') });
    const [down, up] = hook.requests;
    expect([down.method, down.url, down.body]).toEqual(['POST', '/croom-rooms', 'Croom: Salle Écoute has been offline for 5 minutes.']);
    expect(down.headers).toMatchObject({ title: 'Croom: room offline', tags: 'warning', priority: 'high', authorization: 'Bearer tk_ntfy' });
    expect(up.body).toBe('Croom: Salle Écoute is back online after 60 minutes.');
    expect(up.headers).toMatchObject({ title: 'Croom: room back online', tags: 'white_check_mark', priority: 'default' });
    expect(up.headers.authorization).toBeUndefined();
  });

  it('matrix: a PUT of an m.text to the room, with the message id as the transaction id, and the access token', async () => {
    const path = '/_matrix/client/v3/rooms/%21abc%3Aexample.org/send/m.room.message';
    await deliver(settings('matrix', path, 'syt_room_bot'), alert);
    const [req] = hook.requests;
    expect([req.method, req.url, req.headers.authorization]).toEqual(['PUT', `${path}/${alert.id}`, 'Bearer syt_room_bot']);
    expect(JSON.parse(req.body)).toEqual({ msgtype: 'm.text', body: 'Croom: Salle Écoute has been offline for 5 minutes.' });
  });

  it('slack-compatible: {"text": …} and nothing else', async () => {
    await deliver(settings('slack-compatible', '/services/T0/B0/x'), alert);
    const [req] = hook.requests;
    expect([req.method, req.url, req.headers['content-type']]).toEqual(['POST', '/services/T0/B0/x', 'application/json']);
    expect(JSON.parse(req.body)).toEqual({ text: 'Croom: Salle Écoute has been offline for 5 minutes.' });
  });

  it('does not follow a redirect, and does not try again after one', async () => {
    for (const status of [301, 302, 307, 308]) {
      hook.requests.length = 0;
      hook.statuses = [status];
      hook.location = `${hook.base}/elsewhere`;
      expect(await deliver(settings('json', '/hook', 'tk_secret'), alert)).toEqual({
        ok: false, retry: false, why: `it answered ${status}; the dashboard does not follow redirects`,
      });
      expect(hook.requests.map((req) => req.url)).toEqual(['/hook']); // nothing went to /elsewhere
    }
  });

  it('is tried again after a 429, a 5xx or no answer, and not after another 4xx', async () => {
    hook.statuses = [503, 429, 404, 401];
    const outcomes = [];
    for (let n = 0; n < 4; n++) outcomes.push(await deliver(settings('json'), alert));
    expect(outcomes).toEqual([
      { ok: false, retry: true, why: 'it answered 503' },
      { ok: false, retry: true, why: 'it answered 429' },
      { ok: false, retry: false, why: 'it answered 404' },
      { ok: false, retry: false, why: 'it answered 401' },
    ]);
    await hook.stop();
    const unreachable = await deliver(settings('json', '/secret-path'), alert);
    expect(unreachable).toMatchObject({ ok: false, retry: true });
    expect(unreachable.why).toMatch(/^it could not be reached \(\w+\)$/);
    expect(unreachable.why).not.toContain('secret-path');
    hook = new Webhook();
    await hook.start();
  });
});

describe('when a room is reported', () => {
  const settings: AlertSettings = { url: URL_WITH_SECRET, format: 'json', token: null, offlineAfterMs: 5 * MINUTE };
  let sent: Alert[];
  let outcomes: Outcome[];
  let names: Map<string, string>;
  let alerts: RoomAlerts;

  const make = () =>
    new RoomAlerts(settings, {
      nameOf: async (id) => names.get(id) ?? null,
      send: async (alert) => {
        sent.push(alert);
        return outcomes.shift() ?? { ok: true, retry: false, why: '200' };
      },
    });
  const words = () => sent.map(alertText);
  const wait = (ms: number) => jest.advanceTimersByTimeAsync(ms);

  beforeEach(() => {
    jest.useFakeTimers({ now: new Date('2026-12-07T09:00:00Z') });
    sent = [];
    outcomes = [];
    names = new Map([['r7', 'Room 7'], ['board', 'Board']]);
    alerts = make();
    logger.error.mockClear();
    logger.warn.mockClear();
  });

  afterEach(() => {
    alerts.stop();
    jest.useRealTimers();
  });

  it('goes offline after the minutes, and back once it has stayed a minute; each once', async () => {
    alerts.online('r7');
    alerts.offline('r7');
    await wait(5 * MINUTE - 1);
    expect(sent).toEqual([]);
    await wait(1);
    expect(words()).toEqual(['Croom: Room 7 has been offline for 5 minutes.']);
    expect(sent[0]).toMatchObject({ event: 'room_offline', offlineSince: new Date('2026-12-07T09:00:00Z'), at: new Date('2026-12-07T09:05:00Z') });
    await wait(30 * MINUTE);
    expect(sent).toHaveLength(1);
    alerts.online('r7'); // at 09:35
    await wait(BACK_AFTER_MS - 1);
    expect(sent).toHaveLength(1);
    await wait(1);
    expect(words()[1]).toBe('Croom: Room 7 is back online after 36 minutes.');
    expect(sent[1].event).toBe('room_online');
    await wait(60 * MINUTE);
    expect(sent).toHaveLength(2);
  });

  it('sends nothing for an outage shorter than the minutes', async () => {
    alerts.online('r7');
    alerts.offline('r7');
    await wait(4 * MINUTE);
    alerts.online('r7');
    await wait(BACK_AFTER_MS);
    await wait(60 * MINUTE);
    expect(sent).toEqual([]);
  });

  it('counts a room that drops again and again from its first drop: a return of less than a minute does not restart the count', async () => {
    alerts.offline('r7');
    for (let n = 0; n < 4; n++) {
      await wait(MINUTE);
      alerts.online('r7');
      await wait(30_000);
      alerts.offline('r7');
    }
    // connected for no more than 30 seconds at a time: reported 5 minutes after the first drop, as if it had stayed away
    expect(words()).toEqual(['Croom: Room 7 has been offline for 5 minutes.']);
    alerts.online('r7');
    await wait(20_000);
    alerts.offline('r7'); // not a minute: not back
    await wait(MINUTE);
    expect(sent).toHaveLength(1);
    alerts.online('r7');
    await wait(BACK_AFTER_MS);
    expect(words()[1]).toBe('Croom: Room 7 is back online after 8 minutes.');
  });

  it('gives a room seen just before the start the rest of its minutes, and announces the return of a room seen long before', async () => {
    const now = Date.now();
    alerts.start([
      { id: 'r7', lastSeen: new Date(now - 2 * MINUTE) },
      { id: 'board', lastSeen: new Date(now - 3 * 60 * MINUTE) },
    ]);
    await wait(3 * MINUTE - 1);
    expect(sent).toEqual([]);
    await wait(1);
    expect(words()).toEqual(['Croom: Room 7 has been offline for 5 minutes.']);
    alerts.online('board');
    await wait(BACK_AFTER_MS);
    expect(words()[1]).toBe('Croom: Board is back online after 3 hours.');
  });

  it('lets a room seen just before the start come back without a word', async () => {
    alerts.start([{ id: 'r7', lastSeen: new Date(Date.now() - 30_000) }]);
    await wait(20_000);
    alerts.online('r7');
    await wait(60 * MINUTE);
    expect(sent).toEqual([]);
  });

  it('sends nothing of a room removed from the dashboard meanwhile', async () => {
    alerts.offline('r7');
    names.delete('r7');
    await wait(10 * MINUTE);
    expect(sent).toEqual([]);
  });

  it('tries a message again after 10 seconds, 1 minute and 5 minutes, and then gives up, in the log', async () => {
    const busy: Outcome = { ok: false, retry: true, why: 'it answered 503' };
    outcomes = [busy, busy, busy, busy];
    expect(RETRY_DELAYS_MS).toEqual([10_000, 60_000, 300_000]);
    alerts.offline('r7');
    await wait(5 * MINUTE);
    expect(sent).toHaveLength(1);
    await wait(10_000);
    expect(sent).toHaveLength(2);
    await wait(60_000);
    expect(sent).toHaveLength(3);
    await wait(300_000);
    expect(sent).toHaveLength(4);
    await wait(60 * MINUTE);
    expect(sent).toHaveLength(4);
    expect(new Set(sent.map((alert) => alert.id)).size).toBe(1); // one message: Matrix takes the retries as one
    expect(logger.error).toHaveBeenCalledWith('The alert webhook did not take room_offline of room r7 after 4 tries: it answered 503');
    expect(JSON.stringify([logger.error.mock.calls, logger.warn.mock.calls])).not.toContain('secret-part');
  });

  it('does not try again when the webhook refuses, and a message that goes through on a retry is sent once', async () => {
    outcomes = [{ ok: false, retry: false, why: 'it answered 404' }];
    alerts.offline('r7');
    await wait(5 * MINUTE);
    expect(sent).toHaveLength(1);
    expect(logger.error.mock.calls[0][0]).toContain('The alert webhook refused room_offline of room r7: it answered 404');
    outcomes = [{ ok: false, retry: true, why: 'it could not be reached (ECONNREFUSED)' }];
    alerts.online('r7');
    await wait(BACK_AFTER_MS);
    await wait(10_000);
    expect(sent.map((alert) => alert.event)).toEqual(['room_offline', 'room_online', 'room_online']);
    await wait(60 * MINUTE);
    expect(sent).toHaveLength(3);
  });

  it('sends one message at a time, in order, and drops the oldest beyond 100 waiting', async () => {
    let release: (outcome: Outcome) => void = () => undefined;
    const order: string[] = [];
    alerts.stop();
    alerts = new RoomAlerts(settings, {
      nameOf: async (id) => id,
      send: (alert) => {
        order.push(alert.room);
        return new Promise((resolve) => (release = resolve));
      },
    });
    const ids = Array.from({ length: MAX_QUEUED + 3 }, (_, n) => `room-${n}`);
    ids.forEach((id) => alerts.offline(id));
    await wait(5 * MINUTE);
    expect(order).toEqual(['room-0']); // the first is out; the next wait for it
    for (let n = 0; n < 5; n++) {
      release({ ok: true, retry: false, why: '200' });
      await wait(0);
    }
    // room-0 was taken before the queue filled; of the 102 that waited, the two oldest (room-1, room-2) were dropped
    expect(order).toEqual(['room-0', 'room-3', 'room-4', 'room-5', 'room-6', 'room-7']);
    expect(logger.warn).toHaveBeenCalledWith(`More than ${MAX_QUEUED} alerts wait for the webhook: the oldest (room_offline of room-1) is dropped`);
  });

  it('starts from the rooms in the database and listens to the WebSocket', async () => {
    const devices = fakeDevices();
    try {
      const now = Date.now();
      const room = devices.add({ roomName: 'Room 7', status: 'offline', lastSeen: new Date(now - MINUTE) });
      devices.add({ roomName: 'Token only', status: 'provisioning', lastSeen: new Date(now) });
      let listener: (deviceId: string, online: boolean) => void = () => undefined;
      expect(await startRoomAlerts(null, { onPresence: () => undefined })).toBeNull();
      const started = await startRoomAlerts(settings, { onPresence: (l) => (listener = l) });
      try {
        // nothing is sent here: the webhook would be the real one, so the room comes back in time
        await wait(2 * MINUTE);
        listener(room.id, true);
        await wait(BACK_AFTER_MS);
        await wait(60 * MINUTE);
        expect(logger.error).not.toHaveBeenCalled();
        expect((started as any).rooms.size).toBe(1); // the token waiting for a room is not watched
      } finally {
        started?.stop();
      }
    } finally {
      devices.restore();
    }
  });
});
