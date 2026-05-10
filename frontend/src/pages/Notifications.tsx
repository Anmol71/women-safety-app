import { useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import { useNotificationStore } from '../store/notification.store';
import type { Notification } from '../types';
import LoadingSkeleton from '../components/LoadingSkeleton';

const typeIcon: Record<string, string> = {
  SOS_TRIGGERED: '🚨',
  SOS_RESOLVED: '✅',
  DANGER_ZONE_APPROVED: '🗺️',
  DANGER_ZONE_REJECTED: '❌',
  SYSTEM: '🔔',
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function Notifications() {
  const { notifications, setNotifications, markAsRead } = useNotificationStore();
  const loading = notifications.length === 0;

  useEffect(() => {
    api
      .get<Notification[]>('/notifications')
      .then((r) => setNotifications(r.data))
      .catch(() => toast.error('Failed to load notifications'));
  }, []);

  const handleMarkRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      markAsRead(id);
    } catch {
      toast.error('Failed to mark as read');
    }
  };

  const handleMarkAllRead = async () => {
    const unread = notifications.filter((n) => !n.isRead);
    if (unread.length === 0) return;
    try {
      await Promise.all(unread.map((n) => api.patch(`/notifications/${n.id}/read`)));
      unread.forEach((n) => markAsRead(n.id));
      toast.success('All marked as read');
    } catch {
      toast.error('Failed to mark all as read');
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
          {unreadCount > 0 && (
            <p className="text-gray-500 mt-1">{unreadCount} unread</p>
          )}
        </div>
        {unreadCount > 0 && (
          <button onClick={handleMarkAllRead} className="btn-secondary text-sm">
            Mark all read
          </button>
        )}
      </div>

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : notifications.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-5xl mb-4">🔔</div>
          <h3 className="font-bold text-lg mb-2">No notifications</h3>
          <p className="text-gray-500 text-sm">You're all caught up!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className={`flex items-start gap-3 p-4 rounded-xl border transition-colors ${
                notif.isRead
                  ? 'bg-white border-gray-100'
                  : 'bg-red-50 border-red-100'
              }`}
            >
              <span className="text-2xl flex-shrink-0 mt-0.5">
                {typeIcon[notif.type] ?? '🔔'}
              </span>
              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm ${notif.isRead ? 'text-gray-600' : 'text-gray-900 font-medium'}`}
                >
                  {notif.message}
                </p>
                <p className="text-xs text-gray-400 mt-1">{formatDate(notif.createdAt)}</p>
              </div>
              {!notif.isRead && (
                <button
                  onClick={() => handleMarkRead(notif.id)}
                  className="text-xs text-red-600 hover:underline flex-shrink-0"
                >
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
