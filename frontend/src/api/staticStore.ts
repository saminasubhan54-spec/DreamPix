import { Capacitor } from '@capacitor/core';
import { AuthResponse, User } from './auth';
import { Category, CategoryResult, Prompt, SearchResult } from '../types';

const GITHUB_RAW_BASE =
  'https://raw.githubusercontent.com/saminasubhan54-spec/DreamPix/main/frontend/public/data';

const LIVE_FETCH_TIMEOUT_MS = 4000;

const LOCAL_USERS_KEY = 'dreampix_local_users';
const LOCAL_SESSION_KEY = 'dreampix_local_session_user_id';
const LOCAL_PROMPTS_KEY = 'dreampix_local_prompts';

interface StoredLocalUser extends User {
  password: string;
}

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

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

function sanitizeUser(u: StoredLocalUser): User {
  const { password: _pw, ...safe } = u;
  return safe;
}

function getLocalSessionUserId(): number | null {
  try {
    const raw = localStorage.getItem(LOCAL_SESSION_KEY);
    if (!raw) return null;
    const id = parseInt(raw, 10);
    return Number.isFinite(id) ? id : null;
  } catch {
    return null;
  }
}

function getLocalPromptsList(): Prompt[] {
  const list = readJsonStorage<Prompt[]>(LOCAL_PROMPTS_KEY, []);
  return Array.isArray(list) ? list : [];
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
  const [remote, local] = await Promise.all([
    loadRemotePrompts(),
    Promise.resolve(getLocalPromptsList()),
  ]);
  const sessionUserId = getLocalSessionUserId();
  const localPublished = local
    .filter((p) => p.status === 'published' || p.status === 'approved')
    .map((p) => ({
      ...p,
      is_owner: sessionUserId !== null && Number(p.user_id) === Number(sessionUserId),
    }));
  return [...localPublished, ...remote];
}

function stripEmoji(value: string): string {
  return value.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();
}

