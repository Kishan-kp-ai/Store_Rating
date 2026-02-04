import { api } from './client';

export interface User {
  id: string;
  name: string;
  email: string;
  address: string;
  role: 'admin' | 'user' | 'store_owner';
  createdAt: string;
  averageRating?: number;
}

export interface AuthResponse {
  user: User;
  access_token: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  address: string;
  password: string;
}

export interface UpdatePasswordData {
  currentPassword: string;
  newPassword: string;
}

export const authApi = {
  login: (data: LoginData) =>
    api.post<AuthResponse>('/auth/login', data),

  register: (data: RegisterData) =>
    api.post<AuthResponse>('/auth/register', data),

  getMe: (token: string) =>
    api.get<User>('/users/me', token),

  updatePassword: (data: UpdatePasswordData, token: string) =>
    api.put<{ message: string }>('/users/password', data, token),
};
