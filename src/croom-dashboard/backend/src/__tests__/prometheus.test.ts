import { mkdtempSync, readFileSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import { createApp } from '../app';
import { Op } from 'sequelize';
import { Metrics } from '../models';
import { CONTENT_TYPE, escapeLabel, exposition, METRIC_NAMES, RoomSample, sameToken } from '../services/prometheus';
import { DeviceGateway } from '../websocket/server';
import { fakeDevices, FakeDevices } from './fakeDevices';
import { request, withServer } from './http';

jest.mock('../services/logger', () => ({
  oneLine: (value: unknown) => String(value),
  logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn(), http: jest.fn() },
}));
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { logger } = require('../services/logger');

const TOKEN = 'a3f1c9e07b2d4856a3f1c9e07b2d4856ffee';
const REPO = path.resolve(__dirname, '../../../../..');

/** A gateway with these rooms connected, and these of them reporting their devices. */
function gatewayOf(connected: string[], reporting: string[] = []): DeviceGateway {
  return {
    command: async () => ({ success: true }),
    disconnect: () => undefined,
    isConnected: (id) => connected.includes(id),
    reportsDevices: (id) => reporting.includes(id),
  };
}

const sample = (values: Partial<RoomSample> = {}): RoomSample => ({
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Room 7',
  online: true,
  lastSeen: new Date(1_000_000),
  inMeeting: false,
  devicesNotSeen: null,
  devicesUpdateFailed: null,
  ...values,
});

