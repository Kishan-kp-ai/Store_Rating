import { api } from './client';

export interface Store {
  id: string;
  name: string;
  email: string;
  address: string;
  ownerId: string;
  ownerName?: string;
  averageRating: number;
  totalRatings: number;
  userRating: number | null;
  createdAt: string;
}

export interface StoreWithRatings extends Store {
  ratings: {
    id: string;
    rating: number;
    userName: string;
    userEmail: string;
    createdAt: string;
  }[];
}

export interface CreateStoreData {
  name: string;
  email: string;
  address: string;
  ownerId: string;
}

export interface StoreFilters {
  name?: string;
  address?: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export const storesApi = {
  getAll: (token: string, filters?: StoreFilters) => {
    const params = new URLSearchParams();
    if (filters?.name) params.append('name', filters.name);
    if (filters?.address) params.append('address', filters.address);
    if (filters?.sortBy) params.append('sortBy', filters.sortBy);
    if (filters?.sortOrder) params.append('sortOrder', filters.sortOrder);
    
    const queryString = params.toString();
    return api.get<Store[]>(`/stores${queryString ? `?${queryString}` : ''}`, token);
  },

  getOne: (id: string, token: string) =>
    api.get<Store>(`/stores/${id}`, token),

  getMyStores: (token: string) =>
    api.get<StoreWithRatings[]>('/stores/my-stores', token),

  create: (data: CreateStoreData, token: string) =>
    api.post<Store>('/stores', data, token),
};
