/**
 * A room's own devices, its table screens and door signs, as the room reports
 * them to the dashboard. None of them speaks to the dashboard, and the
 * dashboard asks nothing of them: this only shows what the room last said.
 *
 * The backend counts and marks them (services/roomDevices.ts): `notSeen` is a
 * joined device that has not checked in with its room for 5 minutes.
 */

export interface RoomDevice {
  id: string;
  kind: string;
  name: string;
  state: 'waiting' | 'joined';
  online: boolean;
  lastSeen: string | null;
  version: string;
  versionName: string;
  cannot: string[];
  update: { state: 'pending'; to: string } | { state: 'failed'; at: string | null } | null;
  notSeen: boolean;
}

export interface RoomDevicesSummary {
  reportedAt: string;
  current: boolean;
  total: number;
  waiting: number;
  notSeen: number;
  updateFailed: number;
  refused: number;
}

export interface RoomDevicesList extends RoomDevicesSummary {
  devices: RoomDevice[];
  more: number;
}

export const NOT_REPORTED = 'This room does not report its devices yet';

const KINDS: Record<string, string> = { touch: 'Table screen', sign: 'Door sign' };
// What a device says it cannot do, in the room's own names for it, as words
const CANNOT: Record<string, string> = {
  update: 'be updated from the room',
  reboot: 'be restarted from the room',
  wifi_scan: 'change Wi-Fi from the room',
  wifi_connect: 'change Wi-Fi from the room',
  wifi_forget: 'change Wi-Fi from the room',
  camera: 'run its camera',
  sound: 'send sound',
  people: 'tell people from other movement',
};