describe('the exposition', () => {
  it('is a gauge of each, with a help line, rooms counted, and a line per room by its id and name', () => {
    const text = exposition(
      [
        sample({ inMeeting: true, devicesNotSeen: 1, devicesUpdateFailed: 0 }),
        sample({ id: '22222222-2222-4222-8222-222222222222', name: 'Board', online: false, lastSeen: new Date(940_000) }),
      ],
      1_030_000
    );
    for (const name of METRIC_NAMES) {
      expect(text).toContain(`# HELP ${name} `);
      expect(text).toContain(`# TYPE ${name} gauge\n`);
    }
    expect(text).toContain('\ncroom_rooms 2\n');
    expect(text).toContain('\ncroom_rooms_online 1\n');
    const room7 = 'room_id="11111111-1111-4111-8111-111111111111",room="Room 7"';
    const board = 'room_id="22222222-2222-4222-8222-222222222222",room="Board"';
    expect(text).toContain(`croom_room_online{${room7}} 1\n`);
    expect(text).toContain(`croom_room_online{${board}} 0\n`);
    expect(text).toContain(`croom_room_last_checkin_age_seconds{${room7}} 30\n`);
    expect(text).toContain(`croom_room_last_checkin_age_seconds{${board}} 90\n`);
    expect(text).toContain(`croom_room_in_meeting{${room7}} 1\n`);
    expect(text).toContain(`croom_room_in_meeting{${board}} 0\n`);
    // only for a room that reports its devices
    expect(text).toContain(`croom_room_devices_not_seen{${room7}} 1\n`);
    expect(text).toContain(`croom_room_devices_update_failed{${room7}} 0\n`);
    expect(text).not.toContain(`croom_room_devices_not_seen{${board}}`);
    expect(text.endsWith('\n')).toBe(true);
    // every line is a comment or a sample of the text format
    for (const line of text.trimEnd().split('\n')) {
      expect(line).toMatch(/^(# (HELP|TYPE) croom_\w+ .+|croom_\w+(\{room_id="[^"]*",room="(?:[^"\\]|\\.)*"\})? \d+)$/);
    }
  });

  it("escapes a room's name, so that a quote or a line break cannot make a line of its own", () => {
    expect(escapeLabel('A "big" room\\\nnext')).toBe('A \\"big\\" room\\\\\\nnext');
    const text = exposition([sample({ name: 'x"} 1\ncroom_rooms 99' })], 1_000_000);
    expect(text.match(/^croom_rooms /gm)).toHaveLength(1);
    expect(text).toContain('room="x\\"} 1\\ncroom_rooms 99"');
  });

  it('compares the token in constant time, whatever the length given', () => {
    expect(sameToken(TOKEN, TOKEN)).toBe(true);
    expect(sameToken('', TOKEN)).toBe(false);
    expect(sameToken(TOKEN + 'x', TOKEN)).toBe(false);
    expect(sameToken(TOKEN.slice(0, -1), TOKEN)).toBe(false);
  });
});

describe('GET /metrics', () => {
  let devices: FakeDevices;
  let events: Array<{ deviceId: string; type: string; timestamp: Date }>;

  beforeEach(() => {
    devices = fakeDevices();
    events = [];
    // newest first, as the query asks
    jest.spyOn(Metrics, 'findAll').mockImplementation((async () =>
      [...events].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())) as any);
    logger.error.mockClear();
  });

  afterEach(() => {
    devices.restore();
    jest.restoreAllMocks();
  });

  it('is not there without METRICS_TOKEN: 404, as an unknown path', async () => {
    await withServer(createApp({}), async (base) => {
      const res = await request(base + '/metrics', { headers: { authorization: `Bearer ${TOKEN}` } });
      expect(res.status).toBe(404);
      expect(res.json()).toEqual({ error: 'Not found' });
    });
  });

  it('stays off with a token too short or a placeholder, and says so in the log', async () => {
    for (const token of ['short-token', 'REPLACE_WITH_A_LONG_RANDOM_STRING_FOR_PROMETHEUS']) {
      await withServer(createApp({ METRICS_TOKEN: token }), async (base) => {
        expect((await request(base + '/metrics', { headers: { authorization: `Bearer ${token}` } })).status).toBe(404);
      });
    }
    expect(logger.error.mock.calls.map((call: unknown[]) => call[0])).toEqual([
      'METRICS_TOKEN is shorter than 32 characters, so /metrics stays off: use 32 or more random characters (openssl rand -hex 32)',
      'METRICS_TOKEN is still a placeholder, so /metrics stays off: use 32 or more random characters (openssl rand -hex 32)',
    ]);
  });

  it('is a 404 too where the web app is served, as Compose serves it, for a client that takes anything', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'webapp-'));
    writeFileSync(path.join(dir, 'index.html'), '<!doctype html><title>Croom</title>');
    for (const env of [{ STATIC_DIR: dir }, { STATIC_DIR: dir, METRICS_TOKEN: 'short-token' }]) {
      await withServer(createApp(env), async (base) => {
        for (const accept of ['*/*', 'text/html', 'application/openmetrics-text;version=1.0.0,text/plain;version=0.0.4;q=0.5,*/*;q=0.1']) {
          const res = await request(base + '/metrics', { headers: { accept } });
          expect([accept, res.status]).toEqual([accept, 404]);
          expect(res.text).not.toContain('<title>Croom</title>');
        }
        expect((await request(base + '/rooms', { headers: { accept: 'text/html' } })).text).toContain('<title>Croom</title>'); // the app is there
      });
    }
  });

  it('reads the Authorization header in linear time: many spaces do not hold it up', async () => {
    await withServer(createApp({ METRICS_TOKEN: TOKEN }, gatewayOf([])), async (base) => {
      const started = Date.now();
      for (const header of ['Bearer ' + ' '.repeat(10_000) + 'x', 'bearer' + ' \t'.repeat(5_000), 'Bearer   ' + TOKEN + ' '.repeat(5_000) + 'x']) {
        expect((await request(base + '/metrics', { headers: { authorization: header } })).status).toBe(401);
      }
      expect(Date.now() - started).toBeLessThan(1_000);
      // spaces around the token are still taken
      expect((await request(base + '/metrics', { headers: { authorization: `Bearer   ${TOKEN}  ` } })).status).toBe(200);
    });
  });

  it('asks for the bearer token, and refuses another', async () => {
    await withServer(createApp({ METRICS_TOKEN: TOKEN }, gatewayOf([])), async (base) => {
      for (const headers of [{} as Record<string, string>, { authorization: `Bearer ${TOKEN}x` }, { authorization: `Basic ${TOKEN}` }, { authorization: TOKEN }]) {
        const res = await request(base + '/metrics', { headers });
        expect(res.status).toBe(401);
        expect(res.headers['www-authenticate']).toBe('Bearer realm="croom-metrics"');
        expect(res.text).not.toContain('croom_');
      }
    });
  });

  it('gives the rooms as they are: connected by the WebSocket, in a meeting, their devices; no token waiting for a room', async () => {
    const now = Date.now();
    const room7 = devices.add({ roomName: 'Room 7', status: 'online', lastSeen: new Date(now - 20_000) });
    const board = devices.add({ roomName: 'Board', status: 'offline', lastSeen: new Date(now - 3_600_000) });
    const lobby = devices.add({ roomName: 'Lobby', status: 'online', lastSeen: new Date(now - 5_000) });
    devices.add({ roomName: 'Not yet enrolled', status: 'provisioning' });
    room7.roomDevices = {
      reportedAt: new Date(now).toISOString(),
      devices: [
        { id: 'a'.repeat(16), kind: 'sign', name: 'door', state: 'joined', online: false, lastSeen: new Date(now - 600_000).toISOString(),
          version: '7', versionName: '3.0', cannot: [], update: { state: 'failed', at: null } },
      ],
      refused: 0,
      more: 0,
    };
    events.push(
      { deviceId: room7.id, type: 'meeting_joined', timestamp: new Date(now - 600_000) },
      { deviceId: lobby.id, type: 'meeting_joined', timestamp: new Date(now - 900_000) },
      { deviceId: lobby.id, type: 'meeting_left', timestamp: new Date(now - 300_000) },
      { deviceId: board.id, type: 'meeting_joined', timestamp: new Date(now - 60_000) } // offline: not in a meeting now
    );
    await withServer(createApp({ METRICS_TOKEN: TOKEN }, gatewayOf([room7.id, lobby.id], [room7.id])), async (base) => {
      const res = await request(base + '/metrics', { headers: { authorization: `Bearer ${TOKEN}` } });
      expect(res.status).toBe(200);
      expect(res.headers['content-type']).toBe(CONTENT_TYPE);
      const value = (metric: string, room: { id: string; roomName: string }) =>
        new RegExp(`^${metric}\\{room_id="${room.id}",room="${room.roomName}"\\} (\\d+)$`, 'm').exec(res.text)?.[1];
      expect(res.text).toContain('\ncroom_rooms 3\n');
      expect(res.text).toContain('\ncroom_rooms_online 2\n');
      expect([room7, board, lobby].map((r) => value('croom_room_online', r))).toEqual(['1', '0', '1']);
      expect([room7, board, lobby].map((r) => value('croom_room_in_meeting', r))).toEqual(['1', '0', '0']);
      expect(Number(value('croom_room_last_checkin_age_seconds', board))).toBeGreaterThanOrEqual(3600);
      expect([value('croom_room_devices_not_seen', room7), value('croom_room_devices_update_failed', room7)]).toEqual(['1', '1']);
      expect(value('croom_room_devices_not_seen', board)).toBeUndefined();
      expect(res.text).not.toContain('Not yet enrolled');
    });
    // the meeting events asked for are the past day's, of the two kinds
    const where = (Metrics.findAll as jest.Mock).mock.calls[0][0].where;
    expect(where.type[Op.in]).toEqual(['meeting_joined', 'meeting_left']);
    expect(Date.now() - (where.timestamp[Op.gte] as Date).getTime()).toBeLessThan(24 * 3600_000 + 60_000);
  });

  it('is outside the API and its sign-in, with a rate limit of its own, and before the web app', async () => {
    const app = readFileSync(path.join(__dirname, '..', 'app.ts'), 'utf8');
    expect(app.indexOf("app.get('/metrics', generalLimiter(), prometheus)")).toBeLessThan(app.indexOf("app.use('/api', apiLimiter)"));
    expect(app.indexOf("app.get('/metrics'")).toBeLessThan(app.indexOf('serveWebApp(app, webApp)'));
    await withServer(createApp({ METRICS_TOKEN: TOKEN }, gatewayOf([])), async (base) => {
      const res = await request(base + '/metrics', { headers: { authorization: `Bearer ${TOKEN}` } });
      expect(res.headers['ratelimit-policy']).toBe('600;w=60');
    });
  });
});

