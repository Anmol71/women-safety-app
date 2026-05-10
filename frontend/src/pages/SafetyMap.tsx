import { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import toast from 'react-hot-toast';
import api from '../lib/api';
import type { DangerZone, DangerZoneSeverity } from '../types';
import { useAuthStore } from '../store/auth.store';

// Fix Leaflet default icon paths broken by Vite bundling
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const severityColor: Record<DangerZoneSeverity, string> = {
  LOW: '#eab308',
  MEDIUM: '#f97316',
  HIGH: '#ef4444',
};

function createSeverityIcon(severity: DangerZoneSeverity) {
  const color = severityColor[severity];
  return L.divIcon({
    html: `<div style="background:${color};width:20px;height:20px;border-radius:50%;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.4)"></div>`,
    className: '',
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

const blueIcon = L.divIcon({
  html: `<div style="background:#2563eb;width:16px;height:16px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.5)"></div>`,
  className: '',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

interface ReportForm {
  description: string;
  severity: DangerZoneSeverity;
  address: string;
}

interface ClickCoords {
  lat: number;
  lng: number;
}

function MapClickHandler({ onMapClick }: { onMapClick: (coords: ClickCoords) => void }) {
  useMapEvents({
    click(e) {
      onMapClick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function MapAutoCenter({ position }: { position: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.flyTo(position, 14, { duration: 1.5 });
    }
  }, [map, position]);
  return null;
}

export default function SafetyMap() {
  const { isAuthenticated } = useAuthStore();
  const [zones, setZones] = useState<DangerZone[]>([]);
  const [userPos, setUserPos] = useState<[number, number] | null>(null);
  const [clickCoords, setClickCoords] = useState<ClickCoords | null>(null);
  const [form, setForm] = useState<ReportForm>({ description: '', severity: 'MEDIUM', address: '' });
  const [submitting, setSubmitting] = useState(false);
  const [upvotingId, setUpvotingId] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api
      .get<DangerZone[]>('/danger-zones')
      .then((r) => setZones(r.data))
      .catch(() => toast.error('Failed to load danger zones'));

    navigator.geolocation?.getCurrentPosition(
      (pos) => setUserPos([pos.coords.latitude, pos.coords.longitude]),
      () => {},
    );
  }, []);

  const handleUpvote = async (id: string) => {
    if (!isAuthenticated) {
      toast.error('Please login to upvote');
      return;
    }
    setUpvotingId(id);
    try {
      await api.patch(`/danger-zones/${id}/upvote`);
      setZones((prev) => prev.map((z) => (z.id === id ? { ...z, upvotes: z.upvotes + 1 } : z)));
      toast.success('Upvoted!');
    } catch {
      toast.error('Failed to upvote');
    } finally {
      setUpvotingId(null);
    }
  };

  const handleMapClick = (coords: ClickCoords) => {
    if (!isAuthenticated) return;
    setClickCoords(coords);
    setForm({ description: '', severity: 'MEDIUM', address: '' });
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clickCoords) return;
    setSubmitting(true);
    try {
      const { data } = await api.post<DangerZone>('/danger-zones', {
        latitude: clickCoords.lat,
        longitude: clickCoords.lng,
        description: form.description,
        severity: form.severity,
        address: form.address || undefined,
      });
      toast.success('Danger zone reported! It will be reviewed by an admin.');
      setClickCoords(null);
      setZones((prev) => [...prev, data]);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e.response?.data?.message ?? 'Failed to report danger zone');
    } finally {
      setSubmitting(false);
    }
  };

  const defaultCenter: [number, number] = userPos ?? [28.6139, 77.209];

  return (
    <div className="flex flex-col h-[calc(100vh-64px)]">
      {/* Legend */}
      <div className="bg-white border-b px-4 py-2 flex items-center gap-6 text-sm flex-wrap">
        <span className="font-semibold text-gray-700">Danger Zones:</span>
        {(Object.entries(severityColor) as [DangerZoneSeverity, string][]).map(([sev, color]) => (
          <span key={sev} className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full inline-block" style={{ background: color }} />
            {sev}
          </span>
        ))}
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full inline-block bg-blue-600" />
          You
        </span>
        {isAuthenticated && (
          <span className="text-gray-400 text-xs ml-auto">Click map to report a danger zone</span>
        )}
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Map */}
        <div className="flex-1">
          <MapContainer
            center={defaultCenter}
            zoom={12}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />
            <MapClickHandler onMapClick={handleMapClick} />
            <MapAutoCenter position={userPos} />

            {userPos && (
              <Marker position={userPos} icon={blueIcon}>
                <Popup>Your current location</Popup>
              </Marker>
            )}

            {zones
              .filter((z) => z.status === 'APPROVED')
              .map((zone) => (
                <Marker
                  key={zone.id}
                  position={[zone.latitude, zone.longitude]}
                  icon={createSeverityIcon(zone.severity)}
                >
                  <Popup>
                    <div className="min-w-[180px]">
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className="text-xs font-bold px-2 py-0.5 rounded-full text-white"
                          style={{ background: severityColor[zone.severity] }}
                        >
                          {zone.severity}
                        </span>
                      </div>
                      <p className="text-sm font-medium mb-1">{zone.description}</p>
                      {zone.address && (
                        <p className="text-xs text-gray-500 mb-2">{zone.address}</p>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-400">👍 {zone.upvotes} upvotes</span>
                        {isAuthenticated && (
                          <button
                            onClick={() => handleUpvote(zone.id)}
                            disabled={upvotingId === zone.id}
                            className="text-xs bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700 disabled:opacity-50"
                          >
                            {upvotingId === zone.id ? '...' : 'Upvote'}
                          </button>
                        )}
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}

            {clickCoords && (
              <Marker position={[clickCoords.lat, clickCoords.lng]}>
                <Popup>Reporting here</Popup>
              </Marker>
            )}
          </MapContainer>
        </div>

        {/* Report Panel */}
        {clickCoords && isAuthenticated && (
          <div
            ref={formRef}
            className="w-80 bg-white border-l shadow-lg p-5 overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">Report Danger Zone</h3>
              <button
                onClick={() => setClickCoords(null)}
                className="text-gray-400 hover:text-gray-600 text-xl leading-none"
              >
                ×
              </button>
            </div>
            <p className="text-xs text-gray-500 mb-4">
              Location: {clickCoords.lat.toFixed(5)}, {clickCoords.lng.toFixed(5)}
            </p>
            <form onSubmit={handleReport} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description *
                </label>
                <textarea
                  className="input-field resize-none"
                  rows={3}
                  placeholder="Describe the danger (e.g. Poor lighting, frequent harassment)"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                  minLength={10}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Severity *
                </label>
                <select
                  className="input-field"
                  value={form.severity}
                  onChange={(e) => setForm({ ...form, severity: e.target.value as DangerZoneSeverity })}
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address (optional)
                </label>
                <input
                  className="input-field"
                  placeholder="Street name or landmark"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </div>
              <button
                type="submit"
                className="btn-primary w-full py-2"
                disabled={submitting}
              >
                {submitting ? 'Submitting…' : 'Submit Report'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
