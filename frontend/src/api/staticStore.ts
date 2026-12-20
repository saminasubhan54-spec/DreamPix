import { Capacitor } from '@capacitor/core';
import { Category, CategoryResult, Prompt, SearchResult } from '../types';

const GITHUB_RAW_BASE =
  'https://raw.githubusercontent.com/saminasubhan54-spec/DreamPix/main/frontend/public/data';

const LIVE_FETCH_TIMEOUT_MS = 4000;

let cachedCategories: Category[] | null = null;
let cachedPrompts: Prompt[] | null = null;

/**
 * Returns true when the app should use local/GitHub JSON mode instead of a PHP backend API.
 */
export function shouldUseStaticData(): boolean {
  const staticEnv = (import.meta as any).env?.VITE_STATIC_MODE;
  if (staticEnv === 'true') return true;
  if (staticEnv === 'false') return false;

  const apiUrl = ((import.meta as any).env?.VITE_API_URL || '').trim();
  const hasExternalApi = apiUrl !== '' && !apiUrl.startsWith('/');
  if (hasExternalApi) return false;

  if (Capacitor.isNativePlatform()) {
    return true;
  }

  if (
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1'
  ) {
    return true;
  }

  return false;
}

async function fetchJsonWithFallback<T>(filename: string): Promise<T> {
  const cacheBucket = Math.floor(Date.now() / (5 * 60 * 1000));
  const remoteBase =
    ((import.meta as any).env?.VITE_STATIC_DATA_URL || '').trim().replace(/\/+$/, '') ||
    GITHUB_RAW_BASE;

  if (remoteBase) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), LIVE_FETCH_TIMEOUT_MS);
    try {
      const res = await fetch(`${remoteBase}/${filename}?v=${cacheBucket}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      if (res.ok) {
        const data = await res.json();
        clearTimeout(timer);
        return data as T;
      }
    } catch {
      // Fall back to bundled static data
    } finally {
      clearTimeout(timer);
    }
  }

  const localRes = await fetch(`/data/${filename}`);
  if (!localRes.ok) {
    throw new Error(`Failed to load static ${filename}`);
  }
  return (await localRes.json()) as T;
}

async function loadCategories(): Promise<Category[]> {
  if (cachedCategories) return cachedCategories;
  const data = await fetchJsonWithFallback<Category[]>('categories.json');
  cachedCategories = Array.isArray(data) ? data : [];
  return cachedCategories;
}

async function loadRemotePrompts(): Promise<Prompt[]> {
  if (cachedPrompts) return cachedPrompts;
  const data = await fetchJsonWithFallback<Prompt[]>('prompts.json');
  cachedPrompts = Array.isArray(data) ? data : [];
  return cachedPrompts;
}

async function loadAllPrompts(): Promise<Prompt[]> {
  return loadRemotePrompts();
}

function stripEmoji(value: string): string {
  return value.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();
}

export const staticStore = {
  // ── Catalog & Feed ──────────────────────────────────────────────────────────
  async getCategories(page = 1, perPage = 20): Promise<CategoryResult> {
    const all = await loadCategories();
    const prompts = await loadAllPrompts();

    const counts = new Map<number, number>();
    for (const p of prompts) {
      if (p.category_id) {
        counts.set(p.category_id, (counts.get(p.category_id) || 0) + 1);
      }
    }
    const enriched = all.map((c) => ({
      ...c,
      prompt_count: c.prompt_count ?? counts.get(c.id) ?? 0,
    }));

    const safePage = Math.max(1, page);
    const safePerPage = Math.max(1, perPage);
    const total = enriched.length;
    const totalPages = Math.max(1, Math.ceil(total / safePerPage));
    const offset = (safePage - 1) * safePerPage;

    return {
      items: enriched.slice(offset, offset + safePerPage),
      pagination: {
        total,
        page: safePage,
        per_page: safePerPage,
        total_pages: totalPages,
      },
    };
  },

  async getCategoryById(id: number): Promise<Category> {
    const all = await loadCategories();
    const found = all.find((c) => c.id === id);
    if (!found) {
      const err: any = new Error('Category not found');
      err.status = 404;
      throw err;
    }
    return found;
  },

  async getPrompts(params: {
    page?: number;
    perPage?: number;
    category_id?: number;
    category?: string;
    search?: string;
    sort?: string;
  } = {}): Promise<SearchResult> {
    const allPrompts = await loadAllPrompts();
    const allCategories = await loadCategories();

    let filtered = [...allPrompts];
    let sort = params.sort || 'new';

    let categoryId = params.category_id;
    if (!categoryId && params.category) {
      const rawCat = params.category.trim();
      const lower = rawCat.toLowerCase();
      if (lower === 'trending' || rawCat.includes('🔥') || lower.includes('trending')) {
        sort = 'trending';
      } else if (lower !== 'all') {
        if (/^\d+$/.test(rawCat)) {
          categoryId = Number(rawCat);
        } else {
          const clean = stripEmoji(rawCat).toLowerCase();
          const match = allCategories.find(
            (c) =>
              c.slug.toLowerCase() === lower ||
              c.name.toLowerCase() === clean ||
              c.name.toLowerCase().includes(clean)
          );
          if (match) {
            categoryId = match.id;
          }
        }
      }
    }

    if (categoryId) {
      filtered = filtered.filter((p) => Number(p.category_id) === Number(categoryId));
    }

    if (params.search && params.search.trim() !== '') {
      const q = params.search.trim().toLowerCase();
      filtered = filtered.filter((p) => {
        return (
          (p.title || '').toLowerCase().includes(q) ||
          (p.prompt_body || '').toLowerCase().includes(q) ||
          (p.tags || '').toLowerCase().includes(q) ||
          (p.best_models || '').toLowerCase().includes(q) ||
          (p.category_name || '').toLowerCase().includes(q)
        );
      });
    }

    if (sort === 'trending') {
      filtered.sort(
        (a, b) =>
          (b.favourite_count || 0) - (a.favourite_count || 0) ||
          (b.copy_count || 0) - (a.copy_count || 0) ||
          b.id - a.id
      );
    } else if (sort === 'popular') {
      filtered.sort(
        (a, b) =>
          (b.copy_count || 0) - (a.copy_count || 0) ||
          (b.favourite_count || 0) - (a.favourite_count || 0) ||
          b.id - a.id
      );
    } else if (sort === 'oldest') {
      filtered.sort((a, b) => a.id - b.id);
    } else {
      filtered.sort((a, b) => b.id - a.id);
    }

    const page = Math.max(1, params.page || 1);
    const perPage = Math.max(1, params.perPage || 20);
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    const offset = (page - 1) * perPage;

    return {
      items: filtered.slice(offset, offset + perPage),
      pagination: {
        total,
        page,
        per_page: perPage,
        total_pages: totalPages,
      },
    };
  },

  async getPromptById(id: number): Promise<Prompt> {
    const all = await loadAllPrompts();
    const found = all.find((p) => Number(p.id) === Number(id));
    if (!found) {
      const err: any = new Error('Prompt not found');
      err.status = 404;
      throw err;
    }
    return found;
  },

  async getTrending(): Promise<Prompt[]> {
    const res = await this.getPrompts({ sort: 'trending', page: 1, perPage: 20 });
    return res.items;
  },
};
