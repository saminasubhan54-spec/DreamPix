import { apiClient } from './client';
import { shouldUseStaticData, staticStore } from './staticStore';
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
    if (shouldUseStaticData()) {
      return staticStore.getPrompts(params);
    }
    const searchParams = new URLSearchParams();
    if (params.page) searchParams.set('page', String(params.page));
    if (params.perPage) searchParams.set('per_page', String(params.perPage));
    if (params.category_id) searchParams.set('category_id', String(params.category_id));
    if (params.category) searchParams.set('category', params.category);
    if (params.search) searchParams.set('search', params.search);
    if (params.sort) searchParams.set('sort', params.sort);

    try {
      const response = await apiClient.get<SearchResult>(
        `/prompts?${searchParams.toString()}`
      );
      if (response.success && response.data) {
        return response.data;
      }
    } catch {
      // Fallback to static data
    }
    return staticStore.getPrompts(params);
  },

  async getUserPrompts(status?: string, page = 1, perPage = 20): Promise<SearchResult> {
    if (shouldUseStaticData()) {
      return staticStore.getUserPromptsLocal(status, page, perPage);
    }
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
    if (shouldUseStaticData()) {
      staticStore.deleteUserPromptLocal(id);
      return;
    }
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
    if (shouldUseStaticData()) {
      return staticStore.updateUserPromptLocal(id, data);
    }
    const response = await apiClient.put<Prompt>(`/user/prompts/${id}`, data);
    if (!response.success) {
      throw new Error(response.message || 'Failed to update prompt');
    }
    return response.data;
  },

  async getById(id: number): Promise<Prompt> {
    if (shouldUseStaticData()) {
      return staticStore.getPromptById(id);
    }
    try {
      const response = await apiClient.get<Prompt>(`/prompts/${id}`);
      if (response.success && response.data) {
        return response.data;
      }
      if (response.status && response.status < 500) {
        const error: any = new Error(response.message || 'Prompt not found');
        error.status = response.status;
        throw error;
      }
    } catch (err: any) {
      if (err?.status && err.status < 500) throw err;
    }
    return staticStore.getPromptById(id);
  },

  async search(query: string, page = 1): Promise<SearchResult> {
    if (shouldUseStaticData()) {
      return staticStore.getPrompts({ search: query, page });
    }
    try {
      const response = await apiClient.get<SearchResult>(
        `/prompts/search?q=${encodeURIComponent(query)}&page=${page}`
      );
      if (response.success && response.data) {
        return response.data;
      }
    } catch {
      // Fallback to static data
    }
    return staticStore.getPrompts({ search: query, page });
  },

  async getTrending(): Promise<Prompt[]> {
    if (shouldUseStaticData()) {
      return staticStore.getTrending();
    }
    try {
      const response = await apiClient.get<{ items: Prompt[] }>('/trending');
      if (response.success && response.data?.items) {
        return response.data.items;
      }
    } catch {
      // Fallback to static data
    }
    return staticStore.getTrending();
  },

  async favourite(id: number): Promise<{ favourite_count: number; copy_count: number } | null> {
    if (shouldUseStaticData()) return null;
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
    if (shouldUseStaticData()) return null;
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
    if (shouldUseStaticData()) return null;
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

