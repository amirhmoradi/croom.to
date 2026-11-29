/**
 * Device management routes.
 *
 * What the dashboard can do to a room is two things, both carried out by the
 * room and answered only once the room has acknowledged (websocket/server.ts):
 * read its status, and set its name and location. The room applies the second
 * through its own Settings, so its config and its pages agree with what the
 * dashboard then shows. There is no shell, no reboot and no software update
 * from here.
 */

import { Router, Response } from 'express';
import { Device } from '../models';
import { AuthRequest, requireRole } from '../middleware/auth';
import { logger, oneLine } from '../services/logger';
import { summarizeRoomDevices, viewRoomDevices } from '../services/roomDevices';
import { CommandError, CommandResult, DeviceGateway } from '../websocket/server';

/** The commands the dashboard sends. `configure_room` goes out from PUT /:id; POST /:id/command takes the rest. */
export const COMMANDS = ['get_status'] as const;
export const UNKNOWN_COMMAND =
  "Unknown command. The dashboard reads a room's status (get_status) and sets its name and location; " +
  'it does not reboot or update a room, and runs no command on it.';
export const ROOM_FIELDS =
  "Send the room's name (roomName), its location, or both, as text of at most 255 characters: nothing else of a room is changed from the dashboard";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NOT_ANSWERED: Record<CommandError['reason'], number> = { offline: 409, disconnected: 409, timeout: 504, busy: 503 };

/** A room as the web app is given it; `current` is whether the list of its own devices is as things are now (it is connected, and reporting). */
function view(d: Device, current: boolean) {
  return {
    id: d.id,
    name: d.name,
    roomName: d.roomName,
    location: d.location,
    status: d.status,
    platform: d.platform,
    softwareVersion: d.softwareVersion,
    lastSeen: d.lastSeen,
    capabilities: d.capabilities,
    // Enrolled before device keys: it cannot connect until it enrols again (Provisioning). The key's hash never leaves the database.
    needsEnrollment: d.status !== 'provisioning' && !d.deviceKeyHash,
    // The room's table screens and door signs, counted; null for a room that does not report them (services/roomDevices.ts)
    roomDevices: summarizeRoomDevices(d.roomDevices, current),
  };
}

