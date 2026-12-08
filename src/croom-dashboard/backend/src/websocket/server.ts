/**
 * The devices' WebSocket (spec 2026-11-29 dashboard device authentication).
 *
 * Every message is {"type": <string>, "payload": {...}}.
 *
 * A connection is nobody until it authenticates: within AUTH_TIMEOUT_MS it
 * must send `auth` with the device's id and the key the device got when it
 * enrolled, or it is closed. The key is checked against the hash the database
 * keeps (services/deviceCredentials.ts). Anything else sent first closes the
 * connection too.
 *
 * From then on the connection is that device. Heartbeats, status, metrics,
 * meeting events and the room's list of its own devices are written for the
 * connection's device and for no other: a `deviceId` inside a message is
 * never read, so a room cannot write as another room, whatever it sends.
 *
 * `auth_success` names in `accepts` the messages this dashboard takes beyond
 * the first protocol's (ACCEPTS). A room sends one of those only to a
 * dashboard that has named it, so a newer room says nothing an older
 * dashboard does not know.
 *
 * The dashboard sends `command` with a `requestId`; the room answers
 * `command_result` with the same id, and `command()` resolves with that
 * answer or rejects when the room is offline, disconnects, or stays silent for
 * COMMAND_TIMEOUT_MS. An answer counts only on the connection the command
 * went out on.
 */

import { randomUUID } from 'crypto';
import { Server as HttpServer } from 'http';
import WebSocket, { WebSocketServer as WSServer } from 'ws';
import { Device, Metrics } from '../models';
import { verifySecret } from '../services/deviceCredentials';
import { parseRoomDevices } from '../services/roomDevices';
import { logger, oneLine } from '../services/logger';

/** How long a new connection has to authenticate. */
export const AUTH_TIMEOUT_MS = 10_000;
/** How long a room has to acknowledge a command. */
export const COMMAND_TIMEOUT_MS = 10_000;
/** A device silent for this long is dropped (the rooms send a heartbeat every 30 seconds). */
export const HEARTBEAT_TIMEOUT_MS = 60_000;
const HEARTBEAT_CHECK_MS = 30_000;
/** No message of the protocol comes near this; a larger one closes the connection. */
export const MAX_MESSAGE_BYTES = 64 * 1024;
export const MAX_PENDING_COMMANDS = 100;
/** The messages a room may send that the first protocol did not have: named in `auth_success`, so a room knows to send them. */
export const ACCEPTS = ['room_devices'] as const;
/**
 * A room's list of its devices is taken this often at most from one connection. A room sends it when it changes, and
 * looks for changes every 15 seconds: a list that comes sooner than this after the last is not kept.
 */
export const ROOM_DEVICES_MIN_INTERVAL_MS = 5_000;
export const ROOM_DEVICES_TOO_OFTEN = `room_devices is taken once in ${ROOM_DEVICES_MIN_INTERVAL_MS / 1000} seconds: this one was not kept`;
/** WebSocket close code 1008, "policy violation": what every refusal closes with. */
export const POLICY_VIOLATION = 1008;

/** The words a room without a key is refused with. Rooms enrolled before device keys log them as they are. */
export const ENROL_AGAIN =
  'This dashboard gives each room its own key, and this room has none: it was enrolled before device keys. ' +
  "Update the room's software if it is older than the dashboard, then enrol the room again with a new token " +
  "from the dashboard's Provisioning page.";
export const INVALID_CREDENTIALS =
  "The dashboard does not know this room, or this is not the room's key. If the room was removed from the dashboard " +
  "or enrolled again somewhere else, enrol it again with a new token from the dashboard's Provisioning page.";
export const AUTH_REQUIRED = `Authenticate first: send auth with the device's id and key within ${AUTH_TIMEOUT_MS / 1000} seconds of connecting.`;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STATUSES = ['online', 'offline', 'error'] as const;
const MEETING_EVENTS = ['joined', 'left'] as const;

interface WSMessage {
  type: string;
  payload?: any;
}

interface DeviceConnection {
  ws: WebSocket;
  deviceId: string;
  lastHeartbeat: number;
  /** When this connection's last list of the room's devices was kept. */
  roomDevicesAt?: number;
}