export const staticStore = {
  // ── Local Auth ──────────────────────────────────────────────────────────────
  registerLocal(data: {
    name: string;
    email: string;
    password: string;
    bio?: string;
  }): { success: boolean; data?: AuthResponse; message?: string } {
    const name = (data.name || '').trim();
    const email = (data.email || '').trim().toLowerCase();
    const password = (data.password || '').trim();
    if (!name || !email || !password) {
      return { success: false, message: 'Please fill in name, email and password' };
    }
    if (password.length < 6) {
      return { success: false, message: 'Password must be at least 6 characters' };
    }

    const users = readJsonStorage<StoredLocalUser[]>(LOCAL_USERS_KEY, []);
    if (users.some((u) => u.email.toLowerCase() === email)) {
      return { success: false, message: 'An account with this email already exists' };
    }

    const nextId = users.reduce((max, u) => Math.max(max, u.id), 0) + 1;
    const handle = '@' + name.toLowerCase().replace(/[^a-z0-9]/g, '');
    const newUser: StoredLocalUser = {
      id: nextId,
      name,
      username: handle || `@user${nextId}`,
      email,
      password,
      bio: (data.bio || '').trim() || 'AI Prompt Enthusiast',
      status: 'active',
      created_at: new Date().toISOString(),
    };

    users.push(newUser);
    writeJsonStorage(LOCAL_USERS_KEY, users);
    try {
      localStorage.setItem(LOCAL_SESSION_KEY, String(newUser.id));
    } catch {}

    const token = `dreampix-local-${newUser.id}`;
    return {
      success: true,
      data: { user: sanitizeUser(newUser), token },
    };
  },

  loginLocal(data: {
    email: string;
    password: string;
  }): { success: boolean; data?: AuthResponse; message?: string } {
    const email = (data.email || '').trim().toLowerCase();
    const password = (data.password || '').trim();
    const users = readJsonStorage<StoredLocalUser[]>(LOCAL_USERS_KEY, []);
    const found = users.find((u) => u.email.toLowerCase() === email && u.password === password);
    if (!found) {
      return { success: false, message: 'Invalid email or password' };
    }
    try {
      localStorage.setItem(LOCAL_SESSION_KEY, String(found.id));
    } catch {}
    return {
      success: true,
      data: { user: sanitizeUser(found), token: `dreampix-local-${found.id}` },
    };
  },

  getProfileLocal(): { success: boolean; data?: User; message?: string } {
    const id = getLocalSessionUserId();
    if (!id) return { success: false, message: 'Not logged in' };
    const users = readJsonStorage<StoredLocalUser[]>(LOCAL_USERS_KEY, []);
    const found = users.find((u) => u.id === id);
    if (!found) return { success: false, message: 'User not found' };
    return { success: true, data: sanitizeUser(found) };
  },

  updateProfileLocal(data: {
    name?: string;
    email?: string;
    bio?: string;
    avatar?: string;
  }): { success: boolean; data?: User; message?: string } {
    const id = getLocalSessionUserId();
    if (!id) return { success: false, message: 'Not logged in' };
    const users = readJsonStorage<StoredLocalUser[]>(LOCAL_USERS_KEY, []);
    const idx = users.findIndex((u) => u.id === id);
    if (idx === -1) return { success: false, message: 'User not found' };

    const updated: StoredLocalUser = {
      ...users[idx],
      ...(data.name !== undefined ? { name: data.name.trim() } : {}),
      ...(data.email !== undefined ? { email: data.email.trim().toLowerCase() } : {}),
      ...(data.bio !== undefined ? { bio: data.bio.trim() } : {}),
      ...(data.avatar !== undefined ? { avatar: data.avatar } : {}),
    };
    users[idx] = updated;
    writeJsonStorage(LOCAL_USERS_KEY, users);
    return { success: true, data: sanitizeUser(updated) };
  },

  logoutLocal(): void {
    try {
      localStorage.removeItem(LOCAL_SESSION_KEY);
    } catch {}
  },

  // ── Local User Prompts ──────────────────────────────────────────────────────
  async submitPromptLocal(data: {
    title: string;
    prompt_body: string;
    negative_prompt?: string;
    category_id: number;
    tags?: string;
    input_requirement?: string;
    best_models?: string;
    difficulty?: string;
    image_url?: string;
  }): Promise<{ id: number }> {
    const userId = getLocalSessionUserId();
    if (!userId) {
      throw new Error('Please log in to submit a prompt');
    }
    const categories = await loadCategories();
    const cat = categories.find((c) => Number(c.id) === Number(data.category_id));
    const localPrompts = getLocalPromptsList();
    const nextId = Math.max(10000, ...localPrompts.map((p) => Number(p.id) || 0)) + 1;
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

    const newPrompt: Prompt = {
      id: nextId,
      user_id: userId,
      title: data.title.trim(),
      prompt_body: data.prompt_body.trim(),
      negative_prompt: data.negative_prompt?.trim() || '',
      category_id: Number(data.category_id),
      category_name: cat?.name || 'General',
      tags: data.tags?.trim() || '',
      input_requirement: data.input_requirement || 'none',
      input_notes: null,
      best_models: data.best_models?.trim() || 'Midjourney v6, Flux.1',
      difficulty: data.difficulty || 'beginner',
      status: 'published',
      image_url: data.image_url?.trim() || '',
      created_at: now,
      updated_at: now,
      is_owner: true,
      copy_count: 0,
      favourite_count: 0,
    };

    localPrompts.unshift(newPrompt);
    writeJsonStorage(LOCAL_PROMPTS_KEY, localPrompts);
    return { id: nextId };
  },

  getUserPromptsLocal(status?: string, page = 1, perPage = 20): SearchResult {
    const userId = getLocalSessionUserId();
    if (!userId) {
      return { items: [], pagination: { total: 0, page: 1, per_page: perPage, total_pages: 1 } };
    }
    let items = getLocalPromptsList()
      .filter((p) => Number(p.user_id) === Number(userId))
      .map((p) => ({ ...p, is_owner: true }));

    if (status && status !== 'all') {
      if (status === 'approved' || status === 'published') {
        items = items.filter((p) => p.status === 'approved' || p.status === 'published');
      } else {
        items = items.filter((p) => p.status === status);
      }
    }

    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / Math.max(1, perPage)));
    const offset = (Math.max(1, page) - 1) * Math.max(1, perPage);
    return {
      items: items.slice(offset, offset + perPage),
      pagination: { total, page, per_page: perPage, total_pages: totalPages },
    };
  },

  async updateUserPromptLocal(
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
    const userId = getLocalSessionUserId();
    const localPrompts = getLocalPromptsList();
    const idx = localPrompts.findIndex(
      (p) => Number(p.id) === Number(id) && (!userId || Number(p.user_id) === Number(userId))
    );
    if (idx === -1) {
      throw new Error('Prompt not found');
    }
    const categories = await loadCategories();
    const nextCatId = data.category_id ?? localPrompts[idx].category_id;
    const cat = categories.find((c) => Number(c.id) === Number(nextCatId));

    const updated: Prompt = {
      ...localPrompts[idx],
      ...(data.title !== undefined ? { title: data.title } : {}),
      ...(data.prompt_body !== undefined ? { prompt_body: data.prompt_body } : {}),
      ...(data.negative_prompt !== undefined ? { negative_prompt: data.negative_prompt } : {}),
      ...(data.category_id !== undefined ? { category_id: data.category_id, category_name: cat?.name || localPrompts[idx].category_name } : {}),
      ...(data.tags !== undefined ? { tags: data.tags } : {}),
      ...(data.input_requirement !== undefined ? { input_requirement: data.input_requirement } : {}),
      ...(data.best_models !== undefined ? { best_models: data.best_models } : {}),
      ...(data.difficulty !== undefined ? { difficulty: data.difficulty } : {}),
      ...(data.image_url !== undefined ? { image_url: data.image_url } : {}),
      updated_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
      is_owner: true,
    };
    localPrompts[idx] = updated;
    writeJsonStorage(LOCAL_PROMPTS_KEY, localPrompts);
    return updated;
  },

  deleteUserPromptLocal(id: number): void {
    const userId = getLocalSessionUserId();
    const localPrompts = getLocalPromptsList();
    const filtered = localPrompts.filter(
      (p) => !(Number(p.id) === Number(id) && (!userId || Number(p.user_id) === Number(userId)))
    );
    writeJsonStorage(LOCAL_PROMPTS_KEY, filtered);
  },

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
