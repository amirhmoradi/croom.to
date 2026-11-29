/**
 * Database upgrades (spec 2026-11-29 dashboard device authentication, section 6;
 * spec 2026-11-29 room devices on the dashboard, section 5).
 *
 * The models create the tables a fresh database lacks; they never change a
 * table that exists. A change to an existing table is a step here. Each step
 * looks at the tables as they are and acts only on what is missing, inside one
 * transaction, so it is safe to run at every start, and a database restored
 * from an older backup is brought up to date the same way (no ledger says a
 * step "already ran" on tables that a restore has since replaced).
 *
 * initDatabase runs the steps before the models are synchronised: on a fresh
 * database there is nothing to upgrade and every step does nothing.
 */

export type Row = Record<string, unknown>;

/** The little of a database a step needs; initDatabase gives one bound to a transaction. */
export interface Db {
  query(sql: string): Promise<Row[]>;
}

export interface Migration {
  id: string;
  /** What it does, for the log. */
  what: string;
  /** Bring the tables up to date; true when it changed anything. */
  up(db: Db): Promise<boolean>;
}

async function hasTable(db: Db, table: string): Promise<boolean> {
  const rows = await db.query(
    `SELECT 1 AS present FROM information_schema.tables WHERE table_schema = current_schema() AND table_name = '${table}'`
  );
  return rows.length > 0;
}

async function hasColumn(db: Db, table: string, column: string): Promise<boolean> {
  const rows = await db.query(
    'SELECT 1 AS present FROM information_schema.columns ' +
      `WHERE table_schema = current_schema() AND table_name = '${table}' AND column_name = '${column}'`
  );
  return rows.length > 0;
}

/**
 * Device keys and hashed enrolment tokens.
 *
 * Before: `devices."enrollmentToken"` held a pending token as it was shown to
 * the admin, and a room proved itself with its id alone.
 * After: `"enrollmentTokenHash"` and `"enrollmentExpiresAt"` hold a pending
 * token's SHA-256 and its end, and `"deviceKeyHash"` the SHA-256 of the key a
 * room gets when it enrols.
 *
 * No row is deleted. A token that was still waiting keeps working: it is
 * hashed where it stood (the same SHA-256 of its UTF-8 text that
 * services/deviceCredentials.ts computes) and given the 24 hours from its
 * creation that the Provisioning page promised and the old code never
 * enforced. A room that was already enrolled keeps its row, its name and its
 * history, and has no key: it enrols again with a new token.
 */
const deviceKeys: Migration = {
  id: '001-device-keys',
  what: 'device keys, and enrolment tokens kept as hashes',
  async up(db) {
    if (!(await hasTable(db, 'devices'))) return false;
    let changed = false;
    for (const [column, type] of [
      ['deviceKeyHash', 'VARCHAR(64)'],
      ['enrollmentTokenHash', 'VARCHAR(64)'],
      ['enrollmentExpiresAt', 'TIMESTAMP WITH TIME ZONE'],
    ]) {
      if (!(await hasColumn(db, 'devices', column))) {
        await db.query(`ALTER TABLE devices ADD COLUMN "${column}" ${type}`);
        changed = true;
      }
    }
    if (await hasColumn(db, 'devices', 'enrollmentToken')) {
      await db.query(
        'UPDATE devices SET ' +
          `"enrollmentTokenHash" = encode(sha256(convert_to("enrollmentToken", 'UTF8')), 'hex'), ` +
          `"enrollmentExpiresAt" = "createdAt" + INTERVAL '24 hours' ` +
          `WHERE "enrollmentToken" IS NOT NULL AND "enrollmentToken" <> '' AND "enrollmentTokenHash" IS NULL`
      );
      await db.query('ALTER TABLE devices DROP COLUMN "enrollmentToken"');
      changed = true;
    }
    return changed;
  },
};

/**
 * Each room's own devices (spec 2026-11-29 room devices on the dashboard).
 *
 * `devices."roomDevices"` holds the list of table screens and door signs a
 * room last reported, as JSON, replaced whole by each report. It is null for a
 * room that has never reported one, which is every room of an older database:
 * the column is added empty, and no row is touched.
 */
const roomDevices: Migration = {
  id: '002-room-devices',
  what: "each room's own devices, as the room reports them",
  async up(db) {
    if (!(await hasTable(db, 'devices')) || (await hasColumn(db, 'devices', 'roomDevices'))) return false;
    await db.query('ALTER TABLE devices ADD COLUMN "roomDevices" JSONB');
    return true;
  },
};

export const MIGRATIONS: Migration[] = [deviceKeys, roomDevices];

type Log = { info(message: string): unknown };

/**
 * Run every step, each in a transaction of its own (`transaction` hands the
 * step a Db bound to one and commits when the step returns, or rolls back when
 * it throws: PostgreSQL's ALTER TABLE is transactional). Answers the ids of
 * the steps that changed something.
 */
export async function migrate(
  transaction: <T>(work: (db: Db) => Promise<T>) => Promise<T>,
  log: Log,
  migrations: Migration[] = MIGRATIONS
): Promise<string[]> {
  const ran: string[] = [];
  for (const migration of migrations) {
    if (await transaction((db) => migration.up(db))) {
      ran.push(migration.id);
      log.info(`Database upgraded (${migration.id}): ${migration.what}`);
    }
  }
  return ran;
}
