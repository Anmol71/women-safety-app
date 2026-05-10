import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth.store';
import { useNotificationStore } from '../store/notification.store';
import api from '../lib/api';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, isAuthenticated, clearAuth } = useAuthStore();
  const { unreadCount } = useNotificationStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post('/auth/sign-out');
    } catch {
      // ignore
    } finally {
      clearAuth();
      toast.success('Logged out successfully');
      navigate('/login');
    }
  };

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <span className="text-2xl">🛡️</span>
            <span className="font-bold text-red-600 text-lg">SafeGuard</span>
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center space-x-4">
              <Link
                to="/dashboard"
                className="text-gray-600 hover:text-red-600 font-medium transition-colors"
              >
                Dashboard
              </Link>
              <Link
                to="/map"
                className="text-gray-600 hover:text-red-600 font-medium transition-colors"
              >
                Safety Map
              </Link>
              {user?.role === 'ADMIN' && (
                <Link
                  to="/admin"
                  className="text-gray-600 hover:text-red-600 font-medium transition-colors"
                >
                  Admin
                </Link>
              )}
              <Link to="/notifications" className="relative">
                <span className="text-gray-600 hover:text-red-600 font-medium transition-colors">
                  🔔
                </span>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Link>
              <Link
                to="/profile"
                className="text-gray-600 hover:text-red-600 font-medium transition-colors"
              >
                {user?.firstName}
              </Link>
              <button onClick={handleLogout} className="btn-secondary text-sm">
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <Link
                to="/login"
                className="text-gray-600 hover:text-red-600 font-medium"
              >
                Login
              </Link>
              <Link to="/register" className="btn-primary text-sm">
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
