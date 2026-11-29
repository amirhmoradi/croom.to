import bcrypt from 'bcrypt';
import express from 'express';
import { ENROLMENT_ATTEMPTS, GENERAL_REQUESTS_PER_MINUTE, PASSWORD_ATTEMPTS, generalLimiter } from '../middleware/rateLimit';
import { trustProxy } from '../security';
import { request, withServer } from './http';

/**
 * The routers keep their limiters for the life of the module, so each test
 * loads its own copy of the routes, and of the models it stubs: no database
 * is asked anything.
 */
function freshRoutes() {
  let routes: any;
  jest.isolateModules(() => {
    const models = require('../models');
    routes = {
      authRouter: require('../routes/auth').authRouter,
      provisioningRouter: require('../routes/provisioning').createProvisioningRouter(),
      generateToken: require('../middleware/auth').generateToken,
      User: models.User,
      Device: models.Device,
    };
  });
  return routes;
}

function api(routes: any, configure: (a: express.Express) => void = () => {}) {
  const a = express();
  configure(a);
  a.use(express.json());
  a.use('/api/auth', routes.authRouter);
  a.use('/api/provisioning', routes.provisioningRouter);
  return a;
}

// The routes log every sign-in and enrolment; keep hundreds of them off the test output.
const logLevel = process.env.LOG_LEVEL;
beforeAll(() => {
  process.env.LOG_LEVEL = 'error';
});
afterAll(() => {
  if (logLevel === undefined) delete process.env.LOG_LEVEL;
  else process.env.LOG_LEVEL = logLevel;
});

const post = (url: string, body: object, headers: Record<string, string> = {}) =>
  request(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });

const guess = (base: string, n: number, headers: Record<string, string> = {}) =>
  post(`${base}/api/auth/login`, { email: 'admin@example.com', password: `guess-${n}` }, headers);

describe('sign-in', () => {
  it('answers 429 after ten refused attempts from one address, without looking the user up again', async () => {
    const routes = freshRoutes();
    const findOne = jest.spyOn(routes.User, 'findOne').mockResolvedValue(null);
    await withServer(api(routes), async (base) => {
      for (let n = 1; n <= PASSWORD_ATTEMPTS; n++) {
        expect((await guess(base, n)).status).toBe(401);
      }
      const refused = await guess(base, PASSWORD_ATTEMPTS + 1);
      expect(refused.status).toBe(429);
      expect(refused.json()).toEqual({ error: 'Too many attempts, try again in 15 minutes' });
      expect(Number(refused.headers['retry-after'])).toBeGreaterThan(0);
      expect(Number(refused.headers['retry-after'])).toBeLessThanOrEqual(15 * 60);
      expect(refused.headers['ratelimit-policy']).toBe(`${PASSWORD_ATTEMPTS};w=900`);
      expect(findOne).toHaveBeenCalledTimes(PASSWORD_ATTEMPTS);
    });
  });

  it('refuses the right password too once the address is over the limit', async () => {
    const routes = freshRoutes();
    const user = { id: 'u1', email: 'admin@example.com', name: 'Admin', role: 'admin', passwordHash: bcrypt.hashSync('right', 4) };
    jest.spyOn(routes.User, 'findOne').mockResolvedValue(user);
    await withServer(api(routes), async (base) => {
      for (let n = 1; n <= PASSWORD_ATTEMPTS; n++) {
        expect((await guess(base, n)).status).toBe(401);
      }
      const late = await post(`${base}/api/auth/login`, { email: user.email, password: 'right' });
      expect(late.status).toBe(429);
    });
  });

  it('does not count people who sign in', async () => {
    const routes = freshRoutes();
    const user = { id: 'u1', email: 'admin@example.com', name: 'Admin', role: 'admin', passwordHash: bcrypt.hashSync('right', 4) };
    jest.spyOn(routes.User, 'findOne').mockResolvedValue(user);
    await withServer(api(routes), async (base) => {
      for (let n = 1; n <= PASSWORD_ATTEMPTS * 2; n++) {
        const res = await post(`${base}/api/auth/login`, { email: user.email, password: 'right' });
        expect(res.status).toBe(200);
        expect(res.json().user.email).toBe(user.email);
      }
      // One slip after all of those is still an ordinary refusal.
      expect((await guess(base, 1)).status).toBe(401);
    });
  });

  it('does not let a client pick its own address with X-Forwarded-For when no proxy is trusted', async () => {
    const routes = freshRoutes();
    jest.spyOn(routes.User, 'findOne').mockResolvedValue(null);
    // express-rate-limit says once on the console that the header was unexpected.
    const said = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      await withServer(api(routes, (a) => a.set('trust proxy', trustProxy({}))), async (base) => {
        for (let n = 1; n <= PASSWORD_ATTEMPTS; n++) {
          expect((await guess(base, n, { 'x-forwarded-for': `203.0.113.${n}` })).status).toBe(401);
        }
        expect((await guess(base, 99, { 'x-forwarded-for': '203.0.113.99' })).status).toBe(429);
      });
    } finally {
      said.mockRestore();
    }
  });

  it('counts each client behind a trusted proxy on its own', async () => {
    const routes = freshRoutes();
    jest.spyOn(routes.User, 'findOne').mockResolvedValue(null);
    await withServer(api(routes, (a) => a.set('trust proxy', trustProxy({ TRUST_PROXY: '1' }))), async (base) => {
      const one = { 'x-forwarded-for': '203.0.113.1' };
      for (let n = 1; n <= PASSWORD_ATTEMPTS; n++) {
        expect((await guess(base, n, one)).status).toBe(401);
      }
      expect((await guess(base, 99, one)).status).toBe(429);
      expect((await guess(base, 1, { 'x-forwarded-for': '203.0.113.2' })).status).toBe(401);
    });
  });
});

