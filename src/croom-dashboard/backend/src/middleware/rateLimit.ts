/**
 * Rate limits, counted per client address in this process's memory.
 *
 * The general limit covers the API and the web app. A signed-in browser asks
 * for a few requests every 30 seconds and a page load is under twenty, so 600
 * a minute is far above normal use and still stops one address from keeping
 * the dashboard busy. Devices do not come near it: after the one enrolment
 * request, heartbeats, status and meeting events travel over the WebSocket,
 * which Express middleware never sees.
 *
 * The attempt limit covers the places where a secret can be guessed: sign-in,
 * change of password and device enrolment. Only refused attempts count, so
 * people signing in and rooms enrolling with a good token never reach it,
 * however many share one address.
 *
 * The client address is the socket's unless TRUST_PROXY says a reverse proxy
 * is in front (security.ts).
 */

import rateLimit from 'express-rate-limit';

const MINUTE = 60 * 1000;

export const GENERAL_REQUESTS_PER_MINUTE = 600;
export const ATTEMPT_WINDOW_MINUTES = 15;
/** Refused sign-ins, or refused changes of password, per address and window. */
export const PASSWORD_ATTEMPTS = 10;
/**
 * Refused enrolments per address and window. Higher than for passwords: the
 * token is 122 random bits, and a room left with a used token retries once a
 * minute, which must not lock out the next room behind the same address.
 */
export const ENROLMENT_ATTEMPTS = 100;

/** The general limit: one counter per place it is mounted. */
export function generalLimiter() {
  return rateLimit({
    windowMs: MINUTE,
    limit: GENERAL_REQUESTS_PER_MINUTE,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many requests, try again in a minute' },
  });
}

/** A limit on refused attempts; a request answered below 400 is not counted. */
export function attemptLimiter(attempts: number) {
  return rateLimit({
    windowMs: ATTEMPT_WINDOW_MINUTES * MINUTE,
    limit: attempts,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: `Too many attempts, try again in ${ATTEMPT_WINDOW_MINUTES} minutes` },
  });
}
