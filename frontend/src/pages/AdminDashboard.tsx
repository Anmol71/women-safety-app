import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import type { AdminDashboard as Stats, AdminUser, DangerZone, PaginatedUsers, SosAlert } from '../types';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { getSocket } from '../lib/socket';

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' });
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [pendingZones, setPendingZones] = useState<DangerZone[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [liveAlerts, setLiveAlerts] = useState<SosAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const LIMIT = 10;

  useEffect(() => {
    fetchAll();

    const socket = getSocket();
    if (socket) {
      socket.on('sos:triggered', (alert: SosAlert) => {
        setLiveAlerts((prev) => [alert, ...prev].slice(0, 10));
        toast('🚨 New SOS Alert!', { duration: 6000 });
      });
      socket.on('sos:resolved', (alert: SosAlert) => {
        setLiveAlerts((prev) => prev.map((a) => (a.id === alert.id ? alert : a)));
      });
    }

    return () => {
      getSocket()?.off('sos:triggered');
      getSocket()?.off('sos:resolved');
    };
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [page]);

  const fetchAll = async () => {
    try {
      const [statsRes, zonesRes] = await Promise.all([
        api.get<Stats>('/admin/dashboard'),
        api.get<DangerZone[]>('/admin/danger-zones/pending'),
      ]);
      setStats(statsRes.data);
      setPendingZones(zonesRes.data);
    } catch {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const { data } = await api.get<PaginatedUsers>(`/admin/users?page=${page}&limit=${LIMIT}`);
      setUsers(data.data);
      setTotal(data.total);
    } catch {
      toast.error('Failed to load users');
    }
  };

  const handleZoneAction = async (id: string, action: 'approve' | 'reject') => {
    setActionLoading(id + action);
    try {
      await api.patch(`/admin/danger-zones/${id}/${action}`);
      setPendingZones((prev) => prev.filter((z) => z.id !== id));
      toast.success(`Zone ${action}d`);
      setStats((s) => s ? { ...s, pendingDangerZones: s.pendingDangerZones - 1 } : s);
    } catch {
      toast.error(`Failed to ${action} zone`);
    } finally {
      setActionLoading(null);
    }
  };

  const handleBlockUser = async (id: string, block: boolean) => {
    setActionLoading(id);
    try {
      await api.patch(`/admin/users/${id}/${block ? 'block' : 'unblock'}`);
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, isBlocked: block } : u)));
      toast.success(`User ${block ? 'blocked' : 'unblocked'}`);
    } catch {
      toast.error('Failed to update user');
    } finally {
      setActionLoading(null);
    }
  };

  const statCards = stats
    ? [
        { label: 'Total Users', value: stats.totalUsers, icon: '👥', color: 'text-blue-600' },
        { label: 'Active SOS Alerts', value: stats.activeSosAlerts, icon: '🚨', color: 'text-red-600' },
        { label: 'Pending Zones', value: stats.pendingDangerZones, icon: '📍', color: 'text-orange-500' },
        { label: 'Alerts Today', value: stats.alertsToday, icon: '📊', color: 'text-green-600' },
      ]
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>

      {/* Stats */}
      {loading ? (
        <LoadingSkeleton rows={2} />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((s) => (
            <div key={s.label} className="card text-center">
              <div className="text-3xl mb-1">{s.icon}</div>
              <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-sm text-gray-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Live SOS Feed */}
        <div className="card">
          <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
            Live SOS Feed
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          </h2>
          {liveAlerts.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">No live alerts</p>
          ) : (
            <ul className="space-y-2 max-h-60 overflow-y-auto">
              {liveAlerts.map((a) => (
                <li
                  key={a.id}
                  className={`text-sm p-3 rounded-lg flex justify-between items-center ${
                    a.status === 'ACTIVE' ? 'bg-red-50 text-red-800' : 'bg-green-50 text-green-800'
                  }`}
                >
                  <span>
                    {a.status === 'ACTIVE' ? '🚨' : '✅'} {a.address ?? `${Number(a.latitude).toFixed(3)}, ${Number(a.longitude).toFixed(3)}`}
                  </span>
                  <span className="text-xs opacity-70">{formatDate(a.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Pending Danger Zones */}
        <div className="card">
          <h2 className="font-bold text-lg mb-4">
            Pending Danger Zones
            {pendingZones.length > 0 && (
              <span className="ml-2 bg-orange-500 text-white text-xs rounded-full px-2 py-0.5">
                {pendingZones.length}
              </span>
            )}
          </h2>
          {loading ? (
            <LoadingSkeleton rows={3} />
          ) : pendingZones.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">No pending zones</p>
          ) : (
            <ul className="space-y-3 max-h-72 overflow-y-auto">
              {pendingZones.map((zone) => (
                <li key={zone.id} className="border rounded-lg p-3">
                  <div className="flex justify-between items-start mb-2">
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        zone.severity === 'HIGH'
                          ? 'bg-red-100 text-red-700'
                          : zone.severity === 'MEDIUM'
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {zone.severity}
                    </span>
                    <span className="text-xs text-gray-400">{formatDate(zone.createdAt)}</span>
                  </div>
                  <p className="text-sm text-gray-700 mb-1 line-clamp-2">{zone.description}</p>
                  {zone.address && (
                    <p className="text-xs text-gray-400 mb-2">{zone.address}</p>
                  )}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleZoneAction(zone.id, 'approve')}
                      disabled={actionLoading === zone.id + 'approve'}
                      className="text-xs bg-green-600 text-white px-3 py-1 rounded-lg hover:bg-green-700 disabled:opacity-50"
                    >
                      {actionLoading === zone.id + 'approve' ? '…' : 'Approve'}
                    </button>
                    <button
                      onClick={() => handleZoneAction(zone.id, 'reject')}
                      disabled={actionLoading === zone.id + 'reject'}
                      className="text-xs bg-red-600 text-white px-3 py-1 rounded-lg hover:bg-red-700 disabled:opacity-50"
                    >
                      {actionLoading === zone.id + 'reject' ? '…' : 'Reject'}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* User Management */}
      <div className="card">
        <h2 className="font-bold text-lg mb-4">User Management</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="pb-3 pr-4">User</th>
                <th className="pb-3 pr-4">Email</th>
                <th className="pb-3 pr-4">Role</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 pr-4">Joined</th>
                <th className="pb-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="py-3 pr-4 font-medium">
                    {u.firstName} {u.lastName}
                  </td>
                  <td className="py-3 pr-4 text-gray-500">{u.email}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        u.role === 'ADMIN'
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        u.isBlocked
                          ? 'bg-red-100 text-red-700'
                          : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {u.isBlocked ? 'Blocked' : 'Active'}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-gray-400 text-xs">{formatDate(u.createdAt)}</td>
                  <td className="py-3">
                    {u.role !== 'ADMIN' && (
                      <button
                        onClick={() => handleBlockUser(u.id, !u.isBlocked)}
                        disabled={actionLoading === u.id}
                        className={`text-xs px-3 py-1 rounded-lg font-medium disabled:opacity-50 ${
                          u.isBlocked
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-red-100 text-red-700 hover:bg-red-200'
                        }`}
                      >
                        {actionLoading === u.id ? '…' : u.isBlocked ? 'Unblock' : 'Block'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {total > LIMIT && (
          <div className="flex justify-between items-center mt-4 text-sm text-gray-500">
            <span>
              Showing {(page - 1) * LIMIT + 1}–{Math.min(page * LIMIT, total)} of {total}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary py-1 px-3 text-xs disabled:opacity-40"
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page * LIMIT >= total}
                className="btn-secondary py-1 px-3 text-xs disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
