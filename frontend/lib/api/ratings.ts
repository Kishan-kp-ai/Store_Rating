import { api } from './client';

export interface Rating {
  id: string;
  rating: number;
  userId: string;
  storeId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRatingData {
  storeId: string;
  rating: number;
}

export interface UpdateRatingData {
  rating: number;
}

export const ratingsApi = {
  create: (data: CreateRatingData, token: string) =>
    api.post<Rating>('/ratings', data, token),

  update: (id: string, data: UpdateRatingData, token: string) =>
    api.put<Rating>(`/ratings/${id}`, data, token),

  getByStore: (storeId: string, token: string) =>
    api.get<Rating[]>(`/ratings/store/${storeId}`, token),

  getMyRatings: (token: string) =>
    api.get<Rating[]>('/ratings/my-ratings', token),
};
