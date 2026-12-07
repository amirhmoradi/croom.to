import { createServer, Server } from 'http';
import { AddressInfo } from 'net';
import WebSocket from 'ws';
import { createSecret, hashSecret } from '../services/deviceCredentials';
import {
  AUTH_TIMEOUT_MS,
  COMMAND_TIMEOUT_MS,
  CommandError,
  ENROL_AGAIN,
  HEARTBEAT_TIMEOUT_MS,
  MAX_MESSAGE_BYTES,
  POLICY_VIOLATION,
  ROOM_DEVICES_MIN_INTERVAL_MS,
  ROOM_DEVICES_TOO_OFTEN,
  WebSocketServer,
} from '../websocket/server';
import { MAX_ROOM_DEVICES } from '../services/roomDevices';
import { fakeDevices, FakeDevices, Row } from './fakeDevices';

jest.mock('../services/logger', () => ({
  oneLine: (value: unknown) => String(value).replace(/\n|\r/g, ''),
  logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn(), http: jest.fn() },
}));

/** A room's end of the socket: what it was sent, in order, and how it was closed. */
class Room {
  readonly ws: WebSocket;
  private received: any[] = [];
  private waiting: Array<(message: any) => void> = [];
  readonly closed: Promise<{ code: number; reason: string }>;

  constructor(url: string) {
    this.ws = new WebSocket(url);
    this.ws.on('message', (data) => {
      const message = JSON.parse(data.toString());
      const waiter = this.waiting.shift();
      if (waiter) waiter(message);
      else this.received.push(message);
    });
    this.closed = new Promise((resolve) => this.ws.on('close', (code, reason) => resolve({ code, reason: reason.toString() })));
    this.ws.on('error', () => {});
  }

  /** The next message the dashboard sent. */
  next(): Promise<any> {
    const message = this.received.shift();
    return message ? Promise.resolve(message) : new Promise((resolve) => this.waiting.push(resolve));
  }

  send(type: string, payload: object = {}): void {
    this.ws.send(JSON.stringify({ type, payload }));
  }

  get nothingMore(): boolean {
    return this.received.length === 0;
  }
}

let devices: FakeDevices;
let server: Server;
let gateway: WebSocketServer;
let url: string;
let rooms: Room[];

/** A room that has enrolled: its row, and the key only the room has. */
function enrolled(values: Partial<Row> = {}): { row: Row; key: string } {
  const key = createSecret();
  return { row: devices.add({ status: 'offline', deviceKeyHash: hashSecret(key), ...values }), key };
}

async function connect(): Promise<Room> {
  const room = new Room(url);
  rooms.push(room);
  expect(await room.next()).toEqual({ type: 'welcome', payload: { message: 'Connected to Croom Dashboard', authenticateWithinSeconds: 10 } });
  return room;
}

async function authenticated(device: { row: Row; key: string }): Promise<Room> {
  const room = await connect();
  room.send('auth', { deviceId: device.row.id, deviceKey: device.key });
  expect(await room.next()).toEqual({ type: 'auth_success', payload: { deviceId: device.row.id, config: {}, accepts: ['room_devices'] } });
  return room;
}

/** Let the server finish what it was sent: the socket's turn, then the handler's. Real I/O, so real turns of the loop. */
async function settle(): Promise<void> {
  for (let turn = 0; turn < 25; turn++) await new Promise((resolve) => setImmediate(resolve));
}

async function refused(room: Room, code: string) {
  const reply = await room.next();
  expect(reply.type).toBe('auth_error');
  expect(reply.payload.code).toBe(code);
  expect(await room.closed).toEqual({ code: POLICY_VIOLATION, reason: code });
  return reply.payload.message as string;
}

beforeEach(async () => {
  // The 10 seconds are counted by a clock the test moves; sockets and promises run as they are.
  jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask', 'performance'] });
  devices = fakeDevices();
  rooms = [];
  server = createServer();
  gateway = new WebSocketServer(server);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  url = `ws://127.0.0.1:${(server.address() as AddressInfo).port}/ws`;
});

afterEach(async () => {
  rooms.forEach((room) => room.ws.terminate());
  gateway.close();
  await new Promise<void>((resolve) => server.close(() => resolve()));
  devices.restore();
  jest.useRealTimers();
});

