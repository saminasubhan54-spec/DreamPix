import { apiClient } from './client';
import { shouldUseStaticData, staticStore } from './staticStore';
import { Category, CategoryResult } from '../types';

export const categoriesApi = {
  async getAll(page = 1, perPage = 20): Promise<CategoryResult> {
    if (shouldUseStaticData()) {
      return staticStore.getCategories(page, perPage);
    }
    try {
      const response = await apiClient.get<CategoryResult>(
        `/categories?page=${page}&per_page=${perPage}`
      );
      if (response.success && response.data) {
        return response.data;
      }
    } catch {
      // Fallback to static data when local backend is unavailable
    }
    return staticStore.getCategories(page, perPage);
  },

  async getById(id: number): Promise<Category> {
    if (shouldUseStaticData()) {
      return staticStore.getCategoryById(id);
    }
    try {
      const response = await apiClient.get<Category>(`/categories/${id}`);
      if (response.success && response.data) {
        return response.data;
      }
    } catch {
      // Fallback to static data
    }
    return staticStore.getCategoryById(id);
  },
};
