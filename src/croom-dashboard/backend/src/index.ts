/**
 * Croom Dashboard Backend
 *
 * Main entry point for the management dashboard API server.
 */

// Load .env first: the modules below read their settings as they are loaded
import 'dotenv/config';

import { createServer } from 'http';

import { logger } from './services/logger';
import { initDatabase, User } from './models';
import { ensureAdmin } from './bootstrap';
import { createApp } from './app';
import { jwtSecret } from './security';
import { WebSocketServer } from './websocket/server';
import { alertSettings, startRoomAlerts } from './services/alerts';

const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || '0.0.0.0';

async function main() {
  logger.info('Starting Croom Dashboard Backend...');

  // No start without a real JWT_SECRET: with a known one, anyone can sign themselves in (security.ts)
  jwtSecret();
  // Nor with alert settings that cannot work: an alert that silently never comes is worse (services/alerts.ts)
  const alerts = alertSettings(process.env);

  // Initialize database
  await initDatabase();
  logger.info('Database initialized');
  await ensureAdmin(User, process.env);

  // The devices' WebSocket, which the routes send commands through; then the Express app (app.ts) and its HTTP server
  const wsServer = new WebSocketServer();
  // The alerts start before the rooms can connect: none is connected yet, and each has its minutes to come back
  const roomAlerts = await startRoomAlerts(alerts, wsServer);
  const app = createApp(process.env, wsServer);
  const server = createServer(app);
  wsServer.listen(server);
  logger.info('WebSocket server initialized');

  // Start server
  server.listen(Number(PORT), HOST, () => {
    logger.info(`Dashboard backend running on http://${HOST}:${PORT}`);
    logger.info(`WebSocket server running on ws://${HOST}:${PORT}/ws`);
  });

  // Graceful shutdown
  process.on('SIGTERM', async () => {
    logger.info('SIGTERM received, shutting down...');
    roomAlerts?.stop();
    wsServer.close();
    server.close(() => {
      logger.info('Server closed');
      process.exit(0);
    });
  });

  process.on('SIGINT', async () => {
    logger.info('SIGINT received, shutting down...');
    roomAlerts?.stop();
    wsServer.close();
    server.close(() => {
      logger.info('Server closed');
      process.exit(0);
    });
  });
}

main().catch((err) => {
  logger.error('Failed to start server:', err);
  process.exit(1);
});
