import { readFileSync } from 'fs';
import path from 'path';
import jwt from 'jsonwebtoken';
import { JWT_SECRET_MIN_LENGTH, jwtSecret, jwtSecretProblem } from '../security';

const REPO = path.resolve(__dirname, '../../../../..');
const REAL = 'a3f1c9d27b6e4f80915c2d7e6a4b3c1df0e9d8c7b6a5f4e3d2c1b0a9f8e7d6c5'; // the shape `openssl rand -hex 32` gives

describe('JWT_SECRET', () => {
  it('must be set', () => {
    expect(jwtSecretProblem(undefined)).toBe('is not set');
    expect(jwtSecretProblem('')).toBe('is not set');
    expect(jwtSecretProblem('   ')).toBe('is not set');
  });

  it('is not the example value, nor any placeholder', () => {
    const example = readFileSync(path.join(REPO, 'deploy/dashboard/.env.example'), 'utf8');
    const value = /^JWT_SECRET=(.*)$/m.exec(example)?.[1];
    expect(value).toBe('REPLACE_WITH_ANOTHER_LONG_RANDOM_STRING');
    expect(jwtSecretProblem(value)).toBe('is still a placeholder');
    // What the backend fell back to before, readable by anyone in the source
    expect(jwtSecretProblem('croom-dev-secret-change-in-production')).toBe('is still a placeholder');
    expect(jwtSecretProblem('replace_with_something-long-enough-to-pass-the-length-rule')).toBe('is still a placeholder');
    expect(jwtSecretProblem('please-change-me-this-is-long-enough-to-pass-length')).toBe('is still a placeholder');
  });

  it('is at least 32 characters, and not one character over and over', () => {
    expect(JWT_SECRET_MIN_LENGTH).toBe(32);
    expect(jwtSecretProblem('y')).toBe('is shorter than 32 characters');
    expect(jwtSecretProblem(REAL.slice(0, 31))).toBe('is shorter than 32 characters');
    expect(jwtSecretProblem('a'.repeat(64))).toBe('is a few characters repeated');
    expect(jwtSecretProblem(REAL.slice(0, 32))).toBeNull();
  });

  it('is accepted as the installer writes it: openssl rand -hex 32', () => {
    const installer = readFileSync(path.join(REPO, 'installer/install-dashboard.sh'), 'utf8');
    expect(installer).toContain('random_hex() { openssl rand -hex "$1"; }');
    expect(installer).toContain('JWT_SECRET=$(random_hex 32)');
    expect(REAL).toMatch(/^[0-9a-f]{64}$/);
    expect(jwtSecretProblem(REAL)).toBeNull();
    expect(jwtSecret({ JWT_SECRET: ` ${REAL}\n` })).toBe(REAL);
  });

  it('says what to do when it is refused', () => {
    expect(() => jwtSecret({})).toThrow(/^JWT_SECRET is not set\. .*does not start without a real one.*openssl rand -hex 32/);
    expect(() => jwtSecret({ JWT_SECRET: 'REPLACE_WITH_ANOTHER_LONG_RANDOM_STRING' })).toThrow('JWT_SECRET is still a placeholder');
  });
});

describe('sign-ins', () => {
  const secret = process.env.JWT_SECRET;
  afterEach(() => {
    process.env.JWT_SECRET = secret;
  });

  it('are signed with JWT_SECRET as it is now, by HS256, and by nothing built in', () => {
    const { generateToken } = require('../middleware/auth');
    const user = { id: 'u1', email: 'admin@example.com', role: 'admin' };
    process.env.JWT_SECRET = REAL;
    const token = generateToken(user);
    expect(jwt.verify(token, REAL, { algorithms: ['HS256'] })).toMatchObject({ userId: 'u1', role: 'admin' });
    expect(() => jwt.verify(token, 'croom-dev-secret-change-in-production')).toThrow();
    delete process.env.JWT_SECRET;
    expect(() => generateToken(user)).toThrow('JWT_SECRET is not set');
  });
});

describe('the backend', () => {
  const secret = process.env.JWT_SECRET;
  afterEach(() => {
    process.env.JWT_SECRET = secret;
    jest.restoreAllMocks();
    jest.resetModules();
  });

  /** Load index.ts as `node dist/index.js` does, with the database, .env and the process's exit stood in for. */
  async function start(value: string | undefined) {
    if (value === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = value;
    const initDatabase = jest.fn(async () => {
      throw new Error('stop here: this test has no database');
    });
    const errors: string[] = [];
    const exit = jest.spyOn(process, 'exit').mockImplementation((() => undefined) as never);
    jest.isolateModules(() => {
      jest.doMock('dotenv/config', () => ({}));
      jest.doMock('../models', () => ({ initDatabase, User: {} }));
      jest.doMock('../services/logger', () => ({
        oneLine: String,
        logger: { info: jest.fn(), warn: jest.fn(), http: jest.fn(), debug: jest.fn(), error: (...said: unknown[]) => errors.push(said.map(String).join(' ')) },
      }));
      require('../index');
    });
    for (let turn = 0; turn < 20 && !exit.mock.calls.length; turn++) await new Promise((resolve) => setImmediate(resolve));
    return { initDatabase, errors, exit };
  }

  it.each([
    ['none at all', undefined, 'JWT_SECRET is not set'],
    ['an empty one', '', 'JWT_SECRET is not set'],
    ['the example value', 'REPLACE_WITH_ANOTHER_LONG_RANDOM_STRING', 'JWT_SECRET is still a placeholder'],
    ['the old built-in default', 'croom-dev-secret-change-in-production', 'JWT_SECRET is still a placeholder'],
    ['a short one', 'y', 'JWT_SECRET is shorter than 32 characters'],
  ])('does not start with %s, and does not touch the database', async (_name, value, words) => {
    const { initDatabase, errors, exit } = await start(value);
    expect(exit).toHaveBeenCalledWith(1);
    expect(initDatabase).not.toHaveBeenCalled();
    expect(errors.join('\n')).toContain(words);
  });

  it('goes on to the database with a real one', async () => {
    const { initDatabase, errors, exit } = await start(REAL);
    expect(initDatabase).toHaveBeenCalledTimes(1);
    expect(exit).toHaveBeenCalledWith(1); // the stand-in database's refusal, not the secret's
    expect(errors.join('\n')).not.toContain('JWT_SECRET');
  });
});
