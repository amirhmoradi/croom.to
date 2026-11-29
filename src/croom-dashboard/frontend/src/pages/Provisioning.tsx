import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { errorWords, provisioningApi } from '../services/api';

export default function Provisioning() {
  const [roomName, setRoomName] = useState('');
  const [location, setLocation] = useState('');
  // The token as the backend answered it, kept in this page's memory only: it is shown once, here, and never again
  const [generatedToken, setGeneratedToken] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  const queryClient = useQueryClient();

  const { data: pending } = useQuery({
    queryKey: ['pendingEnrollments'],
    queryFn: provisioningApi.getPending,
    refetchInterval: 30000,
  });

  const shown = (data: any) => {
    setGeneratedToken(data);
    setCopied(false);
    queryClient.invalidateQueries({ queryKey: ['pendingEnrollments'] });
    queryClient.invalidateQueries({ queryKey: ['devices'] });
  };

  const createToken = useMutation({
    mutationFn: () => provisioningApi.createToken(roomName, location),
    onSuccess: (data) => {
      shown(data);
      setRoomName('');
      setLocation('');
    },
  });

  const createTokenFor = useMutation({
    mutationFn: provisioningApi.createTokenFor,
    onSuccess: shown,
  });

  const cancelEnrollment = useMutation({
    mutationFn: provisioningApi.cancelEnrollment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingEnrollments'] });
    },
  });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(generatedToken.token);
      setCopied(true);
    } catch {
      setCopied(false); // plain HTTP has no clipboard: the token is selected by hand
    }
  };

  const failed = createToken.error || createTokenFor.error;
  const needEnrolment: any[] = pending?.needEnrolment || [];

  return (
    <div className="space-y-6">
      <div>
        <p className="kicker">Add a room</p>
        <h1 className="text-3xl font-bold">Device provisioning</h1>
        <p className="text-gray-400 mt-1">Create an enrollment token for a new room device</p>
      </div>

      {/* Create enrollment token */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-medium mb-4">Create Enrollment Token</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Room Name</label>
            <input
              type="text"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
              placeholder="Conference Room A"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Location (optional)</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
              placeholder="Building 1, Floor 2"
            />
          </div>
        </div>
        <button
          onClick={() => createToken.mutate()}
          disabled={!roomName.trim() || createToken.isPending}
          className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50"
        >
          {createToken.isPending ? 'Creating...' : 'Generate Token'}
        </button>
      </div>

      {failed && (
        <p role="alert" className="bg-red-900/30 border border-red-500 rounded-lg p-4 text-red-300">
          {errorWords(failed, 'The token could not be created: the dashboard did not answer.')}
        </p>
      )}

      {/* Generated token display: the one time the token is shown */}
      {generatedToken && (
        <div className="bg-green-900/30 border border-green-500 rounded-lg p-6">
          <h3 className="text-lg font-medium text-green-400 mb-4">
            Token for {generatedToken.roomName}
            {generatedToken.reEnrolment ? ' to enrol again' : ''}
          </h3>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400">Enrollment Token</label>
              <div className="mt-1 p-3 bg-gray-900 rounded font-mono text-sm break-all select-all">
                {generatedToken.token}
              </div>
            </div>
            <p className="text-sm text-yellow-300">
              Copy it now: it is shown this once. The dashboard keeps only a hash of it, so nobody can show it again;
              if it is lost, cancel it below and create another.
            </p>
            <p className="text-sm text-gray-400">
              It works once, until {new Date(generatedToken.expiresAt).toLocaleString()}.{' '}
              {generatedToken.reEnrolment
                ? "On the room's table screen, enter it under Settings, then AI & dashboard, as the Enrollment token, save, and restart the room software. The room keeps its place here, with its history."
                : "Put it in the room's config as dashboard.enrollment_token, or on its table screen under Settings, then AI & dashboard."}
            </p>
            <div className="flex gap-3">
              <button onClick={copy} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors">
                {copied ? 'Copied' : 'Copy token'}
              </button>
              <button
                onClick={() => setGeneratedToken(null)}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
              >
                I have copied it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rooms enrolled before device keys */}
      {needEnrolment.length > 0 && (
        <div className="bg-yellow-900/20 border border-yellow-600 rounded-lg p-6">
          <h2 className="text-lg font-medium mb-2">Rooms that must enrol again</h2>
          <p className="text-sm text-gray-300 mb-4">
            These rooms were enrolled before each room had its own key, and stay offline until they enrol again, once.
            Create a token for each and enter it on the room. A room keeps its place here, with its history.
          </p>
          <div className="space-y-3">
            {needEnrolment.map((device: any) => (
              <div key={device.id} className="flex items-center justify-between p-4 bg-gray-700 rounded-lg">
                <div>
                  <p className="font-medium">{device.roomName}</p>
                  <p className="text-sm text-gray-400">
                    {device.location ? `${device.location} · ` : ''}Last seen: {new Date(device.lastSeen).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => createTokenFor.mutate(device.id)}
                  disabled={createTokenFor.isPending}
                  className="px-3 py-1 text-sm bg-blue-600 hover:bg-blue-700 rounded disabled:opacity-50"
                >
                  Create token
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pending enrollments */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-medium mb-4">Pending Enrollments</h2>
        {pending?.pendingDevices && pending.pendingDevices.length > 0 ? (
          <div className="space-y-3">
            {pending.pendingDevices.map((device: any) => (
              <div
                key={device.id}
                className="flex items-center justify-between p-4 bg-gray-700 rounded-lg"
              >
                <div>
                  <p className="font-medium">
                    {device.roomName}
                    {device.reEnrolment && <span className="ml-2 text-xs text-yellow-300">enrols again</span>}
                  </p>
                  <p className="text-sm text-gray-400">
                    Created: {new Date(device.createdAt).toLocaleString()}
                    {' · '}
                    {device.hasToken
                      ? `Token works until ${new Date(device.expiresAt).toLocaleString()}`
                      : 'Token expired: cancel, and create another'}
                  </p>
                </div>
                <button
                  onClick={() => cancelEnrollment.mutate(device.id)}
                  className="px-3 py-1 text-sm text-red-400 hover:bg-red-900/50 rounded"
                >
                  Cancel
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-400">No pending enrollments</p>
        )}
      </div>
    </div>
  );
}
