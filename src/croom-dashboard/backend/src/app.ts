/**
 * The Express app: the middleware, the API routes, the web app when there is
 * one, then the error and 404 handlers. index.ts gives it the database, the
 * HTTP server and the WebSocket; the tests run it without any of them.
 */

import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';

import { logger } from './services/logger';
import { serveWebApp, webAppDir } from './webapp';
import { corsOptions, helmetOptions, trustProxy } from './security';
import { generalLimiter } from './middleware/rateLimit';
import { createDeviceRouter } from './routes/devices';
import { authRouter } from './routes/auth';
import { metricsRouter } from './routes/metrics';
import { createProvisioningRouter } from './routes/provisioning';
import { prometheusHandler } from './services/prometheus';
import { errorHandler } from './middleware/errorHandler';
import { authMiddleware } from './middleware/auth';
import { DeviceGateway } from './websocket/server';

/** `gateway` is the devices' WebSocket, which commands to a room go through; the tests that need no room leave it out. */
export function createApp(env: NodeJS.ProcessEnv = process.env, gateway?: DeviceGateway): Express {
  const app = express();
  app.set('trust proxy', trustProxy(env));

  // Middleware
  app.use(helmet(helmetOptions()));
  app.use(cors(corsOptions(env)));
  app.use(compression());
  app.use(morgan('combined', { stream: { write: (msg) => logger.http(msg.trim()) } }));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Health check (unauthenticated, and outside the rate limits: Docker asks every 30 seconds)
  app.get('/health', (req, res) => {
    res.json({
      status: 'healthy',
      version: env.npm_package_version || '2.0.0-dev',
      timestamp: new Date().toISOString(),
    });
  });

  // The rooms for Prometheus, only with METRICS_TOKEN set: the token is its only guard (services/prometheus.ts).
  // Before the web app, whose catch-all would answer it otherwise; its own counter of the general rate limit.
  const prometheus = prometheusHandler(env, gateway);
  if (prometheus) {
    app.get('/metrics', generalLimiter(), prometheus);
  }

  // API routes, behind the general rate limit; sign-in, change of password and
  // enrolment add a stricter one of their own (middleware/rateLimit.ts).
  const apiLimiter = generalLimiter();
  app.use('/api', apiLimiter);
  app.use('/api/auth', authRouter);
  app.use('/api/provisioning', createProvisioningRouter(gateway)); // Token-based auth
  app.use('/api/devices', authMiddleware, createDeviceRouter(gateway));
  app.use('/api/metrics', authMiddleware, metricsRouter);

  // The built web app, when the image or the environment provides one.
  const webApp = webAppDir(env);
  if (webApp) {
    serveWebApp(app, webApp);
    logger.info(`Serving the web app from ${webApp}`);
  }

  // Error handling
  app.use(errorHandler);

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  return app;
}