describe('authentication', () => {
  it('takes the device key and puts the room online', async () => {
    const device = enrolled({ config: { greeting: 'hello' } });
    const room = await connect();
    room.send('auth', { deviceId: device.row.id, deviceKey: device.key });
    // `accepts` names what this dashboard takes beyond the first protocol: a room sends its list of devices only when it is named.
    expect(await room.next()).toEqual({
      type: 'auth_success',
      payload: { deviceId: device.row.id, config: { greeting: 'hello' }, accepts: ['room_devices'] },
    });
    expect(device.row.status).toBe('online');
    expect(gateway.isConnected(device.row.id)).toBe(true);
    // Authenticated in time, it is not closed when the 10 seconds are over.
    await jest.advanceTimersByTimeAsync(AUTH_TIMEOUT_MS * 2);
    await settle();
    expect(room.ws.readyState).toBe(WebSocket.OPEN);
    expect(room.nothingMore).toBe(true);
  });

  it('refuses a wrong key, and says no more than that', async () => {
    const device = enrolled();
    const other = enrolled();
    for (const deviceKey of [createSecret(), other.key, device.row.deviceKeyHash, device.key.toUpperCase(), device.key + '0']) {
      const room = await connect();
      room.send('auth', { deviceId: device.row.id, deviceKey });
      const words = await refused(room, 'invalid_credentials');
      expect(words).toContain("enrol it again with a new token from the dashboard's Provisioning page");
    }
    // The same answer for a room the dashboard has never heard of: nothing tells the two apart.
    const stranger = await connect();
    stranger.send('auth', { deviceId: '6d0e3a52-9c1f-4a77-8a44-0f2b6c1d9e10', deviceKey: device.key });
    await refused(stranger, 'invalid_credentials');
    const noId = await connect();
    noId.send('auth', { deviceId: "' OR 1=1 --", deviceKey: device.key });
    await refused(noId, 'invalid_credentials');

    expect(device.row.status).toBe('offline');
    expect(gateway.getConnectedCount()).toBe(0);
  });

  it('closes a connection that has not authenticated within 10 seconds', async () => {
    expect(AUTH_TIMEOUT_MS).toBe(10_000);
    const room = await connect();
    await jest.advanceTimersByTimeAsync(AUTH_TIMEOUT_MS - 1);
    await settle();
    expect(room.ws.readyState).toBe(WebSocket.OPEN);
    expect(room.nothingMore).toBe(true);
    await jest.advanceTimersByTimeAsync(1);
    const words = await refused(room, 'auth_timeout');
    expect(words).toContain('within 10 seconds');
  });

  it("refuses the old handshake, an id with no key, in words that say to enrol again", async () => {
    const device = enrolled();
    const room = await connect();
    room.send('auth', { deviceId: device.row.id }); // what every room sent before device keys
    const words = await refused(room, 'enrol_again');
    expect(words).toBe(ENROL_AGAIN);
    expect(words).toContain("enrol the room again with a new token from the dashboard's Provisioning page");
    expect(words).toContain("Update the room's software");
    // It never falls back to letting the id in: the room is not online and nothing it sends is read.
    expect(device.row.status).toBe('offline');
    expect(gateway.isConnected(device.row.id)).toBe(false);
  });

  it('tells a room that was enrolled before device keys the same, whatever it sends as a key', async () => {
    const old = devices.add({ status: 'offline', deviceKeyHash: null }); // as the database upgrade leaves it
    for (const payload of [{ deviceId: old.id }, { deviceId: old.id, deviceKey: '' }, { deviceId: old.id, deviceKey: createSecret() }]) {
      const room = await connect();
      room.send('auth', payload);
      expect(await refused(room, 'enrol_again')).toBe(ENROL_AGAIN);
    }
    expect(old.status).toBe('offline');
  });

  it('reads nothing before authentication: the first message that is not auth closes the connection', async () => {
    const device = enrolled();
    for (const send of [
      (room: Room) => room.send('metrics', { deviceId: device.row.id, type: 'occupancy', data: { count: 9 } }),
      (room: Room) => room.send('status', { deviceId: device.row.id, status: 'error' }),
      (room: Room) => room.send('heartbeat', { deviceId: device.row.id }),
      (room: Room) => room.send('command_result', { requestId: 'x', success: true }),
      (room: Room) => room.ws.send('not json'),
    ]) {
      const room = await connect();
      send(room);
      await refused(room, 'auth_required');
    }
    expect(devices.metrics).toEqual([]);
    expect(device.row.status).toBe('offline');
  });

  it('gives a refused connection no second try, and reads nothing sent after the refusal', async () => {
    const device = enrolled();
    const room = await connect();
    room.send('auth', { deviceId: device.row.id, deviceKey: createSecret() });
    room.send('auth', { deviceId: device.row.id, deviceKey: device.key });
    room.send('metrics', { type: 'occupancy', data: { count: 1 } });
    await refused(room, 'invalid_credentials');
    await settle();
    expect(devices.metrics).toEqual([]);
    expect(device.row.status).toBe('offline');
  });

  it('does not leave a room online that hung up while it was being let in', async () => {
    const device = enrolled();
    // The database takes its time to record "online"; the room is gone before it has.
    let recorded = () => {};
    let asked = () => {};
    const waiting = new Promise<void>((resolve) => (recorded = resolve));
    const reached = new Promise<void>((resolve) => (asked = resolve));
    const update = device.row.update.bind(device.row);
    device.row.update = async (values) => {
      asked();
      await waiting;
      return update(values);
    };
    const room = await connect();
    room.send('auth', { deviceId: device.row.id, deviceKey: device.key });
    await reached;
    room.ws.terminate();
    await room.closed;
    await settle();
    recorded();
    await settle();
    expect(gateway.getConnectedCount()).toBe(0);
    expect(gateway.isConnected(device.row.id)).toBe(false);
    expect(device.row.status).toBe('offline');
  });

  it('lets the newest connection of a room hold it, and the one it replaced does not take the room offline', async () => {
    const device = enrolled();
    const first = await authenticated(device);
    const second = await authenticated(device);
    expect(await first.closed).toEqual({ code: POLICY_VIOLATION, reason: 'replaced' });
    await settle();
    expect(device.row.status).toBe('online');
    expect(gateway.getConnectedCount()).toBe(1);
    second.ws.close();
    await second.closed;
    await settle();
    expect(device.row.status).toBe('offline');
    expect(gateway.getConnectedCount()).toBe(0);
  });

  it('closes a connection that sends more than a message of the protocol could hold', async () => {
    const room = await authenticated(enrolled());
    room.send('metrics', { type: 'system', data: { blob: 'x'.repeat(MAX_MESSAGE_BYTES) } });
    expect((await room.closed).code).toBe(1009);
    expect(devices.metrics).toEqual([]);
  });
});

