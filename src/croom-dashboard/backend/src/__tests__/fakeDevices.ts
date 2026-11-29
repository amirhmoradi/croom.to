/**
 * The devices and metrics tables in memory, behind the models' own methods:
 * the routes and the WebSocket run as they are, and no database is asked
 * anything. `rows` and `metrics` are what a test then looks at.
 */

import { randomUUID } from 'crypto';
import { Device, Metrics } from '../models';

export interface Row {
  id: string;
  name: string;
  roomName: string;
  location: string;
  status: string;
  platform: string;
  softwareVersion: string;
  lastSeen: Date;
  capabilities: object;
  config: object;
  enrollmentTokenHash: string | null;
  enrollmentExpiresAt: Date | null;
  deviceKeyHash: string | null;
  roomDevices: any;
  createdAt: Date;
  updatedAt: Date;
  update(values: Partial<Row>): Promise<Row>;
  destroy(): Promise<void>;
}

export interface FakeDevices {
  rows: Row[];
  metrics: Array<{ deviceId: string; type: string; data: any; timestamp: Date }>;
  add(values?: Partial<Row>): Row;
  get(id: string): Row | undefined;
  restore(): void;
}

export function fakeDevices(): FakeDevices {
  const rows: Row[] = [];
  const metrics: FakeDevices['metrics'] = [];

  const add = (values: Partial<Row> = {}): Row => {
    const row: Row = {
      id: randomUUID(),
      name: 'device',
      roomName: 'Room',
      location: '',
      status: 'provisioning',
      platform: 'unknown',
      softwareVersion: 'unknown',
      lastSeen: new Date(),
      capabilities: {},
      config: {},
      enrollmentTokenHash: null,
      enrollmentExpiresAt: null,
      deviceKeyHash: null,
      roomDevices: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...values,
      async update(changes: Partial<Row>) {
        Object.assign(row, changes);
        return row;
      },
      async destroy() {
        rows.splice(rows.indexOf(row), 1);
      },
    };
    rows.push(row);
    return row;
  };

  /** A where of plain equalities, which is all the code under test uses with these methods. */
  const matches = (row: Row, where: Record<string, unknown> = {}) =>
    Object.entries(where).every(([key, value]) => (row as any)[key] === value);

  const spies = [
    jest.spyOn(Device, 'findByPk').mockImplementation((async (id: string) => rows.find((r) => r.id === id) || null) as any),
    jest.spyOn(Device, 'findOne').mockImplementation((async (options: any) => rows.find((r) => matches(r, options?.where)) || null) as any),
    // The lists' own conditions use operators; the routes filter what they show again, so every row is handed over.
    jest.spyOn(Device, 'findAll').mockImplementation((async () => [...rows]) as any),
    jest.spyOn(Device, 'create').mockImplementation((async (values: Partial<Row>) => add(values)) as any),
    jest.spyOn(Device, 'update').mockImplementation((async (values: Partial<Row>, options: any) => {
      const hit = rows.filter((r) => matches(r, options?.where));
      hit.forEach((r) => Object.assign(r, values));
      return [hit.length];
    }) as any),
    jest.spyOn(Metrics, 'create').mockImplementation((async (values: any) => {
      metrics.push(values);
      return values;
    }) as any),
  ];

  return { rows, metrics, add, get: (id) => rows.find((r) => r.id === id), restore: () => spies.forEach((spy) => spy.mockRestore()) };
}
