import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { corsOptions, helmetOptions } from '../security';
import { request, withServer } from './http';

describe('helmetOptions', () => {
  it('keeps helmet defaults but drops upgrade-insecure-requests for a plain-HTTP site', async () => {
    const app = express();
    app.use(helmet(helmetOptions()));
    app.get('/', (_req, res) => res.send('ok'));
    await withServer(app, async (base) => {
      const res = await request(base + '/');
      const csp = String(res.headers['content-security-policy'] || '');
      expect(csp).toContain("default-src 'self'");
      expect(csp).not.toContain('upgrade-insecure-requests');
      expect(res.headers['x-content-type-options']).toBe('nosniff');
    });
  });
});

describe('corsOptions', () => {
  const page = { origin: 'https://admin.example.com' };
  const asking = { ...page, 'access-control-request-method': 'POST', 'access-control-request-headers': 'authorization' };

  function app(env: NodeJS.ProcessEnv) {
    const a = express();
    a.use(cors(corsOptions(env)));
    a.post('/api/auth/login', (_req, res) => res.json({ ok: true }));
    return a;
  }

  it('allows no other origin unless CORS_ORIGIN lists it, and still answers the request', async () => {
    expect(corsOptions({})).toEqual({ origin: false });
    expect(corsOptions({ CORS_ORIGIN: ' ' })).toEqual({ origin: false });
    await withServer(app({}), async (base) => {
      // What the Vite dev server's proxy forwards: the browser's Origin header on a same-origin POST.
      const res = await request(base + '/api/auth/login', { method: 'POST', headers: { origin: 'http://localhost:3000' } });
      expect(res.status).toBe(200);
      expect(res.headers['access-control-allow-origin']).toBeUndefined();
      expect(res.headers['access-control-allow-credentials']).toBeUndefined();
      const preflight = await request(base + '/api/auth/login', { method: 'OPTIONS', headers: asking });
      expect(preflight.headers['access-control-allow-origin']).toBeUndefined();
      expect(preflight.headers['access-control-allow-headers']).toBeUndefined();
    });
  });

  it('does not take "*" for an answer', () => {
    expect(corsOptions({ CORS_ORIGIN: '*' })).toEqual({ origin: false });
    expect(corsOptions({ CORS_ORIGIN: '*, https://admin.example.com' })).toEqual({ origin: ['https://admin.example.com'] });
  });

  it('allows exactly the listed origins, without credentials', async () => {
    const env = { CORS_ORIGIN: 'https://admin.example.com, http://localhost:5173' };
    expect(corsOptions(env)).toEqual({ origin: ['https://admin.example.com', 'http://localhost:5173'] });
    await withServer(app(env), async (base) => {
      const listed = await request(base + '/api/auth/login', { method: 'POST', headers: page });
      expect(listed.headers['access-control-allow-origin']).toBe('https://admin.example.com');
      expect(listed.headers['access-control-allow-credentials']).toBeUndefined();
      const preflight = await request(base + '/api/auth/login', { method: 'OPTIONS', headers: asking });
      expect(preflight.status).toBe(204);
      expect(preflight.headers['access-control-allow-origin']).toBe('https://admin.example.com');
      expect(preflight.headers['access-control-allow-headers']).toBe('authorization');
      for (const origin of ['https://evil.example', 'https://admin.example.com.evil.example', 'null']) {
        const other = await request(base + '/api/auth/login', { method: 'POST', headers: { origin } });
        expect(other.status).toBe(200);
        expect(other.headers['access-control-allow-origin']).toBeUndefined();
      }
    });
  });
});
