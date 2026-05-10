import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { useAuthStore } from '../store/auth.store';
import { useNotificationStore } from '../store/notification.store';
import { getSocket } from '../lib/socket';
import type { SosAlert, TrustedContact, Notification } from '../types';
import LoadingSkeleton from '../components/LoadingSkeleton';

export default function Dashboard() {
  const { user } = useAuthStore();
  const { notifications, setNotifications, addNotification, unreadCount } =
    useNotificationStore();
  const [activeAlert, setActiveAlert] = useState<SosAlert | null>(null);
  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [sosLoading, setSosLoading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [alertsRes, contactsRes, notifRes] = await Promise.all([
          api.get<SosAlert[]>('/sos/my-alerts'),
          api.get<TrustedContact[]>('/trusted-contacts'),
          api.get<Notification[]>('/notifications'),
        ]);
        const active = alertsRes.data.find((a) => a.status === 'ACTIVE');
        setActiveAlert(active ?? null);
        setContacts(contactsRes.data);
        setNotifications(notifRes.data);
      } catch {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();

    const socket = getSocket();
    if (socket) {
      socket.on('notification:new', (notif: Notification) => {
        addNotification(notif);
        toast(notif.message, { icon: '🔔' });
      });
    }

    return () => {
      getSocket()?.off('notification:new');
    };
  }, []);

  const triggerSOS = async () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    setSosLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { data } = await api.post<SosAlert>('/sos/trigger', {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          setActiveAlert(data);
          toast.success('🚨 SOS Alert Triggered! Your contacts have been notified.', {
            duration: 5000,
          });
        } catch {
          toast.error('Failed to trigger SOS alert');
        } finally {
          setSosLoading(false);
        }
      },
      () => {
        toast.error('Unable to get your location. Please enable GPS.');
        setSosLoading(false);
      },
    );
  };

  const resolveAlert = async () => {
    if (!activeAlert) return;
    try {
      await api.patch(`/sos/${activeAlert.id}/resolve`);
      setActiveAlert(null);
      toast.success('Alert resolved');
    } catch {
      toast.error('Failed to resolve alert');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome, {user?.firstName} 👋
        </h1>
        <p className="text-gray-500 mt-1">Stay safe, stay connected</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* SOS Button Column */}
        <div className="lg:col-span-2">
          <div className="card text-center py-12">
            {activeAlert ? (
              <div>
                <div className="text-6xl mb-4 animate-pulse">🚨</div>
                <h2 className="text-2xl font-bold text-red-600 mb-2">
                  SOS ACTIVE
                </h2>
                <p className="text-gray-600 mb-6">
                  Your trusted contacts have been notified. Help is on the way.
                </p>
                <button
                  onClick={resolveAlert}
                  className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-xl text-lg transition-colors"
                >
                  ✅ Mark as Safe
                </button>
              </div>
            ) : (
              <div>
                <p className="text-gray-500 mb-8 text-lg">
                  Press and hold the SOS button in an emergency
                </p>
                <button
                  onClick={triggerSOS}
                  disabled={sosLoading}
                  className="w-48 h-48 rounded-full bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold text-2xl shadow-2xl transition-all duration-150 transform active:scale-95 focus:outline-none focus:ring-8 focus:ring-red-300 mx-auto block disabled:opacity-70"
                  aria-label="Trigger SOS Emergency Alert"
                >
                  {sosLoading ? (
                    <span className="text-base">Getting location…</span>
                  ) : (
                    <>
                      <div className="text-4xl mb-1">🆘</div>
                      <div>SOS</div>
                    </>
                  )}
                </button>
                <p className="text-xs text-gray-400 mt-6">
                  This will share your GPS location with your trusted contacts
                </p>
              </div>
            )}
          </div>

          {/* Danger Zone Map Preview */}
          <div className="card mt-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">Nearby Danger Zones</h3>
              <Link to="/map" className="text-red-600 text-sm font-medium hover:underline">
                View full map →
              </Link>
            </div>
            <div className="bg-gray-100 rounded-lg h-40 flex items-center justify-center text-gray-400">
              <Link to="/map" className="flex flex-col items-center hover:text-red-600 transition-colors">
                <span className="text-4xl mb-2">🗺️</span>
                <span>Open Safety Map</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Trusted Contacts */}
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">Trusted Contacts</h3>
              <Link
                to="/trusted-contacts"
                className="text-red-600 text-sm font-medium hover:underline"
              >
                Manage →
              </Link>
            </div>
            {loading ? (
              <LoadingSkeleton rows={3} />
            ) : contacts.length === 0 ? (
              <div className="text-center py-6">
                <div className="text-4xl mb-2">👥</div>
                <p className="text-gray-500 text-sm">No contacts added yet</p>
                <Link
                  to="/trusted-contacts"
                  className="text-red-600 text-sm font-medium hover:underline mt-1 block"
                >
                  Add contacts →
                </Link>
              </div>
            ) : (
              <ul className="space-y-3">
                {contacts.slice(0, 5).map((c) => (
                  <li key={c.id} className="flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-bold text-sm flex-shrink-0">
                      {c.name[0].toUpperCase()}
                    </div>
                    <div>
                      <div className="font-medium text-sm">{c.name}</div>
                      <div className="text-xs text-gray-500">{c.phone}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Recent Notifications */}
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg flex items-center gap-2">
                Notifications
                {unreadCount > 0 && (
                  <span className="bg-red-600 text-white text-xs rounded-full px-2 py-0.5">
                    {unreadCount}
                  </span>
                )}
              </h3>
              <Link
                to="/notifications"
                className="text-red-600 text-sm font-medium hover:underline"
              >
                All →
              </Link>
            </div>
            {loading ? (
              <LoadingSkeleton rows={3} />
            ) : notifications.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-4">
                No notifications yet
              </p>
            ) : (
              <ul className="space-y-3">
                {notifications.slice(0, 5).map((n) => (
                  <li
                    key={n.id}
                    className={`text-sm p-2 rounded-lg ${n.isRead ? 'text-gray-500' : 'bg-red-50 text-gray-800 font-medium'}`}
                  >
                    {n.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
