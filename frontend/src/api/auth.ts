import { apiClient } from './client';
import type { ApiResponse } from '../types';

export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  bio?: string;
  avatar?: string;
  status?: string;
  created_at?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export const registerApi = async (data: {
  name: string;
  email: string;
  password: string;
  bio?: string;
}): Promise<ApiResponse<AuthResponse>> => {
  return apiClient.post<AuthResponse>('/auth/register', data);
};

export const loginApi = async (data: {
  email: string;
  password: string;
}): Promise<ApiResponse<AuthResponse>> => {
  return apiClient.post<AuthResponse>('/auth/login', data);
};

export const getProfileApi = async (): Promise<ApiResponse<User>> => {
  return apiClient.get<User>('/user/profile');
};

export const updateProfileApi = async (data: {
  name?: string;
  email?: string;
  bio?: string;
  avatar?: string;
}): Promise<ApiResponse<User>> => {
  return apiClient.put<User>('/user/profile', data);
};

export const deleteAccountApi = (): Promise<ApiResponse<null>> =>
  apiClient.delete<null>('/user/account');
