/**
 * Helmet options for a dashboard served over plain HTTP on the office network.
 * Helmet's default content security policy carries upgrade-insecure-requests,
 * which makes browsers fetch the page's own assets over HTTPS and show a blank
 * page; everything else stays at helmet's defaults.
 */

import { CorsOptions } from 'cors';
import helmet, { HelmetOptions } from 'helmet';

export function helmetOptions(): HelmetOptions {
  const directives = {
    ...helmet.contentSecurityPolicy.getDefaultDirectives(),
    'upgrade-insecure-requests': null,
  };
  return { contentSecurityPolicy: { directives } };
}

/**
 * Which other origins may call the API from a browser: none, unless
 * CORS_ORIGIN lists them (exact origins such as https://admin.example.com,
 * separated by commas). The web app is served from the API's own origin, the
 * Vite dev server proxies /api, and the devices are not browsers, so nothing
 * of Croom's needs it. "*" is not accepted, and no credentials are allowed
 * across origins: the API takes a bearer token, never a cookie.
 */
export function corsOptions(env: NodeJS.ProcessEnv = process.env): CorsOptions {
  const origins = (env.CORS_ORIGIN || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin && origin !== '*');
  return { origin: origins.length > 0 ? origins : false };
}

/**
 * Express's "trust proxy" setting, from TRUST_PROXY. Unset, browsers and
 * devices reach the backend directly and a client's address is its socket's:
 * X-Forwarded-For is ignored, so nobody can pick the address the rate limits
 * count. Behind a reverse proxy, set the number of proxies in front (usually
 * 1) or their addresses, as Express takes them. "true" is not accepted: it
 * would trust the header from anyone.
 */
export function trustProxy(env: NodeJS.ProcessEnv = process.env): number | string | false {
  const value = (env.TRUST_PROXY || '').trim();
  if (!value || value === 'true' || value === 'false') return false;
  return /^\d+$/.test(value) ? Number(value) : value;
}

export const JWT_SECRET_MIN_LENGTH = 32;

/** What every dashboard before device keys fell back to when JWT_SECRET was unset: anyone can read it in the source. */
const OLD_DEFAULT_JWT_SECRET = 'croom-dev-secret-change-in-production';

/**
 * What is wrong with a JWT_SECRET, in words, or null when it is a real one.
 * Sign-ins are signed with it, so a value anyone could know (none at all, the
 * `.env.example` placeholder, the old built-in default) lets anyone sign
 * themselves in as an admin.
 */
export function jwtSecretProblem(value: string | undefined): string | null {
  const secret = (value || '').trim();
  if (!secret) return 'is not set';
  if (/^REPLACE_WITH_/i.test(secret) || secret === OLD_DEFAULT_JWT_SECRET || /change[-_ ]?(me|this|it|in[-_ ]production)/i.test(secret)) {
    return 'is still a placeholder';
  }
  if (secret.length < JWT_SECRET_MIN_LENGTH) return `is shorter than ${JWT_SECRET_MIN_LENGTH} characters`;
  if (new Set(secret).size < 8) return 'is a few characters repeated';
  return null;
}

/**
 * The secret sign-ins are signed with. Throws, in words for the log, unless
 * JWT_SECRET is a real secret: index.ts calls it before anything else, so the
 * backend does not start without one.
 */
export function jwtSecret(env: NodeJS.ProcessEnv = process.env): string {
  const problem = jwtSecretProblem(env.JWT_SECRET);
  if (problem) {
    throw new Error(
      `JWT_SECRET ${problem}. The dashboard signs every sign-in with it and does not start without a real one: ` +
        `put ${JWT_SECRET_MIN_LENGTH} or more random characters in .env, for example the output of "openssl rand -hex 32" ` +
        '(installer/install-dashboard.sh writes one on a first install).'
    );
  }
  return (env.JWT_SECRET as string).trim();
}