describe('what an authenticated room sends', () => {
  it('is written for the room that authenticated, whatever device the message names', async () => {
    const mine = enrolled({ roomName: 'Mine' });
    const theirs = enrolled({ roomName: 'Theirs', lastSeen: new Date(0) });
    const room = await authenticated(mine);

    room.send('metrics', { deviceId: theirs.row.id, type: 'occupancy', data: { count: 4 } });
    room.send('meeting_event', { deviceId: theirs.row.id, event: 'joined', meetingId: 'm1', platform: 'zoom' });
    room.send('status', { deviceId: theirs.row.id, status: 'error', message: 'camera unplugged' });
    room.send('heartbeat', { deviceId: theirs.row.id });
    await settle();

    expect(devices.metrics.map((m) => [m.deviceId, m.type, m.data])).toEqual([
      [mine.row.id, 'occupancy', { count: 4 }],
      [mine.row.id, 'meeting_joined', { meetingId: 'm1', platform: 'zoom' }],
    ]);
    expect(mine.row.status).toBe('error');
    // The other room is as it was: not its status, not when it was last seen.
    expect(theirs.row.status).toBe('offline');
    expect(theirs.row.lastSeen).toEqual(new Date(0));
    expect(room.nothingMore).toBe(true);
  });

  it('is refused when it is not a message of the protocol, and the connection stays', async () => {
    const device = enrolled();
    const room = await authenticated(device);
    room.send('status', { status: 'provisioning' });
    expect(await room.next()).toEqual({ type: 'error', payload: { message: 'Invalid status message' } });
    room.send('metrics', { type: 'x'.repeat(51), data: {} });
    expect(await room.next()).toEqual({ type: 'error', payload: { message: 'Invalid metrics message' } });
    room.send('metrics', { type: 'system', data: [1, 2] });
    expect(await room.next()).toEqual({ type: 'error', payload: { message: 'Invalid metrics message' } });
    room.send('meeting_event', { event: 'exploded', meetingId: 'm', platform: 'zoom' });
    expect(await room.next()).toEqual({ type: 'error', payload: { message: 'Invalid meeting_event message' } });
    room.ws.send('{"type": 5}');
    expect(await room.next()).toEqual({ type: 'error', payload: { message: 'Invalid message' } });
    room.send('something_new');
    room.send('metrics', { type: 'system', data: { cpu: 3 } });
    await settle();
    expect(devices.metrics.map((m) => m.type)).toEqual(['system']);
    expect(device.row.status).toBe('online');
  });

  it('drops a room that has been silent for a minute', async () => {
    expect(HEARTBEAT_TIMEOUT_MS).toBe(60_000);
    const device = enrolled();
    const room = await authenticated(device);
    await jest.advanceTimersByTimeAsync(30_000);
    room.send('heartbeat');
    await settle();
    await jest.advanceTimersByTimeAsync(60_000);
    await settle();
    expect(room.ws.readyState).toBe(WebSocket.OPEN);
    await jest.advanceTimersByTimeAsync(60_000);
    await room.closed;
    await settle();
    expect(device.row.status).toBe('offline');
  });
});

