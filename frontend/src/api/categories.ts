import { apiClient } from './client';
import { Category, CategoryResult } from '../types';

export const categoriesApi = {
  async getAll(page = 1, perPage = 20): Promise<CategoryResult> {
    const response = await apiClient.get<CategoryResult>(
      `/categories?page=${page}&per_page=${perPage}`
    );
    return response.data;
  },

  async getById(id: number): Promise<Category> {
    const response = await apiClient.get<Category>(`/categories/${id}`);
    return response.data;
  },
};