describe('change of password', () => {
  it('answers 429 after ten wrong current passwords', async () => {
    const routes = freshRoutes();
    const user = { id: 'u1', email: 'admin@example.com', passwordHash: bcrypt.hashSync('right', 4), update: jest.fn() };
    jest.spyOn(routes.User, 'findByPk').mockResolvedValue(user);
    const authorization = `Bearer ${routes.generateToken({ id: 'u1', email: user.email, role: 'admin' })}`;
    const change = (base: string) =>
      post(`${base}/api/auth/change-password`, { currentPassword: 'wrong', newPassword: 'new-secret' }, { authorization });
    await withServer(api(routes), async (base) => {
      for (let n = 1; n <= PASSWORD_ATTEMPTS; n++) {
        expect((await change(base)).status).toBe(401);
      }
      expect((await change(base)).status).toBe(429);
      expect(user.update).not.toHaveBeenCalled();
    });
  });
});

describe('device enrolment', () => {
  it('answers 429 after a hundred refused tokens, and has its own count', async () => {
    const routes = freshRoutes();
    const findDevice = jest.spyOn(routes.Device, 'findOne').mockResolvedValue(null);
    jest.spyOn(routes.User, 'findOne').mockResolvedValue(null);
    const enroll = (base: string, n: number) => post(`${base}/api/provisioning/enroll`, { token: `not-a-token-${n}` });
    await withServer(api(routes), async (base) => {
      for (let n = 1; n <= ENROLMENT_ATTEMPTS; n++) {
        expect((await enroll(base, n)).status).toBe(401);
      }
      const refused = await enroll(base, ENROLMENT_ATTEMPTS + 1);
      expect(refused.status).toBe(429);
      expect(refused.headers['ratelimit-policy']).toBe(`${ENROLMENT_ATTEMPTS};w=900`);
      expect(findDevice).toHaveBeenCalledTimes(ENROLMENT_ATTEMPTS);
      // Sign-in is counted apart from enrolment.
      expect((await guess(base, 1)).status).toBe(401);
    });
  });

  it('does not count rooms that enrol', async () => {
    const routes = freshRoutes();
    const device = { id: 'd1', name: 'device-1', status: 'provisioning', config: {}, enrollmentExpiresAt: new Date(Date.now() + 3600 * 1000) };
    jest.spyOn(routes.Device, 'findOne').mockResolvedValue(device);
    jest.spyOn(routes.Device, 'update').mockResolvedValue([1]); // the token was still there: this room used it up
    await withServer(api(routes), async (base) => {
      for (let n = 1; n <= ENROLMENT_ATTEMPTS + 20; n++) {
        const res = await post(`${base}/api/provisioning/enroll`, { token: `token-${n}`, deviceInfo: { name: `room-${n}` } });
        expect(res.status).toBe(200);
      }
    });
  });
});

describe('the general limit', () => {
  function app() {
    const a = express();
    a.get('/health', (_req, res) => res.json({ status: 'healthy' }));
    a.use('/api', generalLimiter());
    a.get('/api/devices', (_req, res) => res.json({ devices: [] }));
    return a;
  }

  it('allows 600 requests a minute from one address, then answers 429 until the minute is over', async () => {
    await withServer(app(), async (base) => {
      const first = await request(`${base}/api/devices`);
      expect(first.status).toBe(200);
      expect(first.headers['ratelimit-policy']).toBe(`${GENERAL_REQUESTS_PER_MINUTE};w=60`);
      expect(first.headers['ratelimit']).toContain(`remaining=${GENERAL_REQUESTS_PER_MINUTE - 1}`);
      for (let n = 2; n <= GENERAL_REQUESTS_PER_MINUTE; n++) {
        expect((await request(`${base}/api/devices`)).status).toBe(200);
      }
      const refused = await request(`${base}/api/devices`);
      expect(refused.status).toBe(429);
      expect(refused.json()).toEqual({ error: 'Too many requests, try again in a minute' });
      expect(Number(refused.headers['retry-after'])).toBeLessThanOrEqual(60);
      // The health check is outside it: Docker and monitors keep getting an answer.
      const health = await request(`${base}/health`);
      expect(health.status).toBe(200);
      expect(health.headers['ratelimit-policy']).toBeUndefined();
    });
  });
});

describe('trustProxy', () => {
  it('trusts no proxy unless TRUST_PROXY names how many or which', () => {
    expect(trustProxy({})).toBe(false);
    expect(trustProxy({ TRUST_PROXY: '' })).toBe(false);
    expect(trustProxy({ TRUST_PROXY: 'false' })).toBe(false);
    expect(trustProxy({ TRUST_PROXY: 'true' })).toBe(false);
    expect(trustProxy({ TRUST_PROXY: ' 1 ' })).toBe(1);
    expect(trustProxy({ TRUST_PROXY: 'loopback, 10.0.0.0/8' })).toBe('loopback, 10.0.0.0/8');
  });
});
