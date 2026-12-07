/**
 * Serve the built web app from the same origin as the API (spec 2026-10-05,
 * section 4.4). Browser routes fall back to index.html so the app's router can
 * take over; API, WebSocket, health and metrics paths, and anything that does not want
 * HTML, fall through to the JSON 404. Everything from here on is read from
 * disk or is a 404, so it sits behind the general rate limit.
 */

import { existsSync } from 'fs';
import path from 'path';
import express, { Express, NextFunction, Request, Response } from 'express';
import { generalLimiter } from './middleware/rateLimit';

// /metrics is here for when METRICS_TOKEN is unset or refused: the route is not mounted then, and must stay a 404 (services/prometheus.ts)
const RESERVED = ['/api', '/ws', '/health', '/metrics'];

function isReserved(requestPath: string): boolean {
  return RESERVED.some((prefix) => requestPath === prefix || requestPath.startsWith(prefix + '/'));
}

export function serveWebApp(app: Express, dir: string): void {
  const index = path.join(dir, 'index.html');
  const limiter = generalLimiter();
  app.use(limiter);
  app.use(express.static(dir, { index: 'index.html' }));
  app.get('*', (req: Request, res: Response, next: NextFunction) => {
    if (isReserved(req.path) || !req.accepts('html')) {
      next();
      return;
    }
    res.sendFile(index);
  });
}

/** The directory to serve, or null when STATIC_DIR is unset or holds no index.html. */
export function webAppDir(env: NodeJS.ProcessEnv = process.env): string | null {
  const dir = env.STATIC_DIR;
  return dir && existsSync(path.join(dir, 'index.html')) ? dir : null;
}
