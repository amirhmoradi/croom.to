import { Db, migrate, Migration, MIGRATIONS, Row } from '../migrations';

/**
 * A database as the steps see it: which tables have which columns, and every
 * statement that was run. What the SQL does to real rows is tested against
 * PostgreSQL in database.pg.test.ts.
 */
class FakeDb implements Db {
  statements: string[] = [];
  constructor(public tables: Record<string, string[]>) {}

  async query(sql: string): Promise<Row[]> {
    const table = /table_name = '(\w+)'/.exec(sql)?.[1];
    if (sql.includes('information_schema.columns')) {
      const column = /column_name = '(\w+)'/.exec(sql)?.[1] as string;
      return (this.tables[table as string] || []).includes(column) ? [{ present: 1 }] : [];
    }
    if (sql.includes('information_schema.tables')) {
      return table && this.tables[table] ? [{ present: 1 }] : [];
    }
    this.statements.push(sql);
    const add = /^ALTER TABLE (\w+) ADD COLUMN "(\w+)"/.exec(sql);
    if (add) this.tables[add[1]].push(add[2]);
    const drop = /^ALTER TABLE (\w+) DROP COLUMN "(\w+)"/.exec(sql);
    if (drop) this.tables[drop[1]] = this.tables[drop[1]].filter((column) => column !== drop[2]);
    return [];
  }
}

const OLD_DEVICES = ['id', 'name', 'roomName', 'location', 'status', 'platform', 'softwareVersion', 'lastSeen', 'capabilities', 'config',
  'enrollmentToken', 'createdAt', 'updatedAt'];

function run(db: FakeDb, migrations?: Migration[]) {
  const log = { info: jest.fn() };
  let transactions = 0;
  const transaction = async <T>(work: (db: Db) => Promise<T>) => {
    transactions++;
    return work(db);
  };
  return migrate(transaction, log, migrations).then((ran) => ({ ran, log, transactions }));
}

describe('the database upgrade for device keys', () => {
  it('does nothing to a fresh database: the models create its tables', async () => {
    const db = new FakeDb({});
    const { ran, log } = await run(db);
    expect(ran).toEqual([]);
    expect(db.statements).toEqual([]);
    expect(log.info).not.toHaveBeenCalled();
  });

  it('adds the key and token columns to an older database, hashes a waiting token where it stood, and drops the readable one', async () => {
    const db = new FakeDb({ devices: [...OLD_DEVICES], users: ['id', 'email', 'passwordHash'], metrics: ['id', 'deviceId'] });
    const { ran, log } = await run(db);
    expect(ran).toEqual(['001-device-keys']);
    expect(db.statements).toEqual([
      'ALTER TABLE devices ADD COLUMN "deviceKeyHash" VARCHAR(64)',
      'ALTER TABLE devices ADD COLUMN "enrollmentTokenHash" VARCHAR(64)',
      'ALTER TABLE devices ADD COLUMN "enrollmentExpiresAt" TIMESTAMP WITH TIME ZONE',
      expect.stringMatching(/^UPDATE devices SET "enrollmentTokenHash" = encode\(sha256\(convert_to\("enrollmentToken", 'UTF8'\)\), 'hex'\), "enrollmentExpiresAt" = "createdAt" \+ INTERVAL '24 hours' WHERE/),
      'ALTER TABLE devices DROP COLUMN "enrollmentToken"',
    ]);
    expect(db.tables.devices).toEqual([...OLD_DEVICES.filter((c) => c !== 'enrollmentToken'), 'deviceKeyHash', 'enrollmentTokenHash', 'enrollmentExpiresAt']);
    expect(log.info).toHaveBeenCalledWith('Database upgraded (001-device-keys): device keys, and enrolment tokens kept as hashes');
    // Users, rooms and their history are not touched: no row is deleted, no other table is named.
    for (const statement of db.statements) {
      expect(statement).not.toMatch(/DELETE|TRUNCATE|DROP TABLE|users|metrics/i);
    }
  });

  it('does nothing the second time, and nothing to a database a newer dashboard made', async () => {
    const db = new FakeDb({ devices: [...OLD_DEVICES] });
    await run(db);
    db.statements = [];
    expect((await run(db)).ran).toEqual([]);
    expect(db.statements).toEqual([]);
  });

  it('upgrades again a database restored from a backup taken before the upgrade', async () => {
    const db = new FakeDb({ devices: [...OLD_DEVICES] });
    await run(db);
    db.tables.devices = [...OLD_DEVICES]; // the restore drops the table and puts the old one back
    expect((await run(db)).ran).toEqual(['001-device-keys']);
    expect(db.tables.devices).not.toContain('enrollmentToken');
  });
});

describe('migrate', () => {
  it('runs each step in a transaction of its own, in order, and stops at the first that fails', async () => {
    const order: string[] = [];
    const step = (id: string, outcome: boolean | Error): Migration => ({
      id,
      what: id,
      async up() {
        order.push(id);
        if (outcome instanceof Error) throw outcome;
        return outcome;
      },
    });
    const { ran, transactions } = await run(new FakeDb({}), [step('a', true), step('b', false), step('c', true)]);
    expect([ran, order, transactions]).toEqual([['a', 'c'], ['a', 'b', 'c'], 3]);

    order.length = 0;
    await expect(run(new FakeDb({}), [step('a', true), step('b', new Error('no')), step('c', true)])).rejects.toThrow('no');
    expect(order).toEqual(['a', 'b']);
  });

  it('knows its steps by unique ids', () => {
    expect(MIGRATIONS.map((m) => m.id)).toEqual(['001-device-keys']);
  });
});
