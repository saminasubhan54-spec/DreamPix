import { apiClient } from './client';
import { Prompt, SearchResult } from '../types';

export const promptsApi = {
  async getAll(params: {
    page?: number;
    perPage?: number;
    category_id?: number;
    category?: string;
    search?: string;
    sort?: string;
  } = {}): Promise<SearchResult> {
    const searchParams = new URLSearchParams();
    if (params.page) searchParams.set('page', String(params.page));
    if (params.perPage) searchParams.set('per_page', String(params.perPage));
    if (params.category_id) searchParams.set('category_id', String(params.category_id));
    if (params.category) searchParams.set('category', params.category);
    if (params.search) searchParams.set('search', params.search);
    if (params.sort) searchParams.set('sort', params.sort);

    const response = await apiClient.get<SearchResult>(
      `/prompts?${searchParams.toString()}`
    );
    return response.data;
  },

  async getUserPrompts(status?: string, page = 1, perPage = 20): Promise<SearchResult> {
    const searchParams = new URLSearchParams();
    if (status && status !== 'all') searchParams.set('status', status);
    if (page) searchParams.set('page', String(page));
    if (perPage) searchParams.set('per_page', String(perPage));

    const response = await apiClient.get<SearchResult>(
      `/user/prompts?${searchParams.toString()}`
    );
    return response.data;
  },

  async deleteUserPrompt(id: number): Promise<void> {
    const response = await apiClient.delete(`/user/prompts/${id}`);
    if (!response.success) {
      throw new Error(response.message || 'Failed to delete prompt');
    }
  },

  async updateUserPrompt(
    id: number,
    data: {
      title?: string;
      prompt_body?: string;
      negative_prompt?: string;
      category_id?: number;
      tags?: string;
      input_requirement?: string;
      best_models?: string;
      difficulty?: string;
      image_url?: string;
    }
  ): Promise<Prompt> {
    const response = await apiClient.put<Prompt>(`/user/prompts/${id}`, data);
    if (!response.success) {
      throw new Error(response.message || 'Failed to update prompt');
    }
    return response.data;
  },

  async getById(id: number): Promise<Prompt> {
    const response = await apiClient.get<Prompt>(`/prompts/${id}`);
    if (!response.success || !response.data) {
      const error: any = new Error(response.message || 'Prompt not found');
      error.status = response.status;
      throw error;
    }
    return response.data;
  },

  async search(query: string, page = 1): Promise<SearchResult> {
    const response = await apiClient.get<SearchResult>(
      `/prompts/search?q=${encodeURIComponent(query)}&page=${page}`
    );
    return response.data;
  },

  async getTrending(): Promise<Prompt[]> {
    const response = await apiClient.get<{ items: Prompt[] }>('/trending');
    return response.data.items || [];
  },

  async favourite(id: number): Promise<{ favourite_count: number; copy_count: number } | null> {
    try {
      const response = await apiClient.post<{ favourite_count: number; copy_count: number }>(
        `/prompts/${id}/favourite`
      );
      return response.data;
    } catch {
      return null;
    }
  },

  async unfavourite(id: number): Promise<{ favourite_count: number; copy_count: number } | null> {
    try {
      const response = await apiClient.delete<{ favourite_count: number; copy_count: number }>(
        `/prompts/${id}/favourite`
      );
      return response.data;
    } catch {
      return null;
    }
  },

  async copy(id: number): Promise<{ favourite_count: number; copy_count: number } | null> {
    try {
      const response = await apiClient.post<{ favourite_count: number; copy_count: number }>(
        `/prompts/${id}/copy`
      );
      return response.data;
    } catch {
      return null;
    }
  },
};

export const promptApi = promptsApi;

