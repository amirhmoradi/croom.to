/**
 * Helmet options for a dashboard served over plain HTTP on the office network.
 * Helmet's default content security policy carries upgrade-insecure-requests,
 * which makes browsers fetch the page's own assets over HTTPS and show a blank
 * page; everything else stays at helmet's defaults.
 */

import helmet, { HelmetOptions } from 'helmet';

export function helmetOptions(): HelmetOptions {
  const directives = {
    ...helmet.contentSecurityPolicy.getDefaultDirectives(),
    'upgrade-insecure-requests': null,
  };
  return { contentSecurityPolicy: { directives } };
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
