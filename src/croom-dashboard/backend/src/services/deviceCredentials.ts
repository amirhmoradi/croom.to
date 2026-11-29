/**
 * The two secrets a room holds: the enrolment token it is given once, and the
 * device key it gets in exchange and keeps (spec 2026-11-29 dashboard device
 * authentication).
 *
 * Both are 32 bytes from the system's random source, written as 64 hex digits.
 * The database keeps only their SHA-256. A slow password hash (bcrypt, scrypt)
 * exists to make guessing a short, human-chosen secret expensive; these have
 * 256 bits of entropy, so there is nothing to guess, and a fast hash keeps a
 * WebSocket handshake cheap: a stranger cannot make the dashboard burn a
 * quarter of a second of CPU per attempt. The comparison is constant-time.
 */

import { createHash, randomBytes, timingSafeEqual } from 'crypto';

const HASH = /^[0-9a-f]{64}$/;
/** Longer than any secret this dashboard hands out; a longer one is refused unhashed. */
const MAX_SECRET_LENGTH = 256;

/** A new enrolment token or device key: 256 random bits as 64 hex digits. */
export function createSecret(): string {
  return randomBytes(32).toString('hex');
}

/** What the database keeps of a secret. */
export function hashSecret(secret: string): string {
  return createHash('sha256').update(secret, 'utf8').digest('hex');
}

/** Whether `secret` is the one `hash` was made from, in constant time. False for anything that is not a secret or not a hash. */
export function verifySecret(secret: unknown, hash: string | null | undefined): boolean {
  if (typeof secret !== 'string' || secret.length === 0 || secret.length > MAX_SECRET_LENGTH) return false;
  if (typeof hash !== 'string' || !HASH.test(hash)) return false;
  return timingSafeEqual(Buffer.from(hashSecret(secret), 'hex'), Buffer.from(hash, 'hex'));
}
