import { Express } from 'express';
import { mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import { GENERAL_REQUESTS_PER_MINUTE, PASSWORD_ATTEMPTS } from '../middleware/rateLimit';
import { request, withServer } from './http';

/** The app as index.ts builds it, with its own copy of the routes and their counters. No request here reaches the database. */
function freshApp(env: NodeJS.ProcessEnv = {}): Express {
  let app: Express | undefined;
  jest.isolateModules(() => {
    app = require('../app').createApp(env);
  });
  return app as Express;
}

// The logger reads its level when it is loaded: keep "Serving the web app from" off the test output.
const logLevel = process.env.LOG_LEVEL;
beforeAll(() => {
  process.env.LOG_LEVEL = 'error';
});
afterAll(() => {
  if (logLevel === undefined) delete process.env.LOG_LEVEL;
  else process.env.LOG_LEVEL = logLevel;
});

const general = `${GENERAL_REQUESTS_PER_MINUTE};w=60`;
const json = { 'content-type': 'application/json' };

describe('createApp', () => {
  it('puts the whole API behind the general rate limit, before the token is looked at', async () => {
    await withServer(freshApp(), async (base) => {
      for (const route of ['/api/devices', '/api/metrics/summary', '/api/auth/me', '/api/provisioning/pending', '/api/nope']) {
        const res = await request(base + route);
        expect([route, res.status]).toEqual([route, route === '/api/nope' ? 404 : 401]);
        expect([route, res.headers['ratelimit-policy']]).toEqual([route, general]);
      }
      // One counter for the API: five requests so far.
      const sixth = await request(base + '/api/devices');
      expect(sixth.headers['ratelimit']).toContain(`remaining=${GENERAL_REQUESTS_PER_MINUTE - 6}`);
    });
  });

  it('keeps the health check outside the rate limits', async () => {
    await withServer(freshApp(), async (base) => {
      const res = await request(base + '/health');
      expect(res.status).toBe(200);
      expect(res.json().status).toBe('healthy');
      expect(res.headers['ratelimit-policy']).toBeUndefined();
    });
  });

  it('adds the attempt limit to sign-in and to enrolment', async () => {
    await withServer(freshApp(), async (base) => {
      // No email or password: refused with 400 before any user is looked up, and counted.
      const attempt = () => request(base + '/api/auth/login', { method: 'POST', headers: json, body: '{}' });
      for (let n = 1; n <= PASSWORD_ATTEMPTS; n++) {
        expect((await attempt()).status).toBe(400);
      }
      const refused = await attempt();
      expect(refused.status).toBe(429);
      expect(refused.headers['ratelimit-policy']).toBe(`${PASSWORD_ATTEMPTS};w=900`);
      // Enrolment has its own, larger count; the rest of the API still answers.
      const enroll = await request(base + '/api/provisioning/enroll', { method: 'POST', headers: json, body: '{}' });
      expect(enroll.status).toBe(400);
      expect((await request(base + '/api/devices')).status).toBe(401);
    });
  });

  it('serves the web app behind the general rate limit when STATIC_DIR holds one', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'app-'));
    writeFileSync(path.join(dir, 'index.html'), '<!doctype html><title>Croom</title><div id="root"></div>');
    await withServer(freshApp({ STATIC_DIR: dir }), async (base) => {
      const page = await request(base + '/devices/abc', { headers: { accept: 'text/html' } });
      expect(page.status).toBe(200);
      expect(page.text).toContain('id="root"');
      expect(page.headers['ratelimit-policy']).toBe(general);
    });
  });

  it('lets no other origin read the API unless CORS_ORIGIN lists it', async () => {
    const origin = 'https://admin.example.com';
    await withServer(freshApp(), async (base) => {
      const res = await request(base + '/api/devices', { headers: { origin } });
      expect(res.status).toBe(401);
      expect(res.headers['access-control-allow-origin']).toBeUndefined();
      expect(res.headers['access-control-allow-credentials']).toBeUndefined();
    });
    await withServer(freshApp({ CORS_ORIGIN: origin }), async (base) => {
      expect((await request(base + '/api/devices', { headers: { origin } })).headers['access-control-allow-origin']).toBe(origin);
      const other = await request(base + '/api/devices', { headers: { origin: 'https://evil.example' } });
      expect(other.headers['access-control-allow-origin']).toBeUndefined();
    });
  });

  it('trusts X-Forwarded-For only when TRUST_PROXY says a proxy is in front', () => {
    expect(freshApp().get('trust proxy')).toBe(false);
    expect(freshApp({ TRUST_PROXY: '1' }).get('trust proxy')).toBe(1);
  });
});
