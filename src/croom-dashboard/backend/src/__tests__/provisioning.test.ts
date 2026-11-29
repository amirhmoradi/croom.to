import express from 'express';
import { generateToken } from '../middleware/auth';
import { Device } from '../models';
import { createProvisioningRouter, INVALID_TOKEN, MAX_TOKEN_HOURS } from '../routes/provisioning';
import { hashSecret, verifySecret } from '../services/deviceCredentials';
import { fakeDevices, FakeDevices } from './fakeDevices';
import { request, withServer } from './http';

// The routes log every token and enrolment; keep them off the test output.
jest.mock('../services/logger', () => ({
  oneLine: (value: unknown) => String(value).replace(/\n|\r/g, ''),
  logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn(), http: jest.fn() },
}));

const HEX = /^[0-9a-f]{64}$/;
const admin = { authorization: `Bearer ${generateToken({ id: 'u1', email: 'admin@example.com', role: 'admin' })}` };
const viewer = { authorization: `Bearer ${generateToken({ id: 'u2', email: 'viewer@example.com', role: 'viewer' })}` };

const send = (method: string, url: string, body?: object, headers: Record<string, string> = {}) =>
  request(url, { method, headers: { 'content-type': 'application/json', ...headers }, body: body ? JSON.stringify(body) : undefined });

let devices: FakeDevices;
let gateway: { command: jest.Mock; disconnect: jest.Mock; isConnected: jest.Mock; reportsDevices: jest.Mock };

function app() {
  const a = express();
  a.use(express.json());
  a.use('/api/provisioning', createProvisioningRouter(gateway));
  return a;
}

beforeEach(() => {
  devices = fakeDevices();
  gateway = { command: jest.fn(), disconnect: jest.fn(), isConnected: jest.fn(), reportsDevices: jest.fn() };
});
afterEach(() => devices.restore());

describe('an enrolment token', () => {
  it('is shown once, to an admin, and kept only as a hash with an end', async () => {
    await withServer(app(), async (base) => {
      expect((await send('POST', `${base}/api/provisioning/token`, { roomName: 'Room 1' })).status).toBe(401);
      expect((await send('POST', `${base}/api/provisioning/token`, { roomName: 'Room 1' }, viewer)).status).toBe(403);

      const before = Date.now();
      const created = await send('POST', `${base}/api/provisioning/token`, { roomName: ' Room 1 ', location: 'Floor 2' }, admin);
      expect(created.status).toBe(201);
      expect(created.headers['cache-control']).toBe('no-store');
      const { token, deviceId, expiresAt, roomName, reEnrolment } = created.json();
      expect(token).toMatch(HEX);
      expect([roomName, reEnrolment]).toEqual(['Room 1', false]);
      expect(new Date(expiresAt).getTime() - before).toBeGreaterThan(24 * 3600 * 1000 - 5000);
      expect(new Date(expiresAt).getTime() - before).toBeLessThan(24 * 3600 * 1000 + 5000);

      // The database has the token's SHA-256 and nothing the token could be read from.
      const row = devices.get(deviceId)!;
      expect(row.enrollmentTokenHash).toBe(hashSecret(token));
      expect(row.enrollmentExpiresAt!.toISOString()).toBe(expiresAt);
      expect(JSON.stringify(row)).not.toContain(token);
      expect([row.status, row.deviceKeyHash]).toEqual(['provisioning', null]);

      // Nothing an admin can list gives the token again.
      const pending = await send('GET', `${base}/api/provisioning/pending`, undefined, admin);
      expect(pending.text).not.toContain(token);
      expect(pending.text).not.toContain(row.enrollmentTokenHash);
      expect(pending.json().pendingDevices).toEqual([expect.objectContaining({ id: deviceId, roomName: 'Room 1', hasToken: true, reEnrolment: false, expiresAt })]);
    });
  });

  it('lasts a week at most', async () => {
    await withServer(app(), async (base) => {
      expect(MAX_TOKEN_HOURS).toBe(168);
      for (const expiresInHours of [169, 0, -1, '24', null]) {
        const res = await send('POST', `${base}/api/provisioning/token`, { roomName: 'Room 1', expiresInHours }, admin);
        expect([expiresInHours, res.status]).toEqual([expiresInHours, 400]);
      }
      expect((await send('POST', `${base}/api/provisioning/token`, { roomName: 'Room 1', expiresInHours: 168 }, admin)).status).toBe(201);
      expect((await send('POST', `${base}/api/provisioning/token`, { roomName: '  ' }, admin)).status).toBe(400);
      expect(devices.rows).toHaveLength(1);
    });
  });
});