export function createDeviceRouter(gateway?: DeviceGateway): Router {
  const deviceRouter = Router();

  const find = async (id: string): Promise<Device | null> => (UUID.test(id) ? Device.findByPk(id) : null);
  // A room that is connected and has sent its list on this connection keeps it up to date; of any other the list is as it last was
  const current = (d: Device): boolean => gateway?.reportsDevices(d.id) === true;

  /** Send a command and wait for the room. The room's answer, or null after answering the request with why there is none. */
  const ask = async (res: Response, device: Device, command: string, params: Record<string, unknown> = {}): Promise<CommandResult | null> => {
    if (!gateway) {
      res.status(503).json({ error: 'The devices are not connected to this process' });
      return null;
    }
    try {
      const result = await gateway.command(device.id, command, params);
      logger.info(`Command ${command} ${result.success ? 'acknowledged' : 'refused'} by device ${device.id}`);
      return result;
    } catch (error) {
      if (error instanceof CommandError) {
        logger.warn(`Command ${command} not acknowledged by device ${device.id}: ${error.message}`);
        res.status(NOT_ANSWERED[error.reason]).json({ error: error.message, reason: error.reason });
        return null;
      }
      throw error;
    }
  };

  // List all devices
  deviceRouter.get('/', async (req: AuthRequest, res: Response) => {
    try {
      const devices = await Device.findAll({
        order: [['roomName', 'ASC']],
      });

      res.json({
        devices: devices.map((d) => view(d, current(d))),
        total: devices.length,
      });
    } catch (error) {
      logger.error('Error listing devices:', error);
      res.status(500).json({ error: 'Failed to list devices' });
    }
  });

  // Get device status summary
  deviceRouter.get('/summary/status', async (req: AuthRequest, res: Response) => {
    try {
      const devices = await Device.findAll();

      const summary = {
        total: devices.length,
        online: devices.filter((d) => d.status === 'online').length,
        offline: devices.filter((d) => d.status === 'offline').length,
        error: devices.filter((d) => d.status === 'error').length,
        provisioning: devices.filter((d) => d.status === 'provisioning').length,
      };

      res.json(summary);
    } catch (error) {
      logger.error('Error getting status summary:', error);
      res.status(500).json({ error: 'Failed to get status summary' });
    }
  });

  // Get device by ID
  deviceRouter.get('/:id', async (req: AuthRequest, res: Response) => {
    try {
      const device = await find(req.params.id);

      if (!device) {
        res.status(404).json({ error: 'Device not found' });
        return;
      }

      res.json({
        ...view(device, current(device)),
        // Each of the room's own devices, as the room last reported them: read-only, the dashboard asks nothing of them
        roomDevices: viewRoomDevices(device.roomDevices, current(device)),
        config: device.config,
        createdAt: device.createdAt,
        updatedAt: device.updatedAt,
      });
    } catch (error) {
      logger.error('Error getting device:', error);
      res.status(500).json({ error: 'Failed to get device' });
    }
  });

  // Set the room's name and location: sent to the room, and recorded here once the room has saved them
  deviceRouter.put('/:id', requireRole('admin', 'operator'), async (req: AuthRequest, res: Response) => {
    try {
      const body = req.body || {};
      const keys = Object.keys(body);
      const { roomName, location } = body;
      if (keys.length === 0 || keys.some((key) => key !== 'roomName' && key !== 'location')
        || keys.some((key) => typeof body[key] !== 'string' || body[key].length > 255)
        || (roomName !== undefined && !roomName.trim())) {
        res.status(400).json({ error: ROOM_FIELDS });
        return;
      }

      const device = await find(req.params.id);
      if (!device) {
        res.status(404).json({ error: 'Device not found' });
        return;
      }

      const room = {
        ...(roomName !== undefined && { name: roomName.trim() }),
        ...(location !== undefined && { location: location.trim() }),
      };
      const result = await ask(res, device, 'configure_room', room);
      if (!result) return;
      if (!result.success) {
        res.status(409).json({ error: result.error || 'The room refused the change', refused: true });
        return;
      }

      await device.update({
        ...(room.name !== undefined && { roomName: room.name }),
        ...(room.location !== undefined && { location: room.location }),
      });

      res.json({
        message: 'The room saved the change',
        device: {
          id: device.id,
          name: device.name,
          roomName: device.roomName,
          location: device.location,
        },
        result: result.data || {},
      });
    } catch (error) {
      logger.error('Error updating device:', error);
      res.status(500).json({ error: 'Failed to update device' });
    }
  });

  // Delete device
  deviceRouter.delete('/:id', requireRole('admin'), async (req: AuthRequest, res: Response) => {
    try {
      const device = await find(req.params.id);

      if (!device) {
        res.status(404).json({ error: 'Device not found' });
        return;
      }

      await device.destroy();
      gateway?.disconnect(device.id, 'removed from the dashboard');

      res.json({ message: 'Device deleted' });
    } catch (error) {
      logger.error('Error deleting device:', error);
      res.status(500).json({ error: 'Failed to delete device' });
    }
  });

  // Send a command to the room and answer with what the room answered
  deviceRouter.post('/:id/command', requireRole('admin', 'operator'), async (req: AuthRequest, res: Response) => {
    try {
      const device = await find(req.params.id);

      if (!device) {
        res.status(404).json({ error: 'Device not found' });
        return;
      }

      const { command } = req.body || {};

      if (!command) {
        res.status(400).json({ error: 'Command required' });
        return;
      }
      if (!(COMMANDS as readonly unknown[]).includes(command)) {
        logger.warn(`Command ${oneLine(command).slice(0, 50)} refused for device ${device.id}: not one the dashboard sends`);
        res.status(400).json({ error: UNKNOWN_COMMAND });
        return;
      }

      const result = await ask(res, device, command);
      if (!result) return;
      res.status(result.success ? 200 : 409).json({
        success: result.success,
        command,
        deviceId: device.id,
        ...(result.data && { data: result.data }),
        ...(result.error && { error: result.error }),
      });
    } catch (error) {
      logger.error('Error sending command:', error);
      res.status(500).json({ error: 'Failed to send command' });
    }
  });

  return deviceRouter;
}
