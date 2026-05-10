import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import type { SosAlert } from '../types';
import LoadingSkeleton from '../components/LoadingSkeleton';

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function AlertHistory() {
  const [alerts, setAlerts] = useState<SosAlert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<SosAlert[]>('/sos/my-alerts')
      .then((r) => setAlerts(r.data))
      .catch(() => toast.error('Failed to load alert history'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Alert History</h1>
        <p className="text-gray-500 mt-1">Your past SOS alerts</p>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : alerts.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-5xl mb-4">📋</div>
          <h3 className="font-bold text-lg mb-2">No alerts yet</h3>
          <p className="text-gray-500 text-sm">
            Your SOS alert history will appear here
          </p>
        </div>
      ) : (
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200" />

          <div className="space-y-6">
            {alerts.map((alert) => (
              <div key={alert.id} className="flex gap-6 relative">
                {/* Timeline dot */}
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center text-white text-lg flex-shrink-0 z-10 shadow ${
                    alert.status === 'ACTIVE'
                      ? 'bg-red-600 animate-pulse'
                      : 'bg-green-600'
                  }`}
                >
                  {alert.status === 'ACTIVE' ? '🚨' : '✅'}
                </div>

                <div className="card flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                    <div>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          alert.status === 'ACTIVE'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {alert.status === 'ACTIVE' ? '🔴 Active' : '🟢 Resolved'}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400">{formatDate(alert.createdAt)}</span>
                  </div>

                  {alert.address && (
                    <p className="text-sm text-gray-700 mb-2">
                      📍 {alert.address}
                    </p>
                  )}

                  <p className="text-xs text-gray-400 mb-3">
                    Coordinates: {Number(alert.latitude).toFixed(5)},{' '}
                    {Number(alert.longitude).toFixed(5)}
                  </p>

                  <a
                    href={`https://www.google.com/maps?q=${alert.latitude},${alert.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline"
                  >
                    🗺️ View on Google Maps
                  </a>

                  {alert.status === 'ACTIVE' && (
                    <p className="text-xs text-red-500 mt-2 font-medium">
                      ⚠️ This alert is still active
                    </p>
                  )}

                  {alert.status === 'RESOLVED' && alert.updatedAt !== alert.createdAt && (
                    <p className="text-xs text-gray-400 mt-2">
                      Resolved: {formatDate(alert.updatedAt)}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
