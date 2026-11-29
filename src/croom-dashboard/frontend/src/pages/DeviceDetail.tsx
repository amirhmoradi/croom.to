import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { devicesApi, errorWords, metricsApi } from '../services/api';
import { useAuthStore } from '../store/auth';
import { RoomDevicesSection } from '../components/RoomDevices';

const NO_ANSWER = 'The dashboard did not answer';

export default function DeviceDetail() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const role = useAuthStore((state) => state.user?.role);
  const canAct = role === 'admin' || role === 'operator';
  // What is typed, until it is sent; null shows what the dashboard has
  const [roomName, setRoomName] = useState<string | null>(null);
  const [location, setLocation] = useState<string | null>(null);

  const { data: device, isLoading } = useQuery({
    queryKey: ['device', id],
    queryFn: () => devicesApi.get(id!),
    enabled: !!id,
    refetchInterval: 10000,
  });

  const { data: metrics } = useQuery({
    queryKey: ['deviceMetrics', id],
    queryFn: () => metricsApi.getDeviceMetrics(id!),
    enabled: !!id,
  });

  // Both wait for the room's own answer: the result is what the room said, or why it said nothing
  const readStatus = useMutation({
    mutationFn: () => devicesApi.sendCommand(id!, 'get_status'),
  });

  const sendRoom = useMutation({
    mutationFn: (room: { roomName: string; location: string }) => devicesApi.update(id!, room),
    onSuccess: () => {
      setRoomName(null);
      setLocation(null);
      queryClient.invalidateQueries({ queryKey: ['device', id] });
      queryClient.invalidateQueries({ queryKey: ['devices'] });
    },
  });

  if (isLoading) {
    return <div className="text-gray-400">Loading...</div>;
  }

  if (!device) {
    return <div className="text-gray-400">Device not found</div>;
  }

  const online = device.status === 'online';
  const name = roomName ?? device.roomName ?? '';
  const place = location ?? device.location ?? '';
  const changed = name.trim() !== (device.roomName ?? '') || place.trim() !== (device.location ?? '');
  const saved: string[] = sendRoom.data?.result?.saved || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{device.roomName}</h1>
        <p className="text-gray-400">{device.location || 'No location set'}</p>
      </div>

      {device.needsEnrollment && (
        <div role="alert" className="bg-yellow-900/20 border border-yellow-600 rounded-lg p-4 text-yellow-100">
          This room was enrolled before each room had its own key. It stays offline until it enrols again, once:{' '}
          <Link to="/provisioning" className="underline">
            create a token for it on Provisioning
          </Link>{' '}
          and enter it on the room's table screen under Settings, then AI &amp; dashboard.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Device Info */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-lg font-medium mb-4">Device Information</h2>
          <dl className="space-y-4">
            <div className="flex justify-between">
              <dt className="text-gray-400">Status</dt>
              <dd className="capitalize">{device.status}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-400">Platform</dt>
              <dd>{device.platform}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-400">Software Version</dt>
              <dd>{device.softwareVersion}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-400">Last Seen</dt>
              <dd>{new Date(device.lastSeen).toLocaleString()}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-400">Device ID</dt>
              <dd className="text-xs font-mono">{device.id}</dd>
            </div>
          </dl>
        </div>

        {/* Capabilities */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-lg font-medium mb-4">Capabilities</h2>
          {device.capabilities && Object.keys(device.capabilities).length > 0 ? (
            <pre className="text-sm text-gray-300 overflow-auto">
              {JSON.stringify(device.capabilities, null, 2)}
            </pre>
          ) : (
            <p className="text-gray-400">No capabilities reported</p>
          )}
        </div>

        {/* The room's own devices: its table screens and door signs, as the room reports them. Read-only */}
        <div className="lg:col-span-2">
          <RoomDevicesSection list={device.roomDevices} roomOnline={online} />
        </div>

        {/* What the dashboard can ask of the room: its status, and its name and location */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-lg font-medium mb-4">Room</h2>
          <div className="space-y-4">
            <button
              onClick={() => readStatus.mutate()}
              disabled={!canAct || !online || readStatus.isPending}
              className="w-full py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50"
            >
              {readStatus.isPending ? 'Waiting for the room…' : 'Read status'}
            </button>
            {readStatus.isSuccess && (
              <div role="status">
                <p className="text-sm text-green-400 mb-2">The room answered:</p>
                <pre className="text-sm text-gray-300 bg-gray-900 rounded p-3 overflow-auto">
                  {JSON.stringify(readStatus.data.data ?? {}, null, 2)}
                </pre>
              </div>
            )}
            {readStatus.isError && (
              <p role="alert" className="text-sm text-red-300">
                {errorWords(readStatus.error, NO_ANSWER)}
              </p>
            )}

            <div>
              <label className="block text-sm text-gray-400 mb-2">Room name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setRoomName(e.target.value)}
                disabled={!canAct}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white disabled:opacity-50"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Location</label>
              <input
                type="text"
                value={place}
                onChange={(e) => setLocation(e.target.value)}
                disabled={!canAct}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white disabled:opacity-50"
              />
            </div>
            <button
              onClick={() => sendRoom.mutate({ roomName: name, location: place })}
              disabled={!canAct || !online || !changed || !name.trim() || sendRoom.isPending}
              className="w-full py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50"
            >
              {sendRoom.isPending ? 'Waiting for the room…' : 'Send to the room'}
            </button>
            {sendRoom.isSuccess && (
              <p role="status" className="text-sm text-green-400">
                {saved.length > 0 ? 'The room saved it.' : 'The room already had this: nothing changed.'}
                {sendRoom.data?.result?.restart &&
                  " It shows on the room after its software restarts: on the room's table screen, Settings, then Restart now."}
              </p>
            )}
            {sendRoom.isError && (
              <p role="alert" className="text-sm text-red-300">
                {errorWords(sendRoom.error, NO_ANSWER)}: nothing was changed here.
              </p>
            )}
            <p className="text-xs text-gray-500">
              {!online
                ? 'The room is not connected: its status can be read, and its name set, while it is online. '
                : ''}
              {!canAct ? 'Admins and operators can do this. ' : ''}
              Both wait for the room's own answer. The dashboard does not restart or update a room.
            </p>
          </div>
        </div>

        {/* Recent Metrics */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-lg font-medium mb-4">Recent Activity</h2>
          {metrics?.metrics && metrics.metrics.length > 0 ? (
            <div className="space-y-2 max-h-64 overflow-auto">
              {metrics.metrics.slice(0, 10).map((m: any) => (
                <div key={m.id} className="text-sm border-b border-gray-700 pb-2">
                  <span className="text-gray-400">
                    {new Date(m.timestamp).toLocaleTimeString()}
                  </span>
                  <span className="ml-2">{m.type}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400">No recent activity</p>
          )}
        </div>
      </div>
    </div>
  );
}
