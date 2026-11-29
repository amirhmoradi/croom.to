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
  WebSocketServer,
} from '../websocket/server';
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
  expect(await room.next()).toEqual({ type: 'auth_success', payload: { deviceId: device.row.id, config: {} } });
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
    expect(await room.next()).toEqual({ type: 'auth_success', payload: { deviceId: device.row.id, config: { greeting: 'hello' } } });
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