describe('enrolment', () => {
  async function token(base: string, body: object = { roomName: 'Room 1' }) {
    return (await send('POST', `${base}/api/provisioning/token`, body, admin)).json();
  }

  it('gives the room its own key once, and keeps only the hash of it', async () => {
    await withServer(app(), async (base) => {
      const created = await token(base);
      const enrolled = await send('POST', `${base}/api/provisioning/enroll`, {
        token: created.token,
        deviceInfo: { name: 'Room 1', platform: 'rpi5', softwareVersion: '2.0.0', capabilities: { has_ai: false } },
      });
      expect(enrolled.status).toBe(200);
      expect(enrolled.headers['cache-control']).toBe('no-store');
      const { deviceId, deviceKey, websocketUrl } = enrolled.json();
      expect(deviceId).toBe(created.deviceId);
      expect(deviceKey).toMatch(HEX);
      expect(deviceKey).not.toBe(created.token);
      expect(websocketUrl).toMatch(/\/ws$/);

      const row = devices.get(deviceId)!;
      expect(row.deviceKeyHash).toBe(hashSecret(deviceKey));
      expect(verifySecret(deviceKey, row.deviceKeyHash)).toBe(true);
      expect(JSON.stringify(row)).not.toContain(deviceKey);
      // The token is used up, and the room is offline until its WebSocket proves the key.
      expect([row.enrollmentTokenHash, row.enrollmentExpiresAt, row.status]).toEqual([null, null, 'offline']);
      expect([row.platform, row.softwareVersion, row.name]).toEqual(['rpi5', '2.0.0', 'Room 1']);
    });
  });

  it('refuses a token that was used already', async () => {
    await withServer(app(), async (base) => {
      const created = await token(base);
      const first = await send('POST', `${base}/api/provisioning/enroll`, { token: created.token });
      expect(first.status).toBe(200);
      const hash = devices.get(created.deviceId)!.deviceKeyHash;

      const again = await send('POST', `${base}/api/provisioning/enroll`, { token: created.token });
      expect(again.status).toBe(401);
      expect(again.json()).toEqual({ error: INVALID_TOKEN });
      expect(again.text).not.toContain('deviceKey');
      // The room that enrolled keeps its key.
      expect(devices.get(created.deviceId)!.deviceKeyHash).toBe(hash);
    });
  });

  it('lets one of two rooms that send the same token at the same moment enrol, and refuses the other', async () => {
    await withServer(app(), async (base) => {
      const created = await token(base);
      // Both requests find the token waiting before either has used it up: the one statement that uses it decides.
      const update = jest.spyOn(Device, 'update');
      const found = { ...devices.get(created.deviceId)! };
      jest.spyOn(Device, 'findOne').mockImplementation((async () => found) as any);
      const [one, two] = await Promise.all([
        send('POST', `${base}/api/provisioning/enroll`, { token: created.token }),
        send('POST', `${base}/api/provisioning/enroll`, { token: created.token }),
      ]);
      expect([one.status, two.status].sort()).toEqual([200, 401]);
      expect(update).toHaveBeenCalledTimes(2);
      for (const [, options] of update.mock.calls) {
        expect((options as any).where).toEqual({ id: created.deviceId, enrollmentTokenHash: hashSecret(created.token) });
      }
      const winner = one.status === 200 ? one : two;
      expect(devices.get(created.deviceId)!.deviceKeyHash).toBe(hashSecret(winner.json().deviceKey));
    });
  });

  it('refuses a token past its end, a wrong one, and one that is not a token', async () => {
    await withServer(app(), async (base) => {
      const created = await token(base);
      devices.get(created.deviceId)!.enrollmentExpiresAt = new Date(Date.now() - 1000);
      const late = await send('POST', `${base}/api/provisioning/enroll`, { token: created.token });
      expect([late.status, late.json()]).toEqual([401, { error: INVALID_TOKEN }]);
      expect(devices.get(created.deviceId)!.deviceKeyHash).toBeNull();

      expect((await send('POST', `${base}/api/provisioning/enroll`, { token: 'f'.repeat(64) })).status).toBe(401);
      expect((await send('POST', `${base}/api/provisioning/enroll`, { token: 'x'.repeat(5000) })).status).toBe(401);
      // The stored hash is not a token.
      expect((await send('POST', `${base}/api/provisioning/enroll`, { token: devices.get(created.deviceId)!.enrollmentTokenHash })).status).toBe(401);
      for (const notAToken of [undefined, '', 7, { $ne: null }, ['a']]) {
        expect((await send('POST', `${base}/api/provisioning/enroll`, { token: notAToken })).status).toBe(400);
      }
      const bad = await send('POST', `${base}/api/provisioning/enroll`, { token: created.token, deviceInfo: { platform: 'x'.repeat(51) } });
      expect(bad.status).toBe(400);
    });
  });
});

