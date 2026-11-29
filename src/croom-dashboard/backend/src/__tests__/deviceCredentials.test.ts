import crypto, { createHash } from 'crypto';
import { createSecret, hashSecret, verifySecret } from '../services/deviceCredentials';

describe('device keys and enrolment tokens', () => {
  it('are 256 random bits as 64 hex digits, never the same twice', () => {
    const secrets = new Set(Array.from({ length: 50 }, createSecret));
    expect(secrets.size).toBe(50);
    for (const secret of secrets) expect(secret).toMatch(/^[0-9a-f]{64}$/);
  });

  it('are kept as their SHA-256, which is not the secret', () => {
    const secret = createSecret();
    expect(hashSecret(secret)).toBe(createHash('sha256').update(secret).digest('hex'));
    expect(hashSecret(secret)).not.toContain(secret);
    // The database upgrade hashes a waiting token with PostgreSQL's sha256 of its UTF-8 text: the same digest.
    expect(hashSecret('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });

  it('are compared in constant time, on the digests', () => {
    const compare = jest.spyOn(crypto, 'timingSafeEqual');
    const secret = createSecret();
    expect(verifySecret(secret, hashSecret(secret))).toBe(true);
    expect(verifySecret(createSecret(), hashSecret(secret))).toBe(false);
    expect(compare).toHaveBeenCalledTimes(2);
    for (const [a, b] of compare.mock.calls) expect([a.byteLength, b.byteLength]).toEqual([32, 32]);
    compare.mockRestore();
  });

  it('refuse what is not a secret or not a hash', () => {
    const secret = createSecret();
    const hash = hashSecret(secret);
    for (const notASecret of [undefined, null, '', 42, {}, [secret], 'x'.repeat(257)]) {
      expect(verifySecret(notASecret, hash)).toBe(false);
    }
    // A room with no key in the database lets nobody in, whatever is sent: not the empty key, not the hash of nothing.
    for (const notAHash of [undefined, null, '', secret.slice(0, 10), hash.toUpperCase(), 'z'.repeat(64)]) {
      expect(verifySecret(secret, notAHash)).toBe(false);
      expect(verifySecret('', notAHash)).toBe(false);
    }
    // Handing the stored hash over as the key does not pass.
    expect(verifySecret(hash, hash)).toBe(false);
  });
});
