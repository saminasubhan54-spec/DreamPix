import { apiClient } from './client';
import { shouldUseStaticData, staticStore } from './staticStore';
import { ApiResponse } from '../types';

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
  if (shouldUseStaticData()) {
    const res = staticStore.registerLocal(data);
    return {
      success: res.success,
      data: res.data as AuthResponse,
      message: res.message || null,
    };
  }
  return apiClient.post<AuthResponse>('/auth/register', data);
};

export const loginApi = async (data: {
  email: string;
  password: string;
}): Promise<ApiResponse<AuthResponse>> => {
  if (shouldUseStaticData()) {
    const res = staticStore.loginLocal(data);
    return {
      success: res.success,
      data: res.data as AuthResponse,
      message: res.message || null,
    };
  }
  return apiClient.post<AuthResponse>('/auth/login', data);
};

export const getProfileApi = async (): Promise<ApiResponse<User>> => {
  if (shouldUseStaticData()) {
    const res = staticStore.getProfileLocal();
    return {
      success: res.success,
      data: res.data as User,
      message: res.message || null,
    };
  }
  return apiClient.get<User>('/user/profile');
};

export const updateProfileApi = async (data: {
  name?: string;
  email?: string;
  bio?: string;
  avatar?: string;
}): Promise<ApiResponse<User>> => {
  if (shouldUseStaticData()) {
    const res = staticStore.updateProfileLocal(data);
    return {
      success: res.success,
      data: res.data as User,
      message: res.message || null,
    };
  }
  return apiClient.put<User>('/user/profile', data);
};
