export type UserRole = 'USER' | 'ADMIN';
export type SosStatus = 'ACTIVE' | 'RESOLVED';
export type DangerZoneSeverity = 'LOW' | 'MEDIUM' | 'HIGH';
export type DangerZoneStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface User {
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: UserRole;
  profilePhoto: string | null;
  isVerified: boolean;
}

export interface TrustedContact {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  relationship: string | null;
  createdAt: string;
}

export interface SosAlert {
  id: string;
  userId: string;
  latitude: number;
  longitude: number;
  address: string | null;
  status: SosStatus;
  createdAt: string;
  updatedAt: string;
}

export interface DangerZone {
  id: string;
  reportedBy: string;
  latitude: number;
  longitude: number;
  address: string | null;
  description: string;
  severity: DangerZoneSeverity;
  upvotes: number;
  status: DangerZoneStatus;
  createdAt: string;
}

export interface Notification {
  id: string;
  type: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface AdminDashboard {
  totalUsers: number;
  activeSosAlerts: number;
  pendingDangerZones: number;
  alertsToday: number;
}

export interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: UserRole;
  isBlocked: boolean;
  createdAt: string;
}

export interface PaginatedUsers {
  data: AdminUser[];
  total: number;
  page: number;
  limit: number;
}