describe('a room that must enrol again', () => {
  it('is listed, gets a token for the row it has, and keeps its id and name', async () => {
    // As the database upgrade leaves a room enrolled before device keys: its row, and no key.
    const old = devices.add({ roomName: 'Board Room', location: 'Floor 3', status: 'offline', platform: 'rpi5' });
    await withServer(app(), async (base) => {
      const before = await send('GET', `${base}/api/provisioning/pending`, undefined, admin);
      expect(before.json().needEnrolment).toEqual([expect.objectContaining({ id: old.id, roomName: 'Board Room' })]);
      expect(before.json().pendingDevices).toEqual([]);

      const created = await send('POST', `${base}/api/provisioning/token`, { deviceId: old.id }, admin);
      expect(created.status).toBe(201);
      expect(created.json()).toMatchObject({ deviceId: old.id, roomName: 'Board Room', reEnrolment: true });
      expect(devices.rows).toHaveLength(1);
      const listed = (await send('GET', `${base}/api/provisioning/pending`, undefined, admin)).json();
      expect(listed.needEnrolment).toEqual([]);
      expect(listed.pendingDevices).toEqual([expect.objectContaining({ id: old.id, reEnrolment: true, hasToken: true })]);

      const enrolled = await send('POST', `${base}/api/provisioning/enroll`, { token: created.json().token, deviceInfo: { name: 'Board Room' } });
      expect(enrolled.status).toBe(200);
      expect(enrolled.json().deviceId).toBe(old.id);
      expect(old.deviceKeyHash).toBe(hashSecret(enrolled.json().deviceKey));
      expect([old.roomName, old.location]).toEqual(['Board Room', 'Floor 3']);
      // Whatever was connected as this room before the new key is put out.
      expect(gateway.disconnect).toHaveBeenCalledWith(old.id, 'enrolled again');
      const after = (await send('GET', `${base}/api/provisioning/pending`, undefined, admin)).json();
      expect([after.needEnrolment, after.pendingDevices]).toEqual([[], []]);
    });
  });

  it('keeps its row when its token is cancelled; a room that never enrolled is removed', async () => {
    const old = devices.add({ roomName: 'Board Room', status: 'offline', deviceKeyHash: hashSecret('k'.repeat(64)) });
    await withServer(app(), async (base) => {
      await send('POST', `${base}/api/provisioning/token`, { deviceId: old.id }, admin);
      const fresh = (await send('POST', `${base}/api/provisioning/token`, { roomName: 'New' }, admin)).json();
      expect((await send('DELETE', `${base}/api/provisioning/token/${old.id}`, undefined, admin)).status).toBe(200);
      expect((await send('DELETE', `${base}/api/provisioning/token/${fresh.deviceId}`, undefined, admin)).status).toBe(200);
      expect(devices.rows.map((r) => r.id)).toEqual([old.id]);
      expect([old.enrollmentTokenHash, old.enrollmentExpiresAt]).toEqual([null, null]);
      expect(old.deviceKeyHash).toBe(hashSecret('k'.repeat(64)));
      expect((await send('DELETE', `${base}/api/provisioning/token/${old.id}`, undefined, admin)).status).toBe(400);
      expect((await send('POST', `${base}/api/provisioning/token`, { deviceId: 'nope' }, admin)).status).toBe(404);
    });
  });
});
