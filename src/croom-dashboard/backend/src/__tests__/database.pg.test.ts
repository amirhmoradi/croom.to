/**
 * Against a real PostgreSQL, when one is offered: the upgrade of a database an
 * older dashboard made, and what only a real database can show (two rooms
 * racing for one token). Skipped unless CROOM_TEST_DB_HOST is set, with
 * CROOM_TEST_DB_PORT, CROOM_TEST_DB_NAME (it must end in _test: every table in
 * it is dropped), CROOM_TEST_DB_USER and CROOM_TEST_DB_PASSWORD:
 *
 *   docker run -d --rm --name croom-dashboard-test-db -e POSTGRES_USER=croom -e POSTGRES_PASSWORD=croom \
 *     -e POSTGRES_DB=croom_test -p 127.0.0.1:55432:5432 postgres:16-alpine
 *   CROOM_TEST_DB_HOST=127.0.0.1 CROOM_TEST_DB_PORT=55432 CROOM_TEST_DB_NAME=croom_test \
 *     CROOM_TEST_DB_USER=croom CROOM_TEST_DB_PASSWORD=croom npx jest database.pg
 */

import express from 'express';
import { hashSecret } from '../services/deviceCredentials';
import { parseRoomDevices, viewRoomDevices } from '../services/roomDevices';
import { request, withServer } from './http';

const host = process.env.CROOM_TEST_DB_HOST;
const name = process.env.CROOM_TEST_DB_NAME || '';
const offered = !!host && name.endsWith('_test');

jest.mock('../services/logger', () => ({
  oneLine: (value: unknown) => String(value).replace(/\n|\r/g, ''),
  logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn(), http: jest.fn() },
}));

// The tables as the dashboard before device keys created them (Sequelize's own statements for its models).
const OLD_SCHEMA = [
  `CREATE TYPE "enum_devices_status" AS ENUM('online', 'offline', 'error', 'provisioning')`,
  `CREATE TABLE "devices" ("id" UUID, "name" VARCHAR(255) NOT NULL, "roomName" VARCHAR(255) NOT NULL, "location" VARCHAR(255),
     "status" "enum_devices_status" DEFAULT 'provisioning', "platform" VARCHAR(50) NOT NULL, "softwareVersion" VARCHAR(50) NOT NULL,
     "lastSeen" TIMESTAMP WITH TIME ZONE, "capabilities" JSONB DEFAULT '{}', "config" JSONB DEFAULT '{}', "enrollmentToken" VARCHAR(255),
     "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL, "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL, PRIMARY KEY ("id"))`,
  `CREATE TYPE "enum_users_role" AS ENUM('admin', 'operator', 'viewer')`,
  `CREATE TABLE "users" ("id" UUID, "email" VARCHAR(255) NOT NULL UNIQUE, "passwordHash" VARCHAR(255) NOT NULL, "name" VARCHAR(255) NOT NULL,
     "role" "enum_users_role" DEFAULT 'viewer', "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL, "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL,
     PRIMARY KEY ("id"))`,
  `CREATE TABLE "metrics" ("id" UUID, "deviceId" UUID NOT NULL REFERENCES "devices" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
     "timestamp" TIMESTAMP WITH TIME ZONE, "type" VARCHAR(50) NOT NULL, "data" JSONB DEFAULT '{}', PRIMARY KEY ("id"))`,
];

// The devices table as the dashboard with device keys left it, before rooms reported their own devices (step 001 done, 002 not).
const KEYED_DEVICES = OLD_SCHEMA[1].replace(
  '"enrollmentToken" VARCHAR(255)',
  '"deviceKeyHash" VARCHAR(64), "enrollmentTokenHash" VARCHAR(64), "enrollmentExpiresAt" TIMESTAMP WITH TIME ZONE'
);

const ENROLLED = '11111111-1111-4111-8111-111111111111';
const WAITING = '22222222-2222-4222-8222-222222222222';
const STALE = '33333333-3333-4333-8333-333333333333';
const WAITING_TOKEN = '0b7e0f0c-5a3d-4c58-9d6f-1f2a3b4c5d6e'; // a token as the old dashboard made them, readable in the table
const STALE_TOKEN = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';

