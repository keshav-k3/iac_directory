// User and Profile types
export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  github_username?: string;
  role: 'user' | 'admin';
  created_at: string;
  updated_at: string;
}

export interface CreateUserData {
  email: string;
  name: string;
  avatar_url?: string;
  github_username?: string;
}

// Snippet types
export interface Snippet {
  id: string;
  title: string;
  description: string;
  code: string;
  language: string;
  iac_tool: string;
  cloud_provider?: string | null;
  author_id: string;
  author?: User;
  source_url?: string | null;
  youtube_url?: string | null;
  mermaid_diagram?: string | null;
  difficulty_level: string;
  view_count: number;
  bookmark_count: number;
  tags?: Tag[];
  is_bookmarked?: boolean;
  created_at: string;
  updated_at: string;
  github_url?: string;
  documentation_url?: string;
  usage_instructions?: string;
  prerequisites?: string;
  profiles?: {
    name: string;
    avatar_url?: string | null;
    github_username?: string | null;
  };
  snippet_tags?: {
    tags: Tag;
  }[];
}

export interface CreateSnippetData {
  title: string;
  description: string;
  code: string;
  language: string;
  iac_tool: string;
  cloud_provider?: string;
  source_url?: string;
  youtube_url?: string;
  mermaid_diagram?: string;
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';
  tag_ids?: string[];
}

export interface UpdateSnippetData extends Partial<CreateSnippetData> {
  id: string;
}

// Tag types
export interface Tag {
  id: string;
  name: string;
  slug: string;
  usage_count: number;
  created_at: string;
}

export interface CreateTagData {
  name: string;
  slug: string;
}

// Bookmark types
export interface Bookmark {
  id: string;
  user_id: string;
  snippet_id: string;
  snippet?: Snippet;
  created_at: string;
}

// Search and Filter types
export interface SearchFilters {
  query?: string;
  search?: string;
  iac_tool?: string;
  cloud_provider?: string;
  difficulty_level?: 'beginner' | 'intermediate' | 'advanced';
  difficulty?: string;
  tags?: string[];
  tag?: string;
  author_id?: string;
  sort_by?: 'created_at' | 'view_count' | 'bookmark_count' | 'title';
  sort_order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface SearchResult {
  snippets: Snippet[];
  total_count: number;
  page: number;
  limit: number;
  has_more: boolean;
}

// API Response types
export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total_count: number;
  page: number;
  limit: number;
  has_more: boolean;
}

// Authentication types
export interface AuthUser {
  id: string;
  email: string;
  name: string;
  avatar_url?: string | null;
  github_username?: string | null;
  role: 'user' | 'admin';
}

export interface AuthSession {
  user: AuthUser;
  access_token: string;
  expires_at: number;
}

// Form types
export interface SnippetFormData {
  title: string;
  description: string;
  code: string;
  iac_tool: string;
  cloud_provider: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  documentation_url: string;
  github_url: string;
  usage_instructions: string;
  prerequisites: string;
  youtube_url: string;
  mermaid_diagram: string;
}

export interface FormErrors {
  title?: string;
  description?: string;
  code?: string;
  iac_tool?: string;
  cloud_provider?: string;
  difficulty?: string;
  github_url?: string;
  documentation_url?: string;
  usage_instructions?: string;
  prerequisites?: string;
  youtube_url?: string;
  mermaid_diagram?: string;
}

export interface ProfileFormData {
  name: string;
  github_username: string;
}

// UI State types
export interface LoadingState {
  isLoading: boolean;
  error?: string;
}

export interface ModalState {
  isOpen: boolean;
  type?: 'confirm' | 'info' | 'error';
  title?: string;
  message?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
}

// Constants
export const IAC_TOOLS = [
  'terraform',
  'pulumi',
  'cloudformation',
  'ansible',
  'helm',
  'kustomize',
  'cdk',
  'bicep'
] as const;

export const CLOUD_PROVIDERS = [
  'aws',
  'azure',
  'gcp',
  'digitalocean',
  'linode',
  'vultr',
  'kubernetes',
  'docker'
] as const;

export const PROGRAMMING_LANGUAGES = [
  'hcl',
  'yaml',
  'json',
  'typescript',
  'javascript',
  'python',
  'go',
  'bash',
  'powershell',
  'dockerfile'
] as const;

export const DIFFICULTY_LEVELS = [
  'beginner',
  'intermediate',
  'advanced'
] as const;

export type IacTool = typeof IAC_TOOLS[number];
export type CloudProvider = typeof CLOUD_PROVIDERS[number];
export type ProgrammingLanguage = typeof PROGRAMMING_LANGUAGES[number];
export type DifficultyLevel = typeof DIFFICULTY_LEVELS[number];