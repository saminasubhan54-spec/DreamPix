import { Preferences } from '@capacitor/preferences';

const STORAGE_KEYS = {
  ONBOARDING_COMPLETED: 'prompteo_onboarding_completed',
  DEFAULT_AI: 'prompteo_default_ai',
  SELECTED_TOOL: 'prompteo_selected_tool',
  INTERESTS: 'prompteo_interests',
  FAVOURITES: 'prompteo_favourites',
  LANG: 'prompteo_lang',
  LANGUAGE: 'prompteo_language',
  RECENT_SEARCHES: 'prompteo_recent_searches',
  RECENTLY_VIEWED: 'prompteo_recently_viewed',
  USER_PROFILE: 'prompteo_user_profile',
} as const;

export const storage = {
  getSync(key: string): string | null {
    try {
      const val = localStorage.getItem(key);
      if (val !== null) return val;
      if (key.startsWith('prompteo_')) {
        return localStorage.getItem(key.replace('prompteo_', 'promptdeck_'));
      }
      return null;
    } catch {
      return null;
    }
  },

  setSync(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // silent
    }
  },

  async get(key: string): Promise<string | null> {
    try {
      const result = await Preferences.get({ key });
      if (result.value !== null) {
        this.setSync(key, result.value);
        return result.value;
      }
      const syncVal = this.getSync(key);
      if (syncVal !== null) return syncVal;
      if (key.startsWith('prompteo_')) {
        const legacyKey = key.replace('prompteo_', 'promptdeck_');
        const legacyPref = await Preferences.get({ key: legacyKey });
        if (legacyPref.value !== null) {
          return legacyPref.value;
        }
      }
      return null;
    } catch {
      return this.getSync(key);
    }
  },

  async set(key: string, value: string): Promise<void> {
    this.setSync(key, value);
    try {
      await Preferences.set({ key, value });
    } catch {
      // silent
    }
  },

  async remove(key: string): Promise<void> {
    try {
      localStorage.removeItem(key);
    } catch {
      // silent
    }
    try {
      await Preferences.remove({ key });
    } catch {
      // silent
    }
  },

  async getObject<T>(key: string): Promise<T | null> {
    const value = await this.get(key);
    if (!value) return null;
    try {
      return JSON.parse(value) as T;
    } catch {
      return null;
    }
  },

  async setObject<T>(key: string, value: T): Promise<void> {
    await this.set(key, JSON.stringify(value));
  },
};