(offered ? describe : describe.skip)('with a real PostgreSQL', () => {
  let models: typeof import('../models');
  let provisioning: typeof import('../routes/provisioning');
  const nodeEnv = process.env.NODE_ENV;

  const sql = async (statement: string) => (await models.sequelize.query(statement))[0] as any[];
  const reset = async () => {
    await sql('DROP TABLE IF EXISTS metrics, devices, users CASCADE');
    await sql('DROP TYPE IF EXISTS "enum_devices_status", "enum_users_role" CASCADE');
  };
  const app = () => {
    const a = express();
    a.use(express.json());
    a.use('/api/provisioning', provisioning.createProvisioningRouter());
    return a;
  };
  const enroll = (base: string, token: string) =>
    request(`${base}/api/provisioning/enroll`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token }) });

  beforeAll(() => {
    process.env.DB_HOST = host;
    process.env.DB_PORT = process.env.CROOM_TEST_DB_PORT || '5432';
    process.env.DB_NAME = name;
    process.env.DB_USER = process.env.CROOM_TEST_DB_USER || 'croom';
    process.env.DB_PASSWORD = process.env.CROOM_TEST_DB_PASSWORD || 'croom';
    process.env.NODE_ENV = 'production'; // as the dashboard runs: missing tables are created, none is altered by the models
    models = require('../models');
    provisioning = require('../routes/provisioning');
  });

  afterAll(async () => {
    process.env.NODE_ENV = nodeEnv;
    await reset();
    await models.sequelize.close();
  });

  it('upgrades an older database at start, keeping its users, its rooms and their history', async () => {
    await reset();
    for (const statement of OLD_SCHEMA) await sql(statement);
    await sql(`INSERT INTO users VALUES ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'admin@example.com', '$2b$12$abcdefghijklmnopqrstuv', 'Administrator', 'admin', NOW(), NOW())`);
    await sql(`INSERT INTO devices VALUES
      ('${ENROLLED}', 'Room 1', 'Room 1', 'Floor 2', 'online', 'rpi5', '2.0.0', NOW(), '{"has_ai": false}', '{}', NULL, NOW() - INTERVAL '30 days', NOW()),
      ('${WAITING}', 'device-0b7e0f0c', 'Room 2', '', 'provisioning', 'unknown', 'unknown', NOW(), '{}', '{}', '${WAITING_TOKEN}', NOW() - INTERVAL '1 hour', NOW()),
      ('${STALE}', 'device-9a8b7c6d', 'Room 3', '', 'provisioning', 'unknown', 'unknown', NOW(), '{}', '{}', '${STALE_TOKEN}', NOW() - INTERVAL '3 days', NOW())`);
    await sql(`INSERT INTO metrics VALUES ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '${ENROLLED}', NOW(), 'meeting_joined', '{"meetingId": "m1", "platform": "zoom"}')`);

    await models.initDatabase();

    expect(await sql('SELECT email, role, "passwordHash" FROM users')).toEqual([
      { email: 'admin@example.com', role: 'admin', passwordHash: '$2b$12$abcdefghijklmnopqrstuv' },
    ]);
    expect(await sql('SELECT type FROM metrics')).toEqual([{ type: 'meeting_joined' }]);
    const columns = (await sql(`SELECT column_name FROM information_schema.columns WHERE table_name = 'devices'`)).map((c) => c.column_name);
    expect(columns).toEqual(expect.arrayContaining(['deviceKeyHash', 'enrollmentTokenHash', 'enrollmentExpiresAt', 'roomDevices']));
    expect(columns).not.toContain('enrollmentToken');
    expect(await sql('SELECT count(*)::int AS n FROM devices WHERE "roomDevices" IS NOT NULL')).toEqual([{ n: 0 }]);

    const rooms = await sql('SELECT id, "roomName", location, status, capabilities, "deviceKeyHash", "enrollmentTokenHash", "enrollmentExpiresAt", "createdAt" FROM devices ORDER BY "roomName"');
    expect(rooms.map((r) => [r.id, r.roomName, r.status])).toEqual([
      [ENROLLED, 'Room 1', 'offline'], // it was "online" when the old dashboard stopped; no connection outlives a restart
      [WAITING, 'Room 2', 'provisioning'],
      [STALE, 'Room 3', 'provisioning'],
    ]);
    const [room1, room2, room3] = rooms;
    // The enrolled room keeps everything and has no key: it enrols again.
    expect([room1.location, room1.capabilities, room1.deviceKeyHash, room1.enrollmentTokenHash]).toEqual(['Floor 2', { has_ai: false }, null, null]);
    // The waiting tokens are hashes now, PostgreSQL's digest the one Node computes, with 24 hours from their creation.
    expect(room2.enrollmentTokenHash).toBe(hashSecret(WAITING_TOKEN));
    expect(room3.enrollmentTokenHash).toBe(hashSecret(STALE_TOKEN));
    expect(new Date(room2.enrollmentExpiresAt).getTime() - new Date(room2.createdAt).getTime()).toBe(24 * 3600 * 1000);
    expect(JSON.stringify(await sql('SELECT * FROM devices'))).not.toContain(WAITING_TOKEN);

    await withServer(app(), async (base) => {
      // Room 2's token was an hour old: it still works, once. Room 3's was three days old.
      expect((await enroll(base, STALE_TOKEN)).status).toBe(401);
      const enrolled = await enroll(base, WAITING_TOKEN);
      expect(enrolled.status).toBe(200);
      expect(enrolled.json().deviceId).toBe(WAITING);
      const [row] = await sql(`SELECT "deviceKeyHash", "enrollmentTokenHash" FROM devices WHERE id = '${WAITING}'`);
      expect(row).toEqual({ deviceKeyHash: hashSecret(enrolled.json().deviceKey), enrollmentTokenHash: null });
      expect((await enroll(base, WAITING_TOKEN)).status).toBe(401);
    });

    // A second start changes nothing.
    const before = await sql('SELECT * FROM devices ORDER BY id');
    await models.initDatabase();
    expect(await sql('SELECT * FROM devices ORDER BY id')).toEqual(before);
  });

  it('creates the tables of a fresh database with the key and token columns', async () => {
    await reset();
    await models.initDatabase();
    const columns = (await sql(`SELECT column_name FROM information_schema.columns WHERE table_name = 'devices'`)).map((c) => c.column_name);
    expect(columns).toEqual(expect.arrayContaining(['deviceKeyHash', 'enrollmentTokenHash', 'enrollmentExpiresAt', 'roomDevices']));
    expect(columns).not.toContain('enrollmentToken');
    expect(await sql('SELECT count(*)::int AS n FROM devices')).toEqual([{ n: 0 }]);
  });

  it("gives a database with device keys the column for the rooms' own devices, empty, and keeps a room's list from then on", async () => {
    await reset();
    for (const statement of [OLD_SCHEMA[0], KEYED_DEVICES, ...OLD_SCHEMA.slice(2)]) await sql(statement);
    const keyHash = hashSecret('k'.repeat(64));
    await sql(`INSERT INTO devices VALUES
      ('${ENROLLED}', 'Room 1', 'Room 1', 'Floor 2', 'online', 'rpi5', '2.0.0', NOW(), '{"has_ai": false}', '{}', '${keyHash}', NULL, NULL, NOW() - INTERVAL '30 days', NOW()),
      ('${WAITING}', 'Room 2', 'Room 2', '', 'offline', 'rpi5', '2.0.0', NOW(), '{}', '{}', '${keyHash}', NULL, NULL, NOW(), NOW())`);
    await sql(`INSERT INTO metrics VALUES ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '${ENROLLED}', NOW(), 'meeting_joined', '{"meetingId": "m1", "platform": "zoom"}')`);

    await models.initDatabase();

    // Every room is as it was, key and all, and none has a list: the web app says of each that it does not report its devices yet.
    expect(await sql('SELECT id, "roomName", location, "deviceKeyHash", "roomDevices" FROM devices ORDER BY "roomName"')).toEqual([
      { id: ENROLLED, roomName: 'Room 1', location: 'Floor 2', deviceKeyHash: keyHash, roomDevices: null },
      { id: WAITING, roomName: 'Room 2', location: '', deviceKeyHash: keyHash, roomDevices: null },
    ]);
    expect(await sql('SELECT type FROM metrics')).toEqual([{ type: 'meeting_joined' }]);
    expect(viewRoomDevices((await models.Device.findByPk(ENROLLED))!.roomDevices, true)).toBeNull();

    // A list is kept as the WebSocket writes it, replaced whole by the next, and read back as it was written.
    const sign = { id: 'sign-0123456789abcdef', kind: 'sign', name: 'Room 1 door', state: 'joined', online: false, seenSecondsAgo: 900, version: '7' };
    const table = { id: 'touch-0123456789abcdef', kind: 'touch', name: 'room1-table', state: 'joined', online: true, seenSecondsAgo: 1, version: 'c'.repeat(40) };
    const first = parseRoomDevices({ devices: [table, sign], refused: 1 }, new Date());
    await models.Device.update({ roomDevices: first! }, { where: { id: ENROLLED } });
    expect((await models.Device.findByPk(ENROLLED))!.roomDevices).toEqual(first);
    const second = parseRoomDevices({ devices: [sign] }, new Date());
    await models.Device.update({ roomDevices: second! }, { where: { id: ENROLLED } });
    const room = (await models.Device.findByPk(ENROLLED))!;
    expect(room.roomDevices).toEqual(second);
    expect(viewRoomDevices(room.roomDevices, true)).toMatchObject({ total: 1, notSeen: 1 });
    expect((await models.Device.findByPk(WAITING))!.roomDevices).toBeNull();

    // A second start changes nothing, and the list is still there.
    const before = await sql('SELECT * FROM devices ORDER BY id');
    await models.initDatabase();
    expect(await sql('SELECT * FROM devices ORDER BY id')).toEqual(before);

    // The list is the room's row: removing the room leaves nothing of it.
    await sql(`DELETE FROM devices WHERE id = '${ENROLLED}'`);
    expect(JSON.stringify(await sql('SELECT * FROM devices'))).not.toContain('sign-0123456789abcdef');
  });

  it('lets exactly one of several rooms that send one token at the same moment enrol', async () => {
    await reset();
    await models.initDatabase();
    const token = 'c'.repeat(64);
    const device = await models.Device.create({
      name: 'device', roomName: 'Room 9', location: '', status: 'provisioning', platform: 'unknown', softwareVersion: 'unknown',
      enrollmentTokenHash: hashSecret(token), enrollmentExpiresAt: new Date(Date.now() + 3600 * 1000),
    });
    await withServer(app(), async (base) => {
      const answers = await Promise.all(Array.from({ length: 8 }, () => enroll(base, token)));
      const winners = answers.filter((a) => a.status === 200);
      expect(answers.map((a) => a.status).sort()).toEqual([200, 401, 401, 401, 401, 401, 401, 401]);
      await device.reload();
      expect(device.deviceKeyHash).toBe(hashSecret(winners[0].json().deviceKey));
      expect(device.enrollmentTokenHash).toBeNull();
    });
  });
});