describe('the Grafana board and the scrape example', () => {
  const board = JSON.parse(readFileSync(path.join(REPO, 'deploy/dashboard/grafana/croom-rooms.json'), 'utf8'));
  const scrape = readFileSync(path.join(REPO, 'deploy/dashboard/prometheus/scrape-croom.yml'), 'utf8');

  it('name only metrics that /metrics gives', () => {
    const expressions: string[] = board.panels.flatMap((panel: any) => (panel.targets || []).map((target: any) => target.expr));
    expect(expressions.length).toBeGreaterThanOrEqual(6);
    const named = new Set(expressions.flatMap((expr) => expr.match(/\bcroom_\w+/g) || []));
    expect([...named].filter((name) => !METRIC_NAMES.includes(name))).toEqual([]);
    expect(named).toEqual(new Set(METRIC_NAMES));
  });

  it('ask for a Prometheus data source, and the board uses no plugin of its own', () => {
    expect(board.templating.list.find((v: any) => v.type === 'datasource')).toMatchObject({ name: 'datasource', query: 'prometheus' });
    for (const panel of board.panels) {
      expect(['stat', 'timeseries', 'table', 'state-timeline', 'row']).toContain(panel.type);
      if (panel.type !== 'row') expect(panel.datasource).toEqual({ type: 'prometheus', uid: '${datasource}' });
    }
    expect(board.title).toBe('Croom rooms');
  });

  it('scrapes /metrics with the token from a file', () => {
    expect(scrape).toContain('metrics_path: /metrics');
    expect(scrape).toMatch(/authorization:\n\s+type: Bearer\n\s+credentials_file: \S+/);
    expect(scrape).not.toMatch(/credentials: /);
  });
});
