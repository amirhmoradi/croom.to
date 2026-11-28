/**
 * Croom Dashboard Backend
 *
 * Main entry point for the management dashboard API server.
 */

import { createServer } from 'http';
import { config } from 'dotenv';

import { logger } from './services/logger';
import { initDatabase, User } from './models';
import { ensureAdmin } from './bootstrap';
import { createApp } from './app';
import { WebSocketServer } from './websocket/server';

// Load environment variables
config();

const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || '0.0.0.0';

async function main() {
  logger.info('Starting Croom Dashboard Backend...');

  // Initialize database
  await initDatabase();
  logger.info('Database initialized');
  await ensureAdmin(User, process.env);

  // Create the Express app (app.ts) and its HTTP server
  const app = createApp();
  const server = createServer(app);

  // Initialize WebSocket server for real-time device communication
  const wsServer = new WebSocketServer(server);
  logger.info('WebSocket server initialized');

  // Start server
  server.listen(Number(PORT), HOST, () => {
    logger.info(`Dashboard backend running on http://${HOST}:${PORT}`);
    logger.info(`WebSocket server running on ws://${HOST}:${PORT}/ws`);
  });

  // Graceful shutdown
  process.on('SIGTERM', async () => {
    logger.info('SIGTERM received, shutting down...');
    wsServer.close();
    server.close(() => {
      logger.info('Server closed');
      process.exit(0);
    });
  });

  process.on('SIGINT', async () => {
    logger.info('SIGINT received, shutting down...');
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
