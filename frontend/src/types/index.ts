export type LocalizedString = Record<string, string>;

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  status: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
  prompt_count?: number;
  name_i18n?: LocalizedString;
  description_i18n?: LocalizedString;
}

export interface Prompt {
  id: number;
  user_id?: number | null;
  title: string;
  prompt_body: string;
  negative_prompt: string | null;
  category_id: number | null;
  category_name: string | null;
  tags: string | null;
  input_requirement: string;
  input_notes: string | null;
  best_models: string | null;
  difficulty: string;
  status: string;
  is_video?: boolean | number;
  rejection_reason?: string | null;
  approved_at?: string | null;
  image_url?: string;
  created_at: string;
  updated_at: string;
  is_favourited?: boolean;
  is_owner?: boolean;
  copy_count?: number;
  favourite_count?: number;
  title_i18n?: LocalizedString;
  prompt_body_i18n?: LocalizedString;
  negative_prompt_i18n?: LocalizedString;
  input_notes_i18n?: LocalizedString;
}

export interface SearchResult {
  items: Prompt[];
  pagination: {
    total: number;
    page: number;
    per_page: number;
    total_pages: number;
  };
}

export interface CategoryResult {
  items: Category[];
  pagination: {
    total: number;
    page: number;
    per_page: number;
    total_pages: number;
  };
}

export interface TrendDrop {
  id: number;
  title: string;
  theme: string;
  description: string | null;
  drop_date: string;
  status: string;
  prompts?: Prompt[];
}

export interface PromptResult {
  id: number;
  prompt_id: number;
  user_id?: number | null;
  image_url: string;
  caption: string | null;
  creator_handle: string;
  upvotes: number;
  status: string;
  created_at: string;
  has_upvoted?: boolean;
  caption_i18n?: LocalizedString;
}

export interface UserPreferences {
  selectedTool: string;
  interests: string[];
  onboardingCompleted: boolean;
  language: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string | null;
  errors?: Record<string, string>;
  status?: number;
}
