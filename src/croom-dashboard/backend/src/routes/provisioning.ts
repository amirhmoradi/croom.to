/**
 * Device provisioning routes (spec 2026-11-29 dashboard device authentication).
 *
 * 1. An admin creates an enrolment token on the Provisioning page: for a new
 *    room, or for a room that is already listed and must enrol again (it was
 *    enrolled before device keys, or its SD card was replaced). The token is
 *    shown once; the database keeps its hash and when it stops working.
 * 2. The room sends the token to /api/provisioning/enroll, once. The token is
 *    used up in the same statement that stores the hash of the room's new
 *    device key, so two rooms cannot both enrol with one token.
 * 3. The room gets its id and its key, keeps the key in a private file, and
 *    proves itself with it on the WebSocket from then on (websocket/server.ts).
 */

import { Router, Request, Response } from 'express';
import { Op } from 'sequelize';
import { Device } from '../models';
import { authMiddleware, AuthRequest, requireRole } from '../middleware/auth';
import { attemptLimiter, ENROLMENT_ATTEMPTS } from '../middleware/rateLimit';
import { createSecret, hashSecret } from '../services/deviceCredentials';
import { logger, oneLine } from '../services/logger';
import { DeviceGateway } from '../websocket/server';

export const DEFAULT_TOKEN_HOURS = 24;
/** A week: long enough to post a token to another office, short enough that a forgotten one dies. */
export const MAX_TOKEN_HOURS = 168;
export const INVALID_TOKEN = 'Invalid or expired enrollment token';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HOUR = 60 * 60 * 1000;

function text(value: unknown, max: number): value is string {
  return typeof value === 'string' && value.length <= max;
}

/** A token or a key is in the answer: nothing on the way may keep a copy. */
function noStore(res: Response): void {
  res.set('Cache-Control', 'no-store');
}

