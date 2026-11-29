import express from 'express';
import { generateToken } from '../middleware/auth';
import { authMiddleware } from '../middleware/auth';
import { createDeviceRouter, ROOM_FIELDS, UNKNOWN_COMMAND } from '../routes/devices';
import { hashSecret } from '../services/deviceCredentials';
import { CommandError, CommandResult } from '../websocket/server';
import { fakeDevices, FakeDevices, Row } from './fakeDevices';
import { request, withServer } from './http';

jest.mock('../services/logger', () => ({
  oneLine: (value: unknown) => String(value).replace(/\n|\r/g, ''),
  logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn(), http: jest.fn() },
}));

const bearer = (role: string) => ({ authorization: `Bearer ${generateToken({ id: role, email: `${role}@example.com`, role })}` });
const admin = bearer('admin');

const send = (method: string, url: string, body?: object, headers: Record<string, string> = admin) =>
  request(url, { method, headers: { 'content-type': 'application/json', ...headers }, body: body ? JSON.stringify(body) : undefined });

let devices: FakeDevices;
let room: Row;
/** What the room does with a command: answer, or throw the CommandError of a room that did not. */
let answer: (command: string, params: Record<string, unknown>) => CommandResult;
let gateway: { command: jest.Mock; disconnect: jest.Mock; isConnected: jest.Mock };

function app() {
  const a = express();
  a.use(express.json());
  a.use('/api/devices', authMiddleware, createDeviceRouter(gateway));
  return a;
}

beforeEach(() => {
  devices = fakeDevices();
  room = devices.add({ roomName: 'Room 1', location: 'Floor 2', status: 'online', deviceKeyHash: hashSecret('k'.repeat(64)) });
  answer = () => ({ success: true });
  gateway = {
    command: jest.fn(async (_id: string, command: string, params: Record<string, unknown>) => answer(command, params)),
    disconnect: jest.fn(),
    isConnected: jest.fn(),
  };
});
afterEach(() => devices.restore());

describe('reading a room\'s status', () => {
  it('answers with what the room acknowledged', async () => {
    answer = () => ({ success: true, data: { software_version: '2.0.0', meeting: 'idle' } });
    await withServer(app(), async (base) => {
      const res = await send('POST', `${base}/api/devices/${room.id}/command`, { command: 'get_status' });
      expect(res.status).toBe(200);
      expect(res.json()).toEqual({ success: true, command: 'get_status', deviceId: room.id, data: { software_version: '2.0.0', meeting: 'idle' } });
      expect(gateway.command).toHaveBeenCalledWith(room.id, 'get_status', {});
    });
  });

  it('says so when the room did not acknowledge, is offline, or refused', async () => {
    await withServer(app(), async (base) => {
      answer = () => {
        throw new CommandError('timeout', 'The room did not acknowledge within 10 seconds');
      };
      const silent = await send('POST', `${base}/api/devices/${room.id}/command`, { command: 'get_status' });
      expect([silent.status, silent.json()]).toEqual([504, { error: 'The room did not acknowledge within 10 seconds', reason: 'timeout' }]);

      answer = () => {
        throw new CommandError('offline', 'The room is offline');
      };
      const offline = await send('POST', `${base}/api/devices/${room.id}/command`, { command: 'get_status' });
      expect([offline.status, offline.json()]).toEqual([409, { error: 'The room is offline', reason: 'offline' }]);

      answer = () => ({ success: false, error: 'This room does not know the command get_status' });
      const refused = await send('POST', `${base}/api/devices/${room.id}/command`, { command: 'get_status' });
      expect(refused.status).toBe(409);
      expect(refused.json()).toMatchObject({ success: false, error: 'This room does not know the command get_status' });
    });
  });

  it('sends nothing else: no reboot, no update, no shell', async () => {
    await withServer(app(), async (base) => {
      for (const command of ['reboot', 'restart', 'update', 'shell', 'configure_room', 'exec', { $gt: '' }]) {
        const res = await send('POST', `${base}/api/devices/${room.id}/command`, { command, params: { cmd: 'id' } });
        expect([command, res.status, res.json()]).toEqual([command, 400, { error: UNKNOWN_COMMAND }]);
      }
      expect(gateway.command).not.toHaveBeenCalled();
      expect((await send('POST', `${base}/api/devices/${room.id}/command`, {})).status).toBe(400);
      expect((await send('POST', `${base}/api/devices/${room.id}/command`, { command: 'get_status' }, bearer('viewer'))).status).toBe(403);
      expect((await send('POST', `${base}/api/devices/not-an-id/command`, { command: 'get_status' })).status).toBe(404);
    });
  });
});