/** What a room answered to a command. */
export interface CommandResult {
  success: boolean;
  data?: Record<string, unknown>;
  error?: string;
}

export type CommandFailure = 'offline' | 'timeout' | 'disconnected' | 'busy';

/** A command no room answered: `reason` says why, `message` says it in words for the person at the dashboard. */
export class CommandError extends Error {
  constructor(public readonly reason: CommandFailure, message: string) {
    super(message);
    this.name = 'CommandError';
  }
}

/** What the routes need of the devices' WebSocket. */
export interface DeviceGateway {
  command(deviceId: string, command: string, params?: Record<string, unknown>): Promise<CommandResult>;
  disconnect(deviceId: string, reason: string): void;
  isConnected(deviceId: string): boolean;
  /** Whether the room is connected and has sent the list of its own devices on this connection: the list is as things are now. */
  reportsDevices(deviceId: string): boolean;
}

interface PendingCommand {
  connection: DeviceConnection;
  command: string;
  resolve: (result: CommandResult) => void;
  reject: (error: CommandError) => void;
  timer: NodeJS.Timeout;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

class InvalidMessage extends Error {}

export class WebSocketServer implements DeviceGateway {
  private wss?: WSServer;
  private devices: Map<string, DeviceConnection> = new Map();
  private pending: Map<string, PendingCommand> = new Map();
  private heartbeatInterval?: NodeJS.Timeout;
  private presenceListeners: Array<(deviceId: string, online: boolean) => void> = [];

  /** The routes are given the gateway before there is an HTTP server to listen on (index.ts): `listen` comes after. */
  constructor(server?: HttpServer) {
    if (server) this.listen(server);
  }

  public listen(server: HttpServer): void {
    this.wss = new WSServer({
      server,
      path: '/ws',
      maxPayload: MAX_MESSAGE_BYTES,
    });

    this.wss.on('connection', (ws) => this.handleConnection(ws));

    // Check for stale connections every 30 seconds
    this.heartbeatInterval = setInterval(() => this.checkHeartbeats(), HEARTBEAT_CHECK_MS);

    logger.info('WebSocket server started');
  }