export function createProvisioningRouter(gateway?: DeviceGateway): Router {
  const provisioningRouter = Router();

  // Enrolment is open to anyone who holds a token, so refused tokens are counted.
  const enrollLimiter = attemptLimiter(ENROLMENT_ATTEMPTS);

  // Generate enrollment token (admin only): for a new room, or with deviceId for a room that enrols again
  provisioningRouter.post(
    '/token',
    authMiddleware,
    requireRole('admin'),
    async (req: AuthRequest, res: Response) => {
      try {
        const { roomName, location = '', expiresInHours = DEFAULT_TOKEN_HOURS, deviceId } = req.body || {};

        if (typeof expiresInHours !== 'number' || !Number.isFinite(expiresInHours) || expiresInHours <= 0 || expiresInHours > MAX_TOKEN_HOURS) {
          res.status(400).json({ error: `A token lasts at most ${MAX_TOKEN_HOURS} hours` });
          return;
        }

        const token = createSecret();
        const pending = {
          enrollmentTokenHash: hashSecret(token),
          enrollmentExpiresAt: new Date(Date.now() + expiresInHours * HOUR),
        };

        let device: Device | null;
        if (deviceId !== undefined) {
          device = typeof deviceId === 'string' && UUID.test(deviceId) ? await Device.findByPk(deviceId) : null;
          if (!device) {
            res.status(404).json({ error: 'Device not found' });
            return;
          }
          // The room keeps its row, its name and its history; a token that was still waiting for it is replaced.
          await device.update(pending);
          logger.info(`Enrollment token created for device ${device.id} to enrol again`);
        } else {
          if (!text(roomName, 255) || !roomName.trim()) {
            res.status(400).json({ error: 'Room name required' });
            return;
          }
          if (!text(location, 255)) {
            res.status(400).json({ error: 'Location must be text' });
            return;
          }
          device = await Device.create({
            name: `device-${token.slice(0, 8)}`,
            roomName: roomName.trim(),
            location: location.trim(),
            status: 'provisioning',
            platform: 'unknown',
            softwareVersion: 'unknown',
            ...pending,
          });
          logger.info(`Enrollment token created for room ${oneLine(roomName)}`);
        }

        noStore(res);
        res.status(201).json({
          token,
          deviceId: device.id,
          roomName: device.roomName,
          reEnrolment: deviceId !== undefined,
          expiresAt: pending.enrollmentExpiresAt.toISOString(),
          enrollmentUrl: `${process.env.BASE_URL || 'http://localhost:3001'}/api/provisioning/enroll`,
        });
      } catch (error) {
        logger.error('Error creating enrollment token:', error);
        res.status(500).json({ error: 'Failed to create token' });
      }
    }
  );

  // Device enrollment (called by device during setup)
  provisioningRouter.post('/enroll', enrollLimiter, async (req: Request, res: Response) => {
    try {
      const { token, deviceInfo } = req.body || {};

      if (typeof token !== 'string' || !token) {
        res.status(400).json({ error: 'Enrollment token required' });
        return;
      }

      const info = deviceInfo === undefined ? {} : deviceInfo;
      if (typeof info !== 'object' || info === null || Array.isArray(info)
        || (info.name !== undefined && !text(info.name, 255))
        || (info.platform !== undefined && !text(info.platform, 50))
        || (info.softwareVersion !== undefined && !text(info.softwareVersion, 50))
        || (info.capabilities !== undefined && (typeof info.capabilities !== 'object' || info.capabilities === null || Array.isArray(info.capabilities)))) {
        res.status(400).json({ error: 'Invalid device information' });
        return;
      }

      // Find the device the token waits for; a token longer than any we hand out is nobody's
      const tokenHash = token.length <= 256 ? hashSecret(token) : null;
      const device = tokenHash ? await Device.findOne({ where: { enrollmentTokenHash: tokenHash } }) : null;

      if (!device || !device.enrollmentExpiresAt || new Date(device.enrollmentExpiresAt).getTime() <= Date.now()) {
        res.status(401).json({ error: INVALID_TOKEN });
        return;
      }

      // Use the token up and store the new key's hash in one statement: it changes the row only while the token is
      // still there, so of two rooms that send the same token at once, one gets the key and the other a refusal.
      const deviceKey = createSecret();
      const [claimed] = await Device.update(
        {
          name: info.name || device.name,
          platform: info.platform || 'unknown',
          softwareVersion: info.softwareVersion || 'unknown',
          capabilities: info.capabilities || {},
          status: 'offline', // online once its WebSocket has authenticated with the key
          enrollmentTokenHash: null,
          enrollmentExpiresAt: null,
          deviceKeyHash: hashSecret(deviceKey),
          lastSeen: new Date(),
        },
        { where: { id: device.id, enrollmentTokenHash: tokenHash } }
      );

      if (claimed !== 1) {
        res.status(401).json({ error: INVALID_TOKEN });
        return;
      }

      // A connection that authenticated with the key this one replaces is no longer the room.
      gateway?.disconnect(device.id, 'enrolled again');

      logger.info(`Device ${device.id} enrolled successfully`);

      // The key leaves the dashboard here and nowhere else: only its hash is kept
      noStore(res);
      res.json({
        deviceId: device.id,
        deviceKey,
        config: device.config,
        websocketUrl: `${process.env.WS_URL || 'ws://localhost:3001'}/ws`,
        message: 'Device enrolled successfully',
      });
    } catch (error) {
      logger.error('Error enrolling device:', error);
      res.status(500).json({ error: 'Enrollment failed' });
    }
  });

  // Get pending enrollments, and the rooms that must enrol again (admin only)
  provisioningRouter.get(
    '/pending',
    authMiddleware,
    requireRole('admin'),
    async (req: AuthRequest, res: Response) => {
      try {
        const devices = await Device.findAll({
          where: {
            [Op.or]: [{ status: 'provisioning' }, { enrollmentTokenHash: { [Op.ne]: null } }, { deviceKeyHash: null }],
          },
          order: [['createdAt', 'DESC']],
        });
        const now = Date.now();
        const live = (d: Device) => !!d.enrollmentTokenHash && !!d.enrollmentExpiresAt && new Date(d.enrollmentExpiresAt).getTime() > now;
        const waiting = devices.filter((d) => d.status === 'provisioning' || !!d.enrollmentTokenHash);

        res.json({
          pendingDevices: waiting.map((d) => ({
            id: d.id,
            roomName: d.roomName,
            location: d.location,
            createdAt: d.createdAt,
            expiresAt: d.enrollmentExpiresAt || null,
            hasToken: live(d),
            reEnrolment: d.status !== 'provisioning',
          })),
          // Enrolled before device keys, and no token waiting: each needs a new token once
          needEnrolment: devices
            .filter((d) => d.status !== 'provisioning' && !d.deviceKeyHash && !live(d))
            .map((d) => ({ id: d.id, roomName: d.roomName, location: d.location, lastSeen: d.lastSeen })),
        });
      } catch (error) {
        logger.error('Error getting pending enrollments:', error);
        res.status(500).json({ error: 'Failed to get pending enrollments' });
      }
    }
  );

  // Cancel enrollment (admin only): a room that never enrolled is removed; one that was to enrol again keeps its row
  provisioningRouter.delete(
    '/token/:deviceId',
    authMiddleware,
    requireRole('admin'),
    async (req: AuthRequest, res: Response) => {
      try {
        const device = UUID.test(req.params.deviceId) ? await Device.findByPk(req.params.deviceId) : null;

        if (!device) {
          res.status(404).json({ error: 'Device not found' });
          return;
        }

        if (device.status === 'provisioning') {
          await device.destroy();
        } else if (device.enrollmentTokenHash) {
          await device.update({ enrollmentTokenHash: null, enrollmentExpiresAt: null });
        } else {
          res.status(400).json({ error: 'Device already enrolled' });
          return;
        }

        logger.info(`Enrollment cancelled for device ${oneLine(req.params.deviceId)}`);

        res.json({ message: 'Enrollment cancelled' });
      } catch (error) {
        logger.error('Error cancelling enrollment:', error);
        res.status(500).json({ error: 'Failed to cancel enrollment' });
      }
    }
  );

  return provisioningRouter;
}
