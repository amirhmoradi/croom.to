import {
  MAX_CANNOT,
  MAX_ROOM_DEVICES,
  NOT_SEEN_AFTER_MS,
  parseRoomDevices,
  RoomDevices,
  summarizeRoomDevices,
  viewRoomDevices,
} from '../services/roomDevices';

const NOW = new Date('2026-11-29T10:00:00.000Z');
const at = (secondsAgo: number) => new Date(NOW.getTime() - secondsAgo * 1000).toISOString();
const device = (id: string, values: object = {}) => ({
  id: `${id}-0123456789abcdef`,
  kind: 'sign',
  name: id,
  state: 'joined',
  online: true,
  seenSecondsAgo: 2,
  version: '7',
  ...values,
});
const kept = (devices: object[], extra: object = {}): RoomDevices => parseRoomDevices({ devices, ...extra }, NOW) as RoomDevices;

describe('a list of a room\'s devices', () => {
  it('is kept with the room\'s ages turned into times by the dashboard\'s clock', () => {
    const list = kept([device('a'), device('b', { seenSecondsAgo: 86_400 }), device('c', { seenSecondsAgo: null })]);
    expect(list.reportedAt).toBe(NOW.toISOString());
    expect(list.devices.map((d) => d.lastSeen)).toEqual([at(2), at(86_400), null]);
  });

  it('has its bounds: 32 devices, 16 things a device cannot do, 64 characters a text', () => {
    expect([MAX_ROOM_DEVICES, MAX_CANNOT]).toEqual([32, 16]);
    const most = Array.from({ length: MAX_ROOM_DEVICES }, (_, n) => device(`d${n}`));
    expect(kept(most).devices).toHaveLength(32);
    expect(parseRoomDevices({ devices: [...most, device('one-more')] }, NOW)).toBeNull();
    expect(kept([device('a', { name: 'n'.repeat(64), version: 'v'.repeat(64), versionName: 'w'.repeat(64) })]).devices[0].name).toHaveLength(64);
    expect(parseRoomDevices({ devices: [device('a', { name: 'n'.repeat(65) })] }, NOW)).toBeNull();
    expect(kept([device('a', { cannot: Array.from({ length: MAX_CANNOT }, (_, n) => `thing_${n}`) })]).devices[0].cannot).toHaveLength(16);
    expect(parseRoomDevices({ devices: [device('a', { cannot: ['x'.repeat(25)] })] }, NOW)).toBeNull();
    expect(parseRoomDevices({ devices: [device('a', { id: 'x'.repeat(65) })] }, NOW)).toBeNull();
  });

  it('takes a kind it has no name for, so a newer room can have devices this dashboard has not heard of', () => {
    expect(kept([device('a', { kind: 'wall_panel' })]).devices[0].kind).toBe('wall_panel');
  });

  it('is not one when it is anything else', () => {
    for (const payload of [null, undefined, 'devices', [], { devices: {} }, { devices: [[]] }, { devices: [device('a')], refused: 1.5 }]) {
      expect(parseRoomDevices(payload, NOW)).toBeNull();
    }
  });
});

describe('"not seen"', () => {
  const quiet = (secondsAgo: number, values: object = {}) => device('sign', { online: false, seenSecondsAgo: secondsAgo, ...values });

  it('is a joined device that has not checked in with its room for 5 minutes', () => {
    expect(NOT_SEEN_AFTER_MS).toBe(5 * 60 * 1000);
    const marks = (devices: object[]) => viewRoomDevices(kept(devices), true, NOW)!.devices.map((d) => d.notSeen);
    expect(marks([device('table'), quiet(25), quiet(299, { id: 'b-0123456789abcdef' }), quiet(300, { id: 'c-0123456789abcdef' })])).toEqual([false, false, false, true]);
    // A device the room counts as checking in is seen, whatever its age; one waiting to join is not the room's yet.
    expect(marks([device('a', { online: true, seenSecondsAgo: 4000 }), quiet(4000, { state: 'waiting' })])).toEqual([false, false]);
    // One the room could give no time for, and does not count as checking in.
    expect(marks([quiet(0, { seenSecondsAgo: null })])).toEqual([true]);
  });

  it('runs to now while the room is connected: no news from the room is the same news', () => {
    const list = kept([quiet(30)]);
    const fourMinutesOn = new Date(NOW.getTime() + 4 * 60 * 1000);
    const fiveMinutesOn = new Date(NOW.getTime() + 5 * 60 * 1000);
    expect(viewRoomDevices(list, true, fourMinutesOn)!.notSeen).toBe(0);
    expect(viewRoomDevices(list, true, fiveMinutesOn)!.notSeen).toBe(1);
  });

  it('runs to the room\'s last report when the room is not connected: the dashboard knows nothing newer', () => {
    const aWeekOn = new Date(NOW.getTime() + 7 * 86_400_000);
    // Checking in when the room left: the room being offline is not the door sign being lost.
    expect(viewRoomDevices(kept([device('sign'), quiet(30, { id: 'b-0123456789abcdef' })]), false, aWeekOn)).toMatchObject({ current: false, notSeen: 0 });
    // Already not seen when the room left: it stays marked.
    expect(viewRoomDevices(kept([quiet(86_400)]), false, aWeekOn)).toMatchObject({ current: false, notSeen: 1 });
  });
});

describe('what the web app is given', () => {
  it('counts the devices and the marks for the list of rooms', () => {
    const list = kept(
      [
        device('table', { kind: 'touch', version: 'c'.repeat(40) }),
        device('door', { online: false, seenSecondsAgo: 900, update: { state: 'failed', secondsAgo: 800 } }),
        device('updating', { update: { state: 'pending', to: '8' } }),
        device('new', { state: 'waiting' }),
      ],
      { refused: 3, more: 2 }
    );
    expect(summarizeRoomDevices(list, true, NOW)).toEqual({
      reportedAt: NOW.toISOString(),
      current: true,
      total: 6,
      waiting: 1,
      notSeen: 1,
      updateFailed: 1,
      refused: 3,
    });
    const view = viewRoomDevices(list, true, NOW)!;
    expect(view.more).toBe(2);
    expect(view.devices.map((d) => [d.name, d.notSeen, d.update?.state ?? null])).toEqual([
      ['table', false, null],
      ['door', true, 'failed'],
      ['updating', false, 'pending'],
      ['new', false, null],
    ]);
  });

  it('is null for a room that has never reported its devices, and for a column that does not hold a list', () => {
    for (const stored of [null, undefined, {}, [], 'x', { devices: [] }, { reportedAt: NOW.toISOString() }]) {
      expect(viewRoomDevices(stored, true, NOW)).toBeNull();
      expect(summarizeRoomDevices(stored, true, NOW)).toBeNull();
    }
    expect(summarizeRoomDevices(kept([]), true, NOW)).toMatchObject({ total: 0, notSeen: 0 });
  });
});