/** "10:42" today, "26 Nov, 10:42" before, with the year when it is not this one. */
export function when(iso: string | null | undefined): string {
  const d = iso ? new Date(iso) : null;
  if (!d || isNaN(d.getTime())) return '';
  const now = new Date();
  const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (d.toDateString() === now.toDateString()) return time;
  const day = d.toLocaleDateString([], {
    day: 'numeric',
    month: 'short',
    ...(d.getFullYear() !== now.getFullYear() && { year: 'numeric' }),
  });
  return `${day}, ${time}`;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const isCommit = (version: string) => /^[0-9a-f]{40}$/.test(version);
const short = (version: string) => (isCommit(version) ? version.slice(0, 7) : version);

function Mark({ tone, children, title }: { tone: 'amber' | 'red' | 'blue'; children: React.ReactNode; title?: string }) {
  const tones = {
    amber: 'bg-yellow-900/50 text-yellow-300',
    red: 'bg-red-900/50 text-red-300',
    blue: 'bg-blue-900/50 text-blue-300',
  };
  return (
    <span title={title} className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${tones[tone]}`}>
      {children}
    </span>
  );
}

/** How many devices a room has, and a mark for each thing someone should look at. For the lists of rooms. */
export function RoomDevicesCount({ summary }: { summary: RoomDevicesSummary | null | undefined }) {
  if (!summary) {
    return (
      <span className="text-gray-500 text-sm" title={NOT_REPORTED}>
        Not reported
      </span>
    );
  }
  const asOf = summary.current ? '' : `, when the room last reported (${when(summary.reportedAt)})`;
  return (
    <span className="inline-flex flex-wrap items-center gap-2" data-room-devices>
      <span className="text-gray-300">{summary.total}</span>
      {summary.notSeen > 0 && (
        <Mark tone="amber" title={`Not checked in with the room for 5 minutes or more${asOf}`}>
          {summary.notSeen} not seen
        </Mark>
      )}
      {summary.updateFailed > 0 && (
        <Mark tone="red" title={`Its last update failed${asOf}`}>
          {plural(summary.updateFailed, 'update', 'updates')} failed
        </Mark>
      )}
      {summary.waiting > 0 && (
        <Mark tone="blue" title="Allow or refuse it on the room's table screen: Settings, then Software">
          {summary.waiting} waiting to join
        </Mark>
      )}
    </span>
  );
}

function Seen({ device, current }: { device: RoomDevice; current: boolean }) {
  if (device.state === 'waiting') {
    return <span className="text-blue-300">Waiting to join</span>;
  }
  if (device.notSeen) {
    return (
      <span className="text-yellow-300">
        <span className="inline-block w-2 h-2 rounded-full bg-yellow-400 mr-2" />
        {device.lastSeen ? `Not seen since ${when(device.lastSeen)}` : 'Not seen'}
      </span>
    );
  }
  if (current && device.online) {
    return (
      <span className="text-green-400">
        <span className="inline-block w-2 h-2 rounded-full bg-green-500 mr-2" />
        Checking in
      </span>
    );
  }
  return <span className="text-gray-400">{device.lastSeen ? `Last seen ${when(device.lastSeen)}` : 'Not seen yet'}</span>;
}

function Version({ device }: { device: RoomDevice }) {
  if (!device.version) return <span className="text-gray-500">Unknown</span>;
  const named = device.versionName && device.versionName !== device.version ? ` (${device.versionName})` : '';
  return (
    <span className={isCommit(device.version) ? 'font-mono text-sm' : ''} title={device.version}>
      {short(device.version)}
      {named}
    </span>
  );
}

function Notes({ device }: { device: RoomDevice }) {
  const cannot = [...new Set(device.cannot.map((thing) => CANNOT[thing] || thing.replace(/_/g, ' ')))];
  const update = device.update;
  return (
    <div className="space-y-1 text-sm">
      {update?.state === 'failed' && (
        <p className="text-red-300">
          Update failed{update.at ? ` (${when(update.at)})` : ''}
        </p>
      )}
      {update?.state === 'pending' && (
        <p className="text-gray-300">
          Updating{update.to ? ` to ${isCommit(update.to) ? short(update.to) : `version ${update.to}`}` : ''}
        </p>
      )}
      {cannot.length > 0 && <p className="text-gray-400">Cannot {cannot.join(', ')}</p>}
    </div>
  );
}

/** The Devices section of a room's page. */
export function RoomDevicesSection({ list, roomOnline }: { list: RoomDevicesList | null | undefined; roomOnline: boolean }) {
  return (
    <div className="bg-gray-800 rounded-lg p-6" data-section="room-devices">
      <h2 className="text-lg font-medium mb-1">Devices</h2>
      <p className="text-sm text-gray-400 mb-4">The room's table screens and door signs, as the room reports them.</p>
      {!list ? (
        <div>
          <p className="text-gray-300">{NOT_REPORTED}.</p>
          <p className="text-sm text-gray-500 mt-2">
            {roomOnline
              ? "Its software is from before rooms reported them, or its room page is off. Update it on the room's table screen: Settings, then Software."
              : 'The room is not connected. A room tells the dashboard of its devices when it connects, if its software is recent enough.'}
          </p>
        </div>
      ) : (
        <>
          {list.devices.length === 0 ? (
            <p className="text-gray-400">No table screen or door sign has joined this room.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-gray-400 border-b border-gray-700">
                    <th className="pb-3 pr-4 font-normal">Device</th>
                    <th className="pb-3 pr-4 font-normal">State</th>
                    <th className="pb-3 pr-4 font-normal">Version</th>
                    <th className="pb-3 font-normal">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {list.devices.map((device) => (
                    <tr key={device.id} className="border-b border-gray-700/50 align-top" data-device={device.id}>
                      <td className="py-3 pr-4">
                        <p className="font-medium">{KINDS[device.kind] || 'Device'}</p>
                        <p className="text-sm text-gray-400 break-all">{device.name || 'No name'}</p>
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <Seen device={device} current={list.current} />
                      </td>
                      <td className="py-3 pr-4 text-gray-300 whitespace-nowrap">
                        <Version device={device} />
                      </td>
                      <td className="py-3">
                        <Notes device={device} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="text-xs text-gray-500 mt-4">
            {list.current
              ? `The room last reported at ${when(list.reportedAt)}.`
              : roomOnline
              ? `The room has not sent its devices since it connected: this is what it last reported, at ${when(list.reportedAt)}.`
              : `The room is not connected: this is what it last reported, at ${when(list.reportedAt)}.`}
            {list.more > 0 && ` ${plural(list.more, 'more device is', 'more devices are')} not listed.`}
            {list.refused > 0 && ` ${plural(list.refused, 'device was', 'devices were')} refused at the room.`}
            {list.waiting > 0 && " A device waiting to join is allowed or refused on the room's table screen."}{' '}
            The dashboard only shows them: a device is updated, restarted or forgotten on the room's table screen, under Settings,
            then Software.
          </p>
        </>
      )}
    </div>
  );
}
