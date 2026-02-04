import { api } from './client';

export interface AdminDashboardStats {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
}

export const dashboardApi = {
  getAdminStats: (token: string) =>
    api.get<AdminDashboardStats>('/dashboard/admin', token),
};