describe('a command', () => {
  it('resolves with what the room acknowledged', async () => {
    const device = enrolled();
    const room = await authenticated(device);
    const answer = gateway.command(device.row.id, 'configure_room', { name: 'Board Room' });
    const command = await room.next();
    expect(command).toEqual({ type: 'command', payload: { requestId: expect.stringMatching(/^[0-9a-f-]{36}$/), command: 'configure_room', params: { name: 'Board Room' } } });
    room.send('command_result', { requestId: command.payload.requestId, success: true, data: { saved: ['room.name'], restart: true } });
    await expect(answer).resolves.toEqual({ success: true, data: { saved: ['room.name'], restart: true } });
  });

  it('resolves with the room\'s refusal, in the room\'s words', async () => {
    const device = enrolled();
    const room = await authenticated(device);
    const answer = gateway.command(device.row.id, 'configure_room', { name: '' });
    const command = await room.next();
    room.send('command_result', { requestId: command.payload.requestId, success: false, error: "Name can't be blank" });
    await expect(answer).resolves.toEqual({ success: false, error: "Name can't be blank" });
  });

  it('fails when the room does not acknowledge within 10 seconds, and a late answer counts for nothing', async () => {
    expect(COMMAND_TIMEOUT_MS).toBe(10_000);
    const device = enrolled();
    const room = await authenticated(device);
    const answer = gateway.command(device.row.id, 'get_status');
    const outcome = answer.then(
      (result) => ({ result }),
      (error) => ({ error })
    );
    const command = await room.next();
    await jest.advanceTimersByTimeAsync(COMMAND_TIMEOUT_MS - 1);
    await settle();
    await jest.advanceTimersByTimeAsync(1);
    const { error } = (await outcome) as { error: CommandError };
    expect(error).toBeInstanceOf(CommandError);
    expect([error.reason, error.message]).toEqual(['timeout', 'The room did not acknowledge within 10 seconds']);

    room.send('command_result', { requestId: command.payload.requestId, success: true });
    expect(await room.next()).toEqual({ type: 'error', payload: { message: 'Invalid command_result message' } });
  });

  it('fails at once for a room that is offline, and when the room hangs up before answering', async () => {
    const device = enrolled();
    await expect(gateway.command(device.row.id, 'get_status')).rejects.toMatchObject({ reason: 'offline', message: 'The room is offline' });

    const room = await authenticated(device);
    const answer = gateway.command(device.row.id, 'get_status');
    const outcome = answer.catch((error) => error);
    await room.next();
    room.ws.close();
    expect(await outcome).toMatchObject({ reason: 'disconnected' });
  });

  it('is answered only by the room it was sent to', async () => {
    const mine = enrolled();
    const theirs = enrolled();
    const room = await authenticated(mine);
    const other = await authenticated(theirs);
    const answer = gateway.command(mine.row.id, 'get_status');
    const command = await room.next();
    // Another room, authenticated as itself, answers with the id of a command it was never sent.
    other.send('command_result', { requestId: command.payload.requestId, success: true, data: { forged: true } });
    expect(await other.next()).toEqual({ type: 'error', payload: { message: 'Invalid command_result message' } });
    room.send('command_result', { requestId: command.payload.requestId, success: true, data: { room: 'mine' } });
    await expect(answer).resolves.toEqual({ success: true, data: { room: 'mine' } });
  });

  it('is not sent on after the dashboard disconnects the room: its key was replaced, or it was removed', async () => {
    const device = enrolled();
    const room = await authenticated(device);
    gateway.disconnect(device.row.id, 'enrolled again');
    expect(await room.closed).toEqual({ code: POLICY_VIOLATION, reason: 'enrolled again' });
    await settle();
    expect(device.row.status).toBe('offline');
    await expect(gateway.command(device.row.id, 'get_status')).rejects.toMatchObject({ reason: 'offline' });
  });
});

