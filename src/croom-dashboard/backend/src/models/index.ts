/**
 * Database models using Sequelize.
 */

import { Sequelize, DataTypes, Model, Optional } from 'sequelize';
import { logger } from '../services/logger';
import { syncOptions } from '../bootstrap';
import { migrate, Row } from '../migrations';

// Database connection
const sequelize = new Sequelize({
  dialect: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'croom',
  username: process.env.DB_USER || 'croom',
  password: process.env.DB_PASSWORD || 'croom',
  logging: (msg) => logger.debug(msg),
});

// Device attributes
interface DeviceAttributes {
  id: string;
  name: string;
  roomName: string;
  location: string;
  status: 'online' | 'offline' | 'error' | 'provisioning';
  platform: string;
  softwareVersion: string;
  lastSeen: Date;
  capabilities: object;
  config: object;
  /** SHA-256 of a token that waits to be used once, and when it stops working (services/deviceCredentials.ts). */
  enrollmentTokenHash?: string | null;
  enrollmentExpiresAt?: Date | null;
  /** SHA-256 of the key the room got when it enrolled; null for a room that has not enrolled since keys exist. */
  deviceKeyHash?: string | null;
  /** The room's own devices (table screens, door signs) as it last reported them; null for a room that never has (services/roomDevices.ts). */
  roomDevices?: object | null;
  createdAt?: Date;
  updatedAt?: Date;
}

interface DeviceCreationAttributes extends Optional<DeviceAttributes, 'id' | 'status' | 'lastSeen' | 'capabilities' | 'config'> {}

// Device model
export class Device extends Model<DeviceAttributes, DeviceCreationAttributes> implements DeviceAttributes {
  declare id: string;
  declare name: string;
  declare roomName: string;
  declare location: string;
  declare status: 'online' | 'offline' | 'error' | 'provisioning';
  declare platform: string;
  declare softwareVersion: string;
  declare lastSeen: Date;
  declare capabilities: object;
  declare config: object;
  declare enrollmentTokenHash?: string | null;
  declare enrollmentExpiresAt?: Date | null;
  declare deviceKeyHash?: string | null;
  declare roomDevices?: object | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Device.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    roomName: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    location: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('online', 'offline', 'error', 'provisioning'),
      defaultValue: 'provisioning',
    },
    platform: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    softwareVersion: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    lastSeen: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    capabilities: {
      type: DataTypes.JSONB,
      defaultValue: {},
    },
    config: {
      type: DataTypes.JSONB,
      defaultValue: {},
    },
    enrollmentTokenHash: {
      type: DataTypes.STRING(64),
      allowNull: true,
    },
    enrollmentExpiresAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    deviceKeyHash: {
      type: DataTypes.STRING(64),
      allowNull: true,
    },
    roomDevices: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'devices',
    timestamps: true,
  }
);

// User attributes
interface UserAttributes {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: 'admin' | 'operator' | 'viewer';
  createdAt?: Date;
  updatedAt?: Date;
}

interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'role'> {}

// User model
export class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  declare id: string;
  declare email: string;
  declare passwordHash: string;
  declare name: string;
  declare role: 'admin' | 'operator' | 'viewer';
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
    passwordHash: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM('admin', 'operator', 'viewer'),
      defaultValue: 'viewer',
    },
  },
  {
    sequelize,
    tableName: 'users',
    timestamps: true,
  }
);

// Metrics model
interface MetricsAttributes {
  id: string;
  deviceId: string;
  timestamp: Date;
  type: string;
  data: object;
}

interface MetricsCreationAttributes extends Optional<MetricsAttributes, 'id'> {}

export class Metrics extends Model<MetricsAttributes, MetricsCreationAttributes> implements MetricsAttributes {
  declare id: string;
  declare deviceId: string;
  declare timestamp: Date;
  declare type: string;
  declare data: object;
}

Metrics.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    deviceId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: Device,
        key: 'id',
      },
    },
    timestamp: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    type: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    data: {
      type: DataTypes.JSONB,
      defaultValue: {},
    },
  },
  {
    sequelize,
    tableName: 'metrics',
    timestamps: false,
    indexes: [
      { fields: ['deviceId', 'timestamp'] },
      { fields: ['type', 'timestamp'] },
    ],
  }
);

// Relationships
Device.hasMany(Metrics, { foreignKey: 'deviceId' });
Metrics.belongsTo(Device, { foreignKey: 'deviceId' });

// Initialize database
export async function initDatabase(): Promise<void> {
  try {
    await sequelize.authenticate();
    logger.info('Database connection established');

    // First the upgrades of tables an older dashboard made (migrations.ts), each in a transaction;
    // then the models: production creates missing tables and never alters one that exists.
    await migrate(
      (work) => sequelize.transaction((transaction) => work({ query: async (sql) => (await sequelize.query(sql, { transaction }))[0] as Row[] })),
      logger
    );
    const options = syncOptions(process.env.NODE_ENV);
    await sequelize.sync(options);
    logger.info(options.alter ? 'Database synchronized (tables altered to match the models)' : 'Database tables created where missing');

    // No connection outlives the backend: a room is online again when it authenticates.
    await Device.update({ status: 'offline' }, { where: { status: 'online' } });
  } catch (error) {
    logger.error('Database initialization failed:', error);
    throw error;
  }
}

export { sequelize };