  private send(ws: WebSocket, type: string, payload: object = {}): void {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type, payload }));
    }
  }

  /** Say why, then close: the room logs the words, and nothing more is read from the connection. */
  private refuse(ws: WebSocket, code: string, message: string): void {
    this.send(ws, 'auth_error', { code, message });
    ws.close(POLICY_VIOLATION, code);
  }

  private handleConnection(ws: WebSocket): void {
    logger.info('New WebSocket connection');

    // The connection's device, once it has authenticated. Everything written for this connection is written for it.
    let connection: DeviceConnection | null = null;
    let refused = false;
    // Messages are handled one at a time, in the order they came: nothing is read while an `auth` is being checked.
    let queue: Promise<void> = Promise.resolve();

    const authTimer = setTimeout(() => {
      if (connection) return;
      refused = true;
      logger.warn(`WebSocket closed: no authentication within ${AUTH_TIMEOUT_MS / 1000} seconds`);
      this.refuse(ws, 'auth_timeout', AUTH_REQUIRED);
    }, AUTH_TIMEOUT_MS);

    const handle = async (data: WebSocket.RawData): Promise<void> => {
      if (refused) return;
      let message: WSMessage;
      try {
        message = JSON.parse(data.toString());
        if (!isObject(message) || typeof message.type !== 'string') throw new InvalidMessage();
      } catch {
        if (connection) {
          this.send(ws, 'error', { message: 'Invalid message' });
          return;
        }
        refused = true;
        this.refuse(ws, 'auth_required', AUTH_REQUIRED);
        return;
      }
      const payload = isObject(message.payload) ? message.payload : {};

      if (!connection) {
        if (message.type !== 'auth') {
          refused = true;
          logger.warn(`WebSocket closed: ${oneLine(message.type)} before authentication`);
          this.refuse(ws, 'auth_required', AUTH_REQUIRED);
          return;
        }
        let authenticated: DeviceConnection | null = null;
        try {
          authenticated = await this.authenticate(ws, payload);
        } catch (error) {
          // The database did not answer: nobody is let in on a guess. The room tries again.
          logger.error('Error authenticating a device:', error);
          this.send(ws, 'error', { message: 'The dashboard could not check the device key: try again' });
          ws.close(1011, 'error');
        }
        if (!authenticated) {
          refused = true;
          return;
        }
        connection = authenticated;
        clearTimeout(authTimer);
        // It hung up while it was being let in: the close came before there was a connection to take down.
        if (ws.readyState !== WebSocket.OPEN) void this.handleDisconnect(connection);
        return;
      }

      // Replaced by a newer connection of the same device, or dropped: it speaks for nobody now.
      if (this.devices.get(connection.deviceId) !== connection) return;
      connection.lastHeartbeat = Date.now();
      try {
        await this.handleMessage(connection, message.type, payload);
      } catch (error) {
        if (!(error instanceof InvalidMessage)) {
          logger.error('Error handling WebSocket message:', error);
        }
        this.send(ws, 'error', { message: `Invalid ${oneLine(message.type)} message` });
      }
    };

    ws.on('message', (data) => {
      queue = queue.then(() => handle(data)).catch((error) => {
        logger.error('WebSocket handler error:', error);
      });
    });

    ws.on('close', () => {
      clearTimeout(authTimer);
      refused = true;
      if (connection) {
        void this.handleDisconnect(connection);
      }
      logger.info(`WebSocket disconnected: ${connection ? connection.deviceId : 'unauthenticated'}`);
    });

    ws.on('error', (error) => {
      logger.error('WebSocket error:', error);
    });

    // Send welcome message
    this.send(ws, 'welcome', {
      message: 'Connected to Croom Dashboard',
      authenticateWithinSeconds: AUTH_TIMEOUT_MS / 1000,
    });
  }

  /** Check an `auth` message; the device's connection, registered, or null after refusing it. */
  private async authenticate(ws: WebSocket, payload: Record<string, unknown>): Promise<DeviceConnection | null> {
    const { deviceId, deviceKey } = payload;

    // The handshake of rooms enrolled before device keys: an id and nothing to prove it with.
    if (typeof deviceKey !== 'string' || !deviceKey) {
      logger.warn('WebSocket closed: a room authenticated without a device key (enrolled before device keys)');
      this.refuse(ws, 'enrol_again', ENROL_AGAIN);
      return null;
    }
    if (typeof deviceId !== 'string' || !UUID.test(deviceId)) {
      this.refuse(ws, 'invalid_credentials', INVALID_CREDENTIALS);
      return null;
    }

    const device = await Device.findByPk(deviceId);
    if (device && !device.deviceKeyHash) {
      logger.warn(`Device ${device.id} has no key yet: it must enrol again`);
      this.refuse(ws, 'enrol_again', ENROL_AGAIN);
      return null;
    }
    if (!device || !verifySecret(deviceKey, device.deviceKeyHash)) {
      logger.warn(`WebSocket closed: wrong id or key for ${oneLine(deviceId)}`);
      this.refuse(ws, 'invalid_credentials', INVALID_CREDENTIALS);
      return null;
    }
    // The 10 seconds may have run out, or the room hung up, while the database answered.
    if (ws.readyState !== WebSocket.OPEN) return null;

    // One connection per device: the newest holds it.
    const previous = this.devices.get(device.id);
    if (previous) {
      previous.ws.close(POLICY_VIOLATION, 'replaced');
    }
    const connection: DeviceConnection = { ws, deviceId: device.id, lastHeartbeat: Date.now() };
    this.devices.set(device.id, connection);

    // Update device status
    await device.update({
      status: 'online',
      lastSeen: new Date(),
    });

    logger.info(`Device ${device.id} authenticated`);

    this.send(ws, 'auth_success', { deviceId: device.id, config: device.config, accepts: ACCEPTS });
    this.presence(device.id, true);
    return connection;
  }

  /** One message from an authenticated connection. The device is the connection's: the payload's own `deviceId` is not read. */
  private async handleMessage(connection: DeviceConnection, type: string, payload: Record<string, unknown>): Promise<void> {
    const { deviceId } = connection;
    if (typeof payload.deviceId === 'string' && payload.deviceId !== deviceId) {
      logger.warn(`Device ${deviceId} sent ${oneLine(type)} naming ${oneLine(payload.deviceId)}: recorded for ${deviceId}`);
    }

    switch (type) {
      case 'heartbeat':
        await Device.update({ lastSeen: new Date() }, { where: { id: deviceId } });
        break;

      case 'status':
        await this.handleStatus(deviceId, payload);
        break;

      case 'metrics':
        await this.handleMetrics(deviceId, payload);
        break;

      case 'meeting_event':
        await this.handleMeetingEvent(deviceId, payload);
        break;

      case 'command_result':
        this.handleCommandResult(connection, payload);
        break;

      case 'room_devices':
        await this.handleRoomDevices(connection, payload);
        break;

      default:
        logger.warn(`Unknown message type: ${oneLine(type)}`);
    }
  }

  private async handleStatus(deviceId: string, payload: Record<string, unknown>): Promise<void> {
    const { status, message } = payload;
    if (!STATUSES.includes(status as any)) throw new InvalidMessage();

    await Device.update(
      { status: status as (typeof STATUSES)[number], lastSeen: new Date() },
      { where: { id: deviceId } }
    );

    logger.info(`Device ${deviceId} status: ${status}${message ? ` - ${oneLine(message).slice(0, 200)}` : ''}`);
  }

  private async handleMetrics(deviceId: string, payload: Record<string, unknown>): Promise<void> {
    const { type, data } = payload;
    if (typeof type !== 'string' || !type || type.length > 50 || !isObject(data)) throw new InvalidMessage();

    await Metrics.create({
      deviceId,
      type,
      data,
      timestamp: new Date(),
    });

    logger.debug(`Metrics received from ${deviceId}: ${oneLine(type)}`);
  }

  private async handleMeetingEvent(deviceId: string, payload: Record<string, unknown>): Promise<void> {
    const { event, meetingId, platform } = payload;
    if (!MEETING_EVENTS.includes(event as any) || typeof meetingId !== 'string' || meetingId.length > 255
      || typeof platform !== 'string' || platform.length > 50) {
      throw new InvalidMessage();
    }

    await Metrics.create({
      deviceId,
      type: `meeting_${event}`,
      data: { meetingId, platform },
      timestamp: new Date(),
    });

    logger.info(`Device ${deviceId}: Meeting ${event} (${oneLine(platform)})`);
  }

  /**
   * The room's own devices (its table screens and door signs) as it knows them now: the list replaces the one the
   * dashboard had for this room, whole. A list that is not one (services/roomDevices.ts) leaves the old one as it was.
   */
  private async handleRoomDevices(connection: DeviceConnection, payload: Record<string, unknown>): Promise<void> {
    const now = Date.now();
    if (connection.roomDevicesAt !== undefined && now - connection.roomDevicesAt < ROOM_DEVICES_MIN_INTERVAL_MS) {
      logger.warn(`Device ${connection.deviceId} sent room_devices again within ${ROOM_DEVICES_MIN_INTERVAL_MS / 1000} seconds: not kept`);
      this.send(connection.ws, 'error', { message: ROOM_DEVICES_TOO_OFTEN });
      return;
    }
    const roomDevices = parseRoomDevices(payload, new Date(now));
    if (!roomDevices) throw new InvalidMessage();
    await Device.update({ roomDevices, lastSeen: new Date(now) }, { where: { id: connection.deviceId } });
    connection.roomDevicesAt = now; // kept: messages are handled one at a time, so no other list came meanwhile
    logger.debug(`Device ${connection.deviceId} reported ${roomDevices.devices.length} devices of its own`);
  }

  /** A room's answer to a command: it counts only from the connection the command went out on. */
  private handleCommandResult(connection: DeviceConnection, payload: Record<string, unknown>): void {
    const { requestId, success, data, error } = payload;
    const pending = typeof requestId === 'string' ? this.pending.get(requestId) : undefined;
    if (!pending || pending.connection !== connection || typeof success !== 'boolean') {
      logger.warn(`Device ${connection.deviceId} answered a command nobody is waiting for`);
      throw new InvalidMessage();
    }
    clearTimeout(pending.timer);
    this.pending.delete(requestId as string);
    pending.resolve({
      success,
      ...(isObject(data) && { data }),
      ...(typeof error === 'string' && { error: error.slice(0, 500) }),
    });
  }

  private async handleDisconnect(connection: DeviceConnection): Promise<void> {
    for (const [requestId, pending] of this.pending) {
      if (pending.connection === connection) {
        clearTimeout(pending.timer);
        this.pending.delete(requestId);
        pending.reject(new CommandError('disconnected', 'The room disconnected before it acknowledged'));
      }
    }
    // A connection that a newer one replaced does not take the device offline with it.
    if (this.devices.get(connection.deviceId) !== connection) return;
    this.devices.delete(connection.deviceId);
    this.presence(connection.deviceId, false);
    try {
      await Device.update({ status: 'offline' }, { where: { id: connection.deviceId } });
    } catch (error) {
      logger.error('Failed to record a disconnect:', error);
    }
    logger.info(`Device ${connection.deviceId} disconnected`);
  }

  private checkHeartbeats(): void {
    const now = Date.now();
    for (const [deviceId, connection] of this.devices) {
      if (now - connection.lastHeartbeat > HEARTBEAT_TIMEOUT_MS) {
        logger.warn(`Device ${deviceId} heartbeat timeout`);
        connection.ws.terminate();
        void this.handleDisconnect(connection); // now, whether or not the socket still has a close to announce
      }
    }
  }

  /**
   * Send a command to a room and wait for its acknowledgement. Resolves with
   * what the room answered (which may be a refusal: `success` false and its
   * words); rejects with a CommandError when no answer came.
   */
  public command(deviceId: string, command: string, params: Record<string, unknown> = {}): Promise<CommandResult> {
    const connection = this.devices.get(deviceId);
    if (!connection || connection.ws.readyState !== WebSocket.OPEN) {
      return Promise.reject(new CommandError('offline', 'The room is offline'));
    }
    if (this.pending.size >= MAX_PENDING_COMMANDS) {
      return Promise.reject(new CommandError('busy', 'Too many commands are waiting for rooms to answer: try again in a moment'));
    }
    const requestId = randomUUID();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(requestId);
        reject(new CommandError('timeout', `The room did not acknowledge within ${COMMAND_TIMEOUT_MS / 1000} seconds`));
      }, COMMAND_TIMEOUT_MS);
      this.pending.set(requestId, { connection, command, resolve, reject, timer });
      this.send(connection.ws, 'command', { requestId, command, params });
    });
  }

  /** Close a device's connection, if it has one: its key was replaced, or the device was removed. */
  public disconnect(deviceId: string, reason: string): void {
    const connection = this.devices.get(deviceId);
    if (connection) {
      logger.info(`Device ${deviceId} disconnected by the dashboard: ${reason}`);
      connection.ws.close(POLICY_VIOLATION, reason.slice(0, 100));
    }
  }

  public isConnected(deviceId: string): boolean {
    const connection = this.devices.get(deviceId);
    return !!connection && connection.ws.readyState === WebSocket.OPEN;
  }

  public reportsDevices(deviceId: string): boolean {
    return this.isConnected(deviceId) && this.devices.get(deviceId)?.roomDevicesAt !== undefined;
  }

  /**
   * Be told when a room connects (true, once it has authenticated) and when its connection is gone (false: it closed, or was
   * silent for HEARTBEAT_TIMEOUT_MS). A connection that a newer one of the same room replaced says nothing. The alerts listen.
   */
  public onPresence(listener: (deviceId: string, online: boolean) => void): void {
    this.presenceListeners.push(listener);
  }

  private presence(deviceId: string, online: boolean): void {
    for (const listener of this.presenceListeners) {
      try {
        listener(deviceId, online);
      } catch (error) {
        logger.error('A presence listener failed:', error);
      }
    }
  }

  // Get connected device count
  public getConnectedCount(): number {
    return this.devices.size;
  }

  // Close server
  public close(): void {
    clearInterval(this.heartbeatInterval);

    for (const [requestId, pending] of this.pending) {
      clearTimeout(pending.timer);
      this.pending.delete(requestId);
      pending.reject(new CommandError('disconnected', 'The dashboard is shutting down'));
    }
    for (const ws of this.wss?.clients || []) {
      ws.terminate();
    }

    this.wss?.close();
    logger.info('WebSocket server closed');
  }
}