describe("a room's own devices", () => {
  const NOW = new Date('2026-11-29T10:00:00.000Z');
  const TOUCH = 'touch-0123456789abcdef';
  const SIGN = 'sign-0123456789abcdef';
  const touch = { id: TOUCH, kind: 'touch', name: 'room7-table', state: 'joined', online: true, seenSecondsAgo: 3, version: 'c'.repeat(40) };
  const sign = { id: SIGN, kind: 'sign', name: 'Room 7 door', state: 'joined', online: false, seenSecondsAgo: 400, version: '7', versionName: '3.0' };

  /** Past the 5 seconds a connection waits between two lists. */
  const later = async () => {
    await jest.advanceTimersByTimeAsync(ROOM_DEVICES_MIN_INTERVAL_MS);
  };

  beforeEach(() => {
    jest.setSystemTime(NOW);
  });

  it('are kept for the room that authenticated, whatever room the message names, with times by the dashboard\'s clock', async () => {
    const mine = enrolled({ roomName: 'Mine' });
    const theirs = enrolled({ roomName: 'Theirs' });
    const room = await authenticated(mine);
    room.send('room_devices', {
      deviceId: theirs.row.id,
      devices: [
        { ...touch, update: { state: 'pending', to: 'd'.repeat(40) } },
        { ...sign, cannot: ['update', 'camera'], update: { state: 'failed', secondsAgo: 60 } },
        { id: 'new-0123456789abcdef', kind: 'sign', name: '', state: 'waiting', online: true, seenSecondsAgo: 0, version: '8' },
      ],
      refused: 2,
    });
    await settle();
    expect(theirs.row.roomDevices).toBeNull();
    expect(mine.row.roomDevices).toEqual({
      reportedAt: '2026-11-29T10:00:00.000Z',
      refused: 2,
      more: 0,
      devices: [
        { id: TOUCH, kind: 'touch', name: 'room7-table', state: 'joined', online: true, lastSeen: '2026-11-29T09:59:57.000Z', version: 'c'.repeat(40),
          versionName: '', cannot: [], update: { state: 'pending', to: 'd'.repeat(40) } },
        { id: SIGN, kind: 'sign', name: 'Room 7 door', state: 'joined', online: false, lastSeen: '2026-11-29T09:53:20.000Z', version: '7',
          versionName: '3.0', cannot: ['update', 'camera'], update: { state: 'failed', at: '2026-11-29T09:59:00.000Z' } },
        { id: 'new-0123456789abcdef', kind: 'sign', name: '', state: 'waiting', online: true, lastSeen: '2026-11-29T10:00:00.000Z', version: '8',
          versionName: '', cannot: [], update: null },
      ],
    });
    expect(room.nothingMore).toBe(true);
  });

  it('are replaced whole by the next list: a device the room no longer names is gone', async () => {
    const device = enrolled();
    const room = await authenticated(device);
    room.send('room_devices', { devices: [touch, sign] });
    await settle();
    expect(device.row.roomDevices.devices.map((d: any) => d.id)).toEqual([TOUCH, SIGN]);
    await later();
    room.send('room_devices', { devices: [{ ...sign, online: true, seenSecondsAgo: 1 }] });
    await settle();
    expect(device.row.roomDevices.devices).toEqual([expect.objectContaining({ id: SIGN, online: true, lastSeen: '2026-11-29T10:00:04.000Z' })]);
    await later();
    room.send('room_devices', { devices: [] });
    await settle();
    expect(device.row.roomDevices).toEqual({ reportedAt: '2026-11-29T10:00:10.000Z', devices: [], refused: 0, more: 0 });
  });

  it('keep only what the dashboard shows: nothing else a room might send of a device is stored', async () => {
    const device = enrolled();
    const room = await authenticated(device);
    room.send('room_devices', {
      devices: [{ ...touch, token_hash: 'a'.repeat(64), address: '192.168.1.57', network: { ssid: 'Office', ip4: ['192.168.1.57'] }, job: { args: { password: 'hunter22' } } }],
      camera: { user: 'camera', password: 'hunter22' },
    });
    await settle();
    const kept = JSON.stringify(device.row.roomDevices);
    expect(device.row.roomDevices.devices).toHaveLength(1);
    for (const secret of ['a'.repeat(64), '192.168.1.57', 'Office', 'hunter22', 'camera', 'token', 'network', 'address']) {
      expect(kept).not.toContain(secret);
    }
  });

  it('are refused when the list is not one, and the list the dashboard had stays as it was', async () => {
    const device = enrolled();
    const room = await authenticated(device);
    room.send('room_devices', { devices: [touch] });
    await settle();
    const before = JSON.stringify(device.row.roomDevices);
    const many = Array.from({ length: MAX_ROOM_DEVICES + 1 }, (_, n) => ({ ...touch, id: `touch-${String(n).padStart(16, '0')}` }));
    for (const payload of [
      {},
      { devices: 'none' },
      { devices: many },
      { devices: [touch, touch] }, // one id twice
      { devices: [{ ...touch, id: 'short' }] },
      { devices: [{ ...touch, id: "' OR 1=1 -- 0123456789" }] },
      { devices: [{ ...touch, name: 'x'.repeat(65) }] },
      { devices: [{ ...touch, version: 'x'.repeat(65) }] },
      { devices: [{ ...touch, versionName: 7 }] },
      { devices: [{ ...touch, kind: 'Touch Pi <script>' }] },
      { devices: [{ ...touch, state: 'allowed' }] },
      { devices: [{ ...touch, online: 'yes' }] },
      { devices: [{ ...touch, seenSecondsAgo: -1 }] },
      { devices: [{ ...touch, seenSecondsAgo: 1.5 }] },
      { devices: [{ ...touch, seenSecondsAgo: '3' }] },
      { devices: [{ ...touch, cannot: { update: 'The door sign is not the device owner' } }] },
      { devices: [{ ...touch, cannot: Array.from({ length: 17 }, (_, n) => `thing_${n}`) }] },
      { devices: [{ ...touch, cannot: ['words with spaces'] }] },
      { devices: [{ ...touch, update: 'failed' }] },
      { devices: [{ ...touch, update: { state: 'exploded' } }] },
      { devices: [{ ...touch, update: { state: 'pending', to: 'x'.repeat(65) } }] },
      { devices: [{ ...touch, update: { state: 'failed', secondsAgo: 'now' } }] },
      { devices: [touch], refused: -1 },
      { devices: [touch], more: 'some' },
      { devices: [null] },
    ]) {
      await later();
      room.send('room_devices', payload);
      expect([payload, await room.next()]).toEqual([payload, { type: 'error', payload: { message: 'Invalid room_devices message' } }]);
    }
    expect(JSON.stringify(device.row.roomDevices)).toBe(before);
    // The connection is still the room's, and a list that is one is taken.
    await later();
    room.send('room_devices', { devices: Array.from({ length: MAX_ROOM_DEVICES }, (_, n) => ({ ...touch, id: `touch-${String(n).padStart(16, '0')}` })) });
    await settle();
    expect(device.row.roomDevices.devices).toHaveLength(MAX_ROOM_DEVICES);
    expect(room.nothingMore).toBe(true);
  });

  it('are taken once in 5 seconds from a connection: a list sent sooner is not kept, and the room is told', async () => {
    expect(ROOM_DEVICES_MIN_INTERVAL_MS).toBe(5_000);
    const device = enrolled();
    const room = await authenticated(device);
    room.send('room_devices', { devices: [touch] });
    room.send('room_devices', { devices: [] });
    expect(await room.next()).toEqual({ type: 'error', payload: { message: ROOM_DEVICES_TOO_OFTEN } });
    expect(ROOM_DEVICES_TOO_OFTEN).toBe('room_devices is taken once in 5 seconds: this one was not kept');
    expect(device.row.roomDevices.devices).toHaveLength(1);
    await jest.advanceTimersByTimeAsync(ROOM_DEVICES_MIN_INTERVAL_MS - 1);
    room.send('room_devices', { devices: [] });
    expect((await room.next()).type).toBe('error');
    await jest.advanceTimersByTimeAsync(1);
    room.send('room_devices', { devices: [] });
    await settle();
    expect(device.row.roomDevices.devices).toEqual([]);
    // A list that was refused for what it held does not make the next one wait.
    await later();
    room.send('room_devices', { devices: 'none' });
    expect(await room.next()).toEqual({ type: 'error', payload: { message: 'Invalid room_devices message' } });
    room.send('room_devices', { devices: [touch] });
    await settle();
    expect(device.row.roomDevices.devices).toHaveLength(1);
  });

  it('are not read before authentication, and a room that never sends a list has none', async () => {
    const device = enrolled();
    const stranger = await connect();
    stranger.send('room_devices', { deviceId: device.row.id, devices: [touch] });
    await refused(stranger, 'auth_required');
    // Room software from before the list: it authenticates, reports as it always did, and never names its devices.
    const room = await authenticated(device);
    room.send('status', { status: 'online' });
    room.send('heartbeat');
    await settle();
    expect(device.row.status).toBe('online');
    expect(device.row.roomDevices).toBeNull();
    expect([gateway.isConnected(device.row.id), gateway.reportsDevices(device.row.id)]).toEqual([true, false]);
    // Its list outlives the connection: it is what the room last said.
    room.send('room_devices', { devices: [sign] });
    await settle();
    expect(gateway.reportsDevices(device.row.id)).toBe(true);
    room.ws.close();
    await room.closed;
    await settle();
    expect(device.row.status).toBe('offline');
    expect(device.row.roomDevices.devices).toHaveLength(1);
    expect(gateway.reportsDevices(device.row.id)).toBe(false);
    // Back with software that does not send it (rolled back, say): connected, and the list is still the old one, not today's.
    const again = await authenticated(device);
    again.send('heartbeat');
    await settle();
    expect([gateway.isConnected(device.row.id), gateway.reportsDevices(device.row.id)]).toEqual([true, false]);
    again.send('room_devices', { devices: 'none' }); // nor does a list that was refused make it one that reports
    expect((await again.next()).type).toBe('error');
    expect(gateway.reportsDevices(device.row.id)).toBe(false);
  });
});