describe('setting a room\'s name and location', () => {
  it('goes to the room, and is recorded once the room has saved it', async () => {
    let recordedBeforeTheRoomAnswered: string | undefined;
    answer = () => {
      recordedBeforeTheRoomAnswered = room.roomName;
      return { success: true, data: { saved: ['room.name', 'room.location'], restart: true } };
    };
    await withServer(app(), async (base) => {
      const res = await send('PUT', `${base}/api/devices/${room.id}`, { roomName: ' Board Room ', location: 'Floor 3' }, bearer('operator'));
      expect(res.status).toBe(200);
      expect(res.json()).toEqual({
        message: 'The room saved the change',
        device: { id: room.id, name: room.name, roomName: 'Board Room', location: 'Floor 3' },
        result: { saved: ['room.name', 'room.location'], restart: true },
      });
      expect(gateway.command).toHaveBeenCalledWith(room.id, 'configure_room', { name: 'Board Room', location: 'Floor 3' });
      expect(recordedBeforeTheRoomAnswered).toBe('Room 1');
      expect([room.roomName, room.location]).toEqual(['Board Room', 'Floor 3']);
    });
  });

  it('changes nothing here when the room refuses, is offline or does not acknowledge', async () => {
    await withServer(app(), async (base) => {
      answer = () => ({ success: false, error: 'Name is at most 80 characters' });
      const refused = await send('PUT', `${base}/api/devices/${room.id}`, { roomName: 'x'.repeat(200) });
      expect([refused.status, refused.json()]).toEqual([409, { error: 'Name is at most 80 characters', refused: true }]);

      answer = () => {
        throw new CommandError('offline', 'The room is offline');
      };
      expect((await send('PUT', `${base}/api/devices/${room.id}`, { location: 'Elsewhere' })).status).toBe(409);

      answer = () => {
        throw new CommandError('timeout', 'The room did not acknowledge within 10 seconds');
      };
      const silent = await send('PUT', `${base}/api/devices/${room.id}`, { roomName: 'Elsewhere' });
      expect([silent.status, silent.json().reason]).toEqual([504, 'timeout']);

      expect([room.roomName, room.location]).toEqual(['Room 1', 'Floor 2']);
    });
  });

  it('takes the name and the location and nothing else', async () => {
    await withServer(app(), async (base) => {
      for (const body of [{}, { config: { shell: 'id' } }, { roomName: 'A', config: {} }, { name: 'pi' }, { roomName: '' }, { roomName: 7 },
        { location: ['a'] }, { roomName: 'x'.repeat(256) }, { timezone: 'Europe/Paris' }]) {
        const res = await send('PUT', `${base}/api/devices/${room.id}`, body);
        expect([body, res.status, res.json()]).toEqual([body, 400, { error: ROOM_FIELDS }]);
      }
      expect(gateway.command).not.toHaveBeenCalled();
      expect((await send('PUT', `${base}/api/devices/${room.id}`, { roomName: 'A' }, bearer('viewer'))).status).toBe(403);
    });
  });
});

describe('what the dashboard shows of a device', () => {
  it('never includes the key\'s hash or a token\'s, and says when the room must enrol again', async () => {
    const old = devices.add({ roomName: 'Old room', status: 'offline', deviceKeyHash: null });
    const waiting = devices.add({ roomName: 'New room', status: 'provisioning', enrollmentTokenHash: hashSecret('t'.repeat(64)) });
    await withServer(app(), async (base) => {
      const list = await send('GET', `${base}/api/devices`);
      expect(list.text).not.toMatch(/[0-9a-f]{64}/);
      expect(list.text).not.toMatch(/KeyHash|TokenHash/);
      const byId = Object.fromEntries(list.json().devices.map((d: any) => [d.id, d.needsEnrollment]));
      expect(byId).toEqual({ [room.id]: false, [old.id]: true, [waiting.id]: false });
      const one = await send('GET', `${base}/api/devices/${old.id}`);
      expect(one.json()).toMatchObject({ id: old.id, needsEnrollment: true });
      expect(one.text).not.toMatch(/KeyHash|TokenHash/);
    });
  });

  it('puts a removed device\'s connection out', async () => {
    await withServer(app(), async (base) => {
      expect((await send('DELETE', `${base}/api/devices/${room.id}`)).status).toBe(200);
      expect(devices.rows).toEqual([]);
      expect(gateway.disconnect).toHaveBeenCalledWith(room.id, 'removed from the dashboard');
    });
  });
});