export const appStorage = {
  getFavouritesSync(): number[] {
    try {
      const raw = storage.getSync(STORAGE_KEYS.FAVOURITES);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  async isOnboardingCompleted(): Promise<boolean> {
    const value = await storage.get(STORAGE_KEYS.ONBOARDING_COMPLETED);
    return value === 'true';
  },

  async setOnboardingCompleted(): Promise<void> {
    await storage.set(STORAGE_KEYS.ONBOARDING_COMPLETED, 'true');
  },

  async getSelectedTool(): Promise<string> {
    const direct = storage.getSync(STORAGE_KEYS.DEFAULT_AI) || storage.getSync(STORAGE_KEYS.SELECTED_TOOL);
    if (direct) return direct;
    return (await storage.get(STORAGE_KEYS.DEFAULT_AI)) || (await storage.get(STORAGE_KEYS.SELECTED_TOOL)) || 'chatgpt';
  },

  async setSelectedTool(tool: string): Promise<void> {
    storage.setSync(STORAGE_KEYS.DEFAULT_AI, tool);
    storage.setSync(STORAGE_KEYS.SELECTED_TOOL, tool);
    await storage.set(STORAGE_KEYS.DEFAULT_AI, tool);
    await storage.set(STORAGE_KEYS.SELECTED_TOOL, tool);
  },

  async getInterests(): Promise<string[]> {
    return (await storage.getObject<string[]>(STORAGE_KEYS.INTERESTS)) || [];
  },

  async setInterests(interests: string[]): Promise<void> {
    await storage.setObject(STORAGE_KEYS.INTERESTS, interests);
  },

  async getFavourites(): Promise<number[]> {
    return this.getFavouritesSync();
  },

  async setFavourites(favourites: number[]): Promise<void> {
    await storage.setObject(STORAGE_KEYS.FAVOURITES, favourites);
  },

  async addFavourite(id: number): Promise<void> {
    const favourites = this.getFavouritesSync();
    if (!favourites.includes(id)) {
      favourites.push(id);
      await this.setFavourites(favourites);
    }
  },

  async removeFavourite(id: number): Promise<void> {
    const favourites = this.getFavouritesSync();
    const filtered = favourites.filter((f) => f !== id);
    await this.setFavourites(filtered);
  },

  async getLanguage(): Promise<string> {
    const direct = storage.getSync(STORAGE_KEYS.LANG) || storage.getSync(STORAGE_KEYS.LANGUAGE);
    if (direct) return direct;
    return (await storage.get(STORAGE_KEYS.LANG)) || (await storage.get(STORAGE_KEYS.LANGUAGE)) || 'en';
  },

  async setLanguage(lang: string): Promise<void> {
    storage.setSync(STORAGE_KEYS.LANG, lang);
    storage.setSync(STORAGE_KEYS.LANGUAGE, lang);
    await storage.set(STORAGE_KEYS.LANG, lang);
    await storage.set(STORAGE_KEYS.LANGUAGE, lang);
  },

  async getRecentSearches(): Promise<string[]> {
    return (await storage.getObject<string[]>(STORAGE_KEYS.RECENT_SEARCHES)) || [];
  },

  async addRecentSearch(query: string): Promise<void> {
    const searches = await this.getRecentSearches();
    const filtered = searches.filter((s) => s !== query);
    filtered.unshift(query);
    await storage.setObject(STORAGE_KEYS.RECENT_SEARCHES, filtered.slice(0, 10));
  },

  async clearRecentSearches(): Promise<void> {
    await storage.setObject(STORAGE_KEYS.RECENT_SEARCHES, []);
  },

  async getRecentlyViewed(): Promise<number[]> {
    return (await storage.getObject<number[]>(STORAGE_KEYS.RECENTLY_VIEWED)) || [];
  },

  async addRecentlyViewed(id: number): Promise<void> {
    const viewed = await this.getRecentlyViewed();
    const filtered = viewed.filter((v) => v !== id);
    filtered.unshift(id);
    await storage.setObject(STORAGE_KEYS.RECENTLY_VIEWED, filtered.slice(0, 20));
  },

  async getUserProfile(): Promise<{ username: string; email: string; bio: string; avatar: string; promptsCount: number; publishedCount: number }> {
    const profile = await storage.getObject<{ username: string; email: string; bio: string; avatar: string; promptsCount: number; publishedCount: number }>(STORAGE_KEYS.USER_PROFILE);
    return profile || {
      username: 'DreamPix User',
      email: 'user@dreampix.com',
      bio: 'AI Prompt Enthusiast',
      avatar: 'D',
      promptsCount: 0,
      publishedCount: 0,
    };
  },

  async setUserProfile(profileData: Partial<{ username: string; email: string; bio: string; avatar: string; promptsCount: number; publishedCount: number }>): Promise<void> {
    const current = await this.getUserProfile();
    await storage.setObject(STORAGE_KEYS.USER_PROFILE, { ...current, ...profileData });
  },

  async setObject(key: string, value: unknown): Promise<void> {
    await storage.setObject(key, value);
  },

  async clearAll(): Promise<void> {
    const keys = Object.values(STORAGE_KEYS);

    for (const key of keys) {
      await storage.remove(key);
      try {
        localStorage.removeItem(key);
      } catch {
        // ignore storage fallback errors
      }
    }
  },
};