describe('presence, for the alerts', () => {
  it('says when a room has authenticated and when it is gone, and nothing for a refused or replaced connection', async () => {
    const heard: Array<[string, boolean]> = [];
    gateway.onPresence((deviceId, online) => heard.push([deviceId, online]));
    const device = enrolled();
    const stranger = await connect();
    stranger.send('auth', { deviceId: device.row.id, deviceKey: createSecret() });
    await refused(stranger, 'invalid_credentials');
    expect(heard).toEqual([]);

    const first = await authenticated(device);
    expect(heard).toEqual([[device.row.id, true]]);
    const second = await authenticated(device);
    await first.closed;
    await settle();
    expect(heard).toEqual([[device.row.id, true], [device.row.id, true]]); // the replaced one took nothing offline
    second.ws.close();
    await second.closed;
    await settle();
    expect(heard).toEqual([[device.row.id, true], [device.row.id, true], [device.row.id, false]]);
  });

  it('says a silent room is gone when the heartbeat runs out, and a listener that throws stops nothing', async () => {
    const heard: boolean[] = [];
    gateway.onPresence(() => {
      throw new Error('a broken listener');
    });
    gateway.onPresence((_, online) => heard.push(online));
    const device = enrolled();
    const room = await authenticated(device);
    await jest.advanceTimersByTimeAsync(2 * HEARTBEAT_TIMEOUT_MS);
    await room.closed;
    await settle();
    expect(heard).toEqual([true, false]);
    expect(device.row.status).toBe('offline');
  });
});
