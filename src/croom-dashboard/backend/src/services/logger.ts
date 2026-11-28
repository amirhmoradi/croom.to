/**
 * Logger service using Winston.
 */

import path from 'path';
import winston from 'winston';

const logLevel = process.env.LOG_LEVEL || 'info';

export const logger = winston.createLogger({
  level: logLevel,
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'croom-dashboard' },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),
  ],
});

/**
 * A value that came with a request or from a device, for a log message: its
 * line breaks are removed, so it cannot end the entry and start a forged one.
 */
export function oneLine(value: unknown): string {
  return String(value).replace(/\n|\r/g, '');
}

// Log files only when asked for; under Docker everything stays on stdout.
const logDir = process.env.LOG_DIR;
if (logDir) {
  logger.add(new winston.transports.File({ filename: path.join(logDir, 'error.log'), level: 'error' }));
  logger.add(new winston.transports.File({ filename: path.join(logDir, 'combined.log') }));
}
