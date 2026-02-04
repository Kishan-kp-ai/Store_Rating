import { api } from './client';
import { User } from './auth';

export interface CreateUserData {
  name: string;
  email: string;
  address: string;
  password: string;
  role?: 'admin' | 'user' | 'store_owner';
}

export interface UserFilters {
  name?: string;
  email?: string;
  address?: string;
  role?: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export const usersApi = {
  getAll: (token: string, filters?: UserFilters) => {
    const params = new URLSearchParams();
    if (filters?.name) params.append('name', filters.name);
    if (filters?.email) params.append('email', filters.email);
    if (filters?.address) params.append('address', filters.address);
    if (filters?.role) params.append('role', filters.role);
    if (filters?.sortBy) params.append('sortBy', filters.sortBy);
    if (filters?.sortOrder) params.append('sortOrder', filters.sortOrder);
    
    const queryString = params.toString();
    return api.get<User[]>(`/users${queryString ? `?${queryString}` : ''}`, token);
  },

  getOne: (id: string, token: string) =>
    api.get<User>(`/users/${id}`, token),

  create: (data: CreateUserData, token: string) =>
    api.post<User>('/users', data, token),
};
