/**
 * WordPress REST API Client
 *
 * This file handles all HTTP communication with the WordPress REST API.
 *
 * MULTI-TENANT: This client receives credentials per-request via TenantCredentials,
 * allowing a single server to serve multiple WordPress sites.
 */

import type { TenantCredentials } from './types/env.js';
import type {
  BlockCreateInput,
  BlockUpdateInput,
  CategoryCreateInput,
  CategoryUpdateInput,
  CommentCreateInput,
  CommentUpdateInput,
  MediaUpdateInput,
  MediaUploadInput,
  PageCreateInput,
  PageUpdateInput,
  PaginatedResponse,
  PaginationParams,
  PostCreateInput,
  PostUpdateInput,
  SettingsUpdateInput,
  TagCreateInput,
  TagUpdateInput,
  UserCreateInput,
  UserUpdateInput,
  WPApplicationPassword,
  WPBlock,
  WPBlockType,
  WPCategory,
  WPComment,
  WPMedia,
  WPMenu,
  WPMenuItem,
  WPPage,
  WPPlugin,
  WPPost,
  WPPostStatus,
  WPPostType,
  WPRevision,
  WPSearchResult,
  WPSettings,
  WPSidebar,
  WPTag,
  WPTaxonomy,
  WPTheme,
  WPUser,
  WPWidget,
  WPWidgetType,
} from './types/wordpress.js';
import {
  AuthenticationError,
  ForbiddenError,
  NotFoundError,
  RateLimitError,
  ValidationError,
  WordPressApiError,
} from './utils/errors.js';

// =============================================================================
// WordPress Client Interface
// =============================================================================

export interface WordPressClient {
  // Connection
  testConnection(): Promise<{ connected: boolean; message: string; user?: WPUser }>;

  // Posts
  listPosts(params?: PostListParams): Promise<PaginatedResponse<WPPost>>;
  getPost(id: number): Promise<WPPost>;
  createPost(input: PostCreateInput): Promise<WPPost>;
  updatePost(id: number, input: PostUpdateInput): Promise<WPPost>;
  deletePost(id: number, force?: boolean): Promise<{ deleted: boolean; previous: WPPost }>;
  listPostRevisions(postId: number, params?: PaginationParams): Promise<PaginatedResponse<WPRevision>>;
  getPostRevision(postId: number, revisionId: number): Promise<WPRevision>;
  deletePostRevision(postId: number, revisionId: number): Promise<{ deleted: boolean }>;
  listPostAutosaves(postId: number): Promise<WPRevision[]>;
  getPostAutosave(postId: number, autosaveId: number): Promise<WPRevision>;
  createPostAutosave(postId: number, input: PostCreateInput): Promise<WPRevision>;

  // Pages
  listPages(params?: PageListParams): Promise<PaginatedResponse<WPPage>>;
  getPage(id: number): Promise<WPPage>;
  createPage(input: PageCreateInput): Promise<WPPage>;
  updatePage(id: number, input: PageUpdateInput): Promise<WPPage>;
  deletePage(id: number, force?: boolean): Promise<{ deleted: boolean; previous: WPPage }>;
  listPageRevisions(pageId: number, params?: PaginationParams): Promise<PaginatedResponse<WPRevision>>;
  getPageRevision(pageId: number, revisionId: number): Promise<WPRevision>;
  deletePageRevision(pageId: number, revisionId: number): Promise<{ deleted: boolean }>;
  listPageAutosaves(pageId: number): Promise<WPRevision[]>;
  getPageAutosave(pageId: number, autosaveId: number): Promise<WPRevision>;
  createPageAutosave(pageId: number, input: PageCreateInput): Promise<WPRevision>;

  // Media
  listMedia(params?: MediaListParams): Promise<PaginatedResponse<WPMedia>>;
  getMedia(id: number): Promise<WPMedia>;
  uploadMedia(fileUrl: string, filename: string, input?: MediaUploadInput): Promise<WPMedia>;
  updateMedia(id: number, input: MediaUpdateInput): Promise<WPMedia>;
  deleteMedia(id: number, force?: boolean): Promise<{ deleted: boolean; previous: WPMedia }>;

  // Comments
  listComments(params?: CommentListParams): Promise<PaginatedResponse<WPComment>>;
  getComment(id: number): Promise<WPComment>;
  createComment(input: CommentCreateInput): Promise<WPComment>;
  updateComment(id: number, input: CommentUpdateInput): Promise<WPComment>;
  deleteComment(id: number, force?: boolean): Promise<{ deleted: boolean; previous: WPComment }>;

  // Categories
  listCategories(params?: TaxonomyListParams): Promise<PaginatedResponse<WPCategory>>;
  getCategory(id: number): Promise<WPCategory>;
  createCategory(input: CategoryCreateInput): Promise<WPCategory>;
  updateCategory(id: number, input: CategoryUpdateInput): Promise<WPCategory>;
  deleteCategory(id: number): Promise<{ deleted: boolean }>;

  // Tags
  listTags(params?: TaxonomyListParams): Promise<PaginatedResponse<WPTag>>;
  getTag(id: number): Promise<WPTag>;
  createTag(input: TagCreateInput): Promise<WPTag>;
  updateTag(id: number, input: TagUpdateInput): Promise<WPTag>;
  deleteTag(id: number): Promise<{ deleted: boolean }>;

  // Users
  listUsers(params?: UserListParams): Promise<PaginatedResponse<WPUser>>;
  getUser(id: number): Promise<WPUser>;
  getCurrentUser(): Promise<WPUser>;
  createUser(input: UserCreateInput): Promise<WPUser>;
  updateUser(id: number, input: UserUpdateInput): Promise<WPUser>;
  deleteUser(id: number, reassign: number): Promise<{ deleted: boolean }>;

  // Taxonomies
  listTaxonomies(): Promise<Record<string, WPTaxonomy>>;
  getTaxonomy(slug: string): Promise<WPTaxonomy>;

  // Post Types
  listPostTypes(): Promise<Record<string, WPPostType>>;
  getPostType(slug: string): Promise<WPPostType>;

  // Post Statuses
  listPostStatuses(): Promise<Record<string, WPPostStatus>>;
  getPostStatus(slug: string): Promise<WPPostStatus>;

  // Settings
  getSettings(): Promise<WPSettings>;
  updateSettings(input: SettingsUpdateInput): Promise<WPSettings>;

  // Search
  search(params: SearchParams): Promise<WPSearchResult[]>;

  // Plugins
  listPlugins(params?: PluginListParams): Promise<WPPlugin[]>;
  getPlugin(plugin: string): Promise<WPPlugin>;
  activatePlugin(plugin: string): Promise<WPPlugin>;
  deactivatePlugin(plugin: string): Promise<WPPlugin>;
  deletePlugin(plugin: string): Promise<{ deleted: boolean }>;

  // Themes
  listThemes(status?: 'active' | 'inactive'): Promise<WPTheme[]>;
  getTheme(stylesheet: string): Promise<WPTheme>;

  // Blocks (Reusable Blocks)
  listBlocks(params?: PaginationParams): Promise<PaginatedResponse<WPBlock>>;
  getBlock(id: number): Promise<WPBlock>;
  createBlock(input: BlockCreateInput): Promise<WPBlock>;
  updateBlock(id: number, input: BlockUpdateInput): Promise<WPBlock>;
  deleteBlock(id: number, force?: boolean): Promise<{ deleted: boolean }>;

  // Block Types
  listBlockTypes(namespace?: string): Promise<WPBlockType[]>;
  getBlockType(namespace: string, name: string): Promise<WPBlockType>;

  // Menus
  listMenus(): Promise<WPMenu[]>;
  getMenu(id: number): Promise<WPMenu>;
  listMenuItems(menuId: number): Promise<WPMenuItem[]>;
  getMenuItem(id: number): Promise<WPMenuItem>;

  // Widgets
  listWidgets(sidebar?: string): Promise<WPWidget[]>;
  getWidget(id: string): Promise<WPWidget>;
  listWidgetTypes(): Promise<WPWidgetType[]>;
  listSidebars(): Promise<WPSidebar[]>;
  getSidebar(id: string): Promise<WPSidebar>;

  // Application Passwords
  listApplicationPasswords(userId: number): Promise<WPApplicationPassword[]>;
  createApplicationPassword(userId: number, name: string, appId?: string): Promise<{ password: string; item: WPApplicationPassword }>;
  deleteApplicationPassword(userId: number, uuid: string): Promise<{ deleted: boolean }>;
  deleteAllApplicationPasswords(userId: number): Promise<{ deleted: number }>;
}

// =============================================================================
// List Parameter Types
// =============================================================================

export interface PostListParams extends PaginationParams {
  status?: string;
  author?: number | number[];
  authorExclude?: number[];
  before?: string;
  after?: string;
  modifiedBefore?: string;
  modifiedAfter?: string;
  categories?: number[];
  categoriesExclude?: number[];
  tags?: number[];
  tagsExclude?: number[];
  sticky?: boolean;
  slug?: string;
  include?: number[];
  exclude?: number[];
}

export interface PageListParams extends PaginationParams {
  status?: string;
  author?: number | number[];
  authorExclude?: number[];
  before?: string;
  after?: string;
  modifiedBefore?: string;
  modifiedAfter?: string;
  parent?: number | number[];
  parentExclude?: number[];
  menuOrder?: number;
  slug?: string;
  include?: number[];
  exclude?: number[];
}

export interface MediaListParams extends PaginationParams {
  status?: string;
  author?: number | number[];
  mediaType?: 'image' | 'video' | 'text' | 'application' | 'audio';
  mimeType?: string;
  parent?: number | number[];
  include?: number[];
  exclude?: number[];
}

export interface CommentListParams extends PaginationParams {
  post?: number | number[];
  parent?: number | number[];
  author?: number | number[];
  authorExclude?: number[];
  status?: string;
  type?: string;
  before?: string;
  after?: string;
  include?: number[];
  exclude?: number[];
}

export interface TaxonomyListParams extends PaginationParams {
  parent?: number;
  post?: number;
  slug?: string;
  hideEmpty?: boolean;
  include?: number[];
  exclude?: number[];
}

export interface UserListParams extends PaginationParams {
  roles?: string[];
  capabilities?: string[];
  who?: 'authors';
  hasPublishedPosts?: boolean | string[];
  slug?: string;
  include?: number[];
  exclude?: number[];
}

export interface SearchParams {
  search: string;
  perPage?: number;
  page?: number;
  type?: 'post' | 'term' | 'post-format';
  subtype?: string | string[];
}

export interface PluginListParams {
  status?: 'active' | 'inactive';
  search?: string;
}

// =============================================================================
// WordPress Client Implementation
// =============================================================================

class WordPressClientImpl implements WordPressClient {
  private credentials: TenantCredentials;
  private baseUrl: string;

  constructor(credentials: TenantCredentials) {
    this.credentials = credentials;
    // Build base URL from site URL + API base
    const siteUrl = credentials.siteUrl.replace(/\/$/, '');
    const apiBase = credentials.apiBase || '/wp-json/wp/v2';
    this.baseUrl = `${siteUrl}${apiBase}`;
  }

  // ===========================================================================
  // HTTP Request Helper
  // ===========================================================================

  private getAuthHeaders(): Record<string, string> {
    const credentials = btoa(`${this.credentials.username}:${this.credentials.applicationPassword}`);
    return {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/json',
    };
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    extractHeaders = false
  ): Promise<T | { data: T; total: number; totalPages: number }> {
    const url = `${this.baseUrl}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...(options.headers || {}),
      },
    });

    // Handle rate limiting
    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      throw new RateLimitError('Rate limit exceeded', retryAfter ? Number.parseInt(retryAfter, 10) : 60);
    }

    // Handle authentication errors
    if (response.status === 401) {
      throw new AuthenticationError('Authentication failed. Check your WordPress credentials.');
    }

    // Handle forbidden
    if (response.status === 403) {
      const errorBody = await response.text();
      let message = 'Forbidden: insufficient permissions';
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.message || message;
      } catch {
        // Use default message
      }
      throw new ForbiddenError(message);
    }

    // Handle not found
    if (response.status === 404) {
      throw new NotFoundError('Resource', endpoint);
    }

    // Handle validation errors
    if (response.status === 400) {
      const errorBody = await response.text();
      let message = 'Validation error';
      let details = {};
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.message || message;
        details = errorJson.data?.params || {};
      } catch {
        // Use default
      }
      throw new ValidationError(message, details);
    }

    // Handle other errors
    if (!response.ok) {
      const errorBody = await response.text();
      let message = `API error: ${response.status}`;
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.message || errorJson.code || message;
      } catch {
        // Use default message
      }
      throw new WordPressApiError(message, response.status);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return undefined as T;
    }

    const data = (await response.json()) as T;

    if (extractHeaders) {
      const total = Number.parseInt(response.headers.get('X-WP-Total') || '0', 10);
      const totalPages = Number.parseInt(response.headers.get('X-WP-TotalPages') || '0', 10);
      return { data, total, totalPages };
    }

    return data;
  }

  private buildQueryString(params: Record<string, unknown>): string {
    const searchParams = new URLSearchParams();

    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null) continue;

      // Convert camelCase to snake_case
      const snakeKey = key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);

      if (Array.isArray(value)) {
        // WordPress expects comma-separated values for arrays
        searchParams.set(snakeKey, value.join(','));
      } else if (typeof value === 'boolean') {
        searchParams.set(snakeKey, value ? 'true' : 'false');
      } else {
        searchParams.set(snakeKey, String(value));
      }
    }

    const queryString = searchParams.toString();
    return queryString ? `?${queryString}` : '';
  }

  private async paginatedRequest<T, P extends PaginationParams = PaginationParams>(
    endpoint: string,
    params?: P
  ): Promise<PaginatedResponse<T>> {
    const safeParams = params || ({} as P);
    // Extract pagination params, pass rest through
    const { perPage, page, search, offset, order, orderby, ...rest } = safeParams;

    const query = this.buildQueryString({
      per_page: perPage || 10,
      page: page || 1,
      search,
      offset,
      order,
      orderby,
      ...rest,
    });

    const result = (await this.request<T[]>(`${endpoint}${query}`, {}, true)) as {
      data: T[];
      total: number;
      totalPages: number;
    };

    return {
      items: result.data,
      count: result.data.length,
      total: result.total,
      totalPages: result.totalPages,
      hasMore: (safeParams.page || 1) < result.totalPages,
    };
  }

  // ===========================================================================
  // Connection
  // ===========================================================================

  async testConnection(): Promise<{ connected: boolean; message: string; user?: WPUser }> {
    try {
      const user = await this.getCurrentUser();
      return {
        connected: true,
        message: `Successfully connected to WordPress as ${user.name} (${user.username})`,
        user,
      };
    } catch (error) {
      return {
        connected: false,
        message: error instanceof Error ? error.message : 'Connection failed',
      };
    }
  }

  // ===========================================================================
  // Posts
  // ===========================================================================

  async listPosts(params?: PostListParams): Promise<PaginatedResponse<WPPost>> {
    return this.paginatedRequest<WPPost>('/posts', params);
  }

  async getPost(id: number): Promise<WPPost> {
    return this.request<WPPost>(`/posts/${id}?context=edit`) as Promise<WPPost>;
  }

  async createPost(input: PostCreateInput): Promise<WPPost> {
    return this.request<WPPost>('/posts', {
      method: 'POST',
      body: JSON.stringify(input),
    }) as Promise<WPPost>;
  }

  async updatePost(id: number, input: PostUpdateInput): Promise<WPPost> {
    return this.request<WPPost>(`/posts/${id}`, {
      method: 'POST',
      body: JSON.stringify(input),
    }) as Promise<WPPost>;
  }

  async deletePost(id: number, force = false): Promise<{ deleted: boolean; previous: WPPost }> {
    return this.request<{ deleted: boolean; previous: WPPost }>(`/posts/${id}?force=${force}`, {
      method: 'DELETE',
    }) as Promise<{ deleted: boolean; previous: WPPost }>;
  }

  async listPostRevisions(postId: number, params?: PaginationParams): Promise<PaginatedResponse<WPRevision>> {
    return this.paginatedRequest<WPRevision>(`/posts/${postId}/revisions`, params);
  }

  async getPostRevision(postId: number, revisionId: number): Promise<WPRevision> {
    return this.request<WPRevision>(`/posts/${postId}/revisions/${revisionId}`) as Promise<WPRevision>;
  }

  async deletePostRevision(postId: number, revisionId: number): Promise<{ deleted: boolean }> {
    return this.request<{ deleted: boolean }>(`/posts/${postId}/revisions/${revisionId}?force=true`, {
      method: 'DELETE',
    }) as Promise<{ deleted: boolean }>;
  }

  async listPostAutosaves(postId: number): Promise<WPRevision[]> {
    return this.request<WPRevision[]>(`/posts/${postId}/autosaves`) as Promise<WPRevision[]>;
  }

  async getPostAutosave(postId: number, autosaveId: number): Promise<WPRevision> {
    return this.request<WPRevision>(`/posts/${postId}/autosaves/${autosaveId}`) as Promise<WPRevision>;
  }

  async createPostAutosave(postId: number, input: PostCreateInput): Promise<WPRevision> {
    return this.request<WPRevision>(`/posts/${postId}/autosaves`, {
      method: 'POST',
      body: JSON.stringify(input),
    }) as Promise<WPRevision>;
  }

  // ===========================================================================
  // Pages
  // ===========================================================================

  async listPages(params?: PageListParams): Promise<PaginatedResponse<WPPage>> {
    return this.paginatedRequest<WPPage>('/pages', params);
  }

  async getPage(id: number): Promise<WPPage> {
    return this.request<WPPage>(`/pages/${id}?context=edit`) as Promise<WPPage>;
  }

  async createPage(input: PageCreateInput): Promise<WPPage> {
    return this.request<WPPage>('/pages', {
      method: 'POST',
      body: JSON.stringify(input),
    }) as Promise<WPPage>;
  }

  async updatePage(id: number, input: PageUpdateInput): Promise<WPPage> {
    return this.request<WPPage>(`/pages/${id}`, {
      method: 'POST',
      body: JSON.stringify(input),
    }) as Promise<WPPage>;
  }

  async deletePage(id: number, force = false): Promise<{ deleted: boolean; previous: WPPage }> {
    return this.request<{ deleted: boolean; previous: WPPage }>(`/pages/${id}?force=${force}`, {
      method: 'DELETE',
    }) as Promise<{ deleted: boolean; previous: WPPage }>;
  }

  async listPageRevisions(pageId: number, params?: PaginationParams): Promise<PaginatedResponse<WPRevision>> {
    return this.paginatedRequest<WPRevision>(`/pages/${pageId}/revisions`, params);
  }

  async getPageRevision(pageId: number, revisionId: number): Promise<WPRevision> {
    return this.request<WPRevision>(`/pages/${pageId}/revisions/${revisionId}`) as Promise<WPRevision>;
  }

  async deletePageRevision(pageId: number, revisionId: number): Promise<{ deleted: boolean }> {
    return this.request<{ deleted: boolean }>(`/pages/${pageId}/revisions/${revisionId}?force=true`, {
      method: 'DELETE',
    }) as Promise<{ deleted: boolean }>;
  }

  async listPageAutosaves(pageId: number): Promise<WPRevision[]> {
    return this.request<WPRevision[]>(`/pages/${pageId}/autosaves`) as Promise<WPRevision[]>;
  }

  async getPageAutosave(pageId: number, autosaveId: number): Promise<WPRevision> {
    return this.request<WPRevision>(`/pages/${pageId}/autosaves/${autosaveId}`) as Promise<WPRevision>;
  }

  async createPageAutosave(pageId: number, input: PageCreateInput): Promise<WPRevision> {
    return this.request<WPRevision>(`/pages/${pageId}/autosaves`, {
      method: 'POST',
      body: JSON.stringify(input),
    }) as Promise<WPRevision>;
  }

  // ===========================================================================
  // Media
  // ===========================================================================

  async listMedia(params?: MediaListParams): Promise<PaginatedResponse<WPMedia>> {
    return this.paginatedRequest<WPMedia>('/media', params);
  }

  async getMedia(id: number): Promise<WPMedia> {
    return this.request<WPMedia>(`/media/${id}?context=edit`) as Promise<WPMedia>;
  }

  async uploadMedia(fileUrl: string, filename: string, input?: MediaUploadInput): Promise<WPMedia> {
    // Fetch the file from URL
    const fileResponse = await fetch(fileUrl);
    if (!fileResponse.ok) {
      throw new WordPressApiError(`Failed to fetch file from URL: ${fileUrl}`);
    }

    const blob = await fileResponse.blob();
    const contentType = fileResponse.headers.get('Content-Type') || 'application/octet-stream';

    // Build the URL with query params for metadata
    let url = `${this.baseUrl}/media`;
    if (input) {
      const queryParams: Record<string, string> = {};
      if (input.title) queryParams.title = input.title;
      if (input.alt_text) queryParams.alt_text = input.alt_text;
      if (input.caption) queryParams.caption = input.caption;
      if (input.description) queryParams.description = input.description;
      if (input.post) queryParams.post = String(input.post);
      const query = new URLSearchParams(queryParams).toString();
      if (query) url += `?${query}`;
    }

    const credentials = btoa(`${this.credentials.username}:${this.credentials.applicationPassword}`);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${credentials}`,
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
      body: blob,
    });

    if (!response.ok) {
      const errorBody = await response.text();
      let message = `Upload failed: ${response.status}`;
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.message || message;
      } catch {
        // Use default
      }
      throw new WordPressApiError(message, response.status);
    }

    return response.json();
  }

  async updateMedia(id: number, input: MediaUpdateInput): Promise<WPMedia> {
    return this.request<WPMedia>(`/media/${id}`, {
      method: 'POST',
      body: JSON.stringify(input),
    }) as Promise<WPMedia>;
  }

  async deleteMedia(id: number, force = true): Promise<{ deleted: boolean; previous: WPMedia }> {
    return this.request<{ deleted: boolean; previous: WPMedia }>(`/media/${id}?force=${force}`, {
      method: 'DELETE',
    }) as Promise<{ deleted: boolean; previous: WPMedia }>;
  }

  // ===========================================================================
  // Comments
  // ===========================================================================

  async listComments(params?: CommentListParams): Promise<PaginatedResponse<WPComment>> {
    return this.paginatedRequest<WPComment>('/comments', params);
  }

  async getComment(id: number): Promise<WPComment> {
    return this.request<WPComment>(`/comments/${id}?context=edit`) as Promise<WPComment>;
  }

  async createComment(input: CommentCreateInput): Promise<WPComment> {
    return this.request<WPComment>('/comments', {
      method: 'POST',
      body: JSON.stringify(input),
    }) as Promise<WPComment>;
  }

  async updateComment(id: number, input: CommentUpdateInput): Promise<WPComment> {
    return this.request<WPComment>(`/comments/${id}`, {
      method: 'POST',
      body: JSON.stringify(input),
    }) as Promise<WPComment>;
  }

  async deleteComment(id: number, force = false): Promise<{ deleted: boolean; previous: WPComment }> {
    return this.request<{ deleted: boolean; previous: WPComment }>(`/comments/${id}?force=${force}`, {
      method: 'DELETE',
    }) as Promise<{ deleted: boolean; previous: WPComment }>;
  }

  // ===========================================================================
  // Categories
  // ===========================================================================

  async listCategories(params?: TaxonomyListParams): Promise<PaginatedResponse<WPCategory>> {
    return this.paginatedRequest<WPCategory>('/categories', params);
  }

  async getCategory(id: number): Promise<WPCategory> {
    return this.request<WPCategory>(`/categories/${id}`) as Promise<WPCategory>;
  }

  async createCategory(input: CategoryCreateInput): Promise<WPCategory> {
    return this.request<WPCategory>('/categories', {
      method: 'POST',
      body: JSON.stringify(input),
    }) as Promise<WPCategory>;
  }

  async updateCategory(id: number, input: CategoryUpdateInput): Promise<WPCategory> {
    return this.request<WPCategory>(`/categories/${id}`, {
      method: 'POST',
      body: JSON.stringify(input),
    }) as Promise<WPCategory>;
  }

  async deleteCategory(id: number): Promise<{ deleted: boolean }> {
    return this.request<{ deleted: boolean }>(`/categories/${id}?force=true`, {
      method: 'DELETE',
    }) as Promise<{ deleted: boolean }>;
  }

  // ===========================================================================
  // Tags
  // ===========================================================================

  async listTags(params?: TaxonomyListParams): Promise<PaginatedResponse<WPTag>> {
    return this.paginatedRequest<WPTag>('/tags', params);
  }

  async getTag(id: number): Promise<WPTag> {
    return this.request<WPTag>(`/tags/${id}`) as Promise<WPTag>;
  }

  async createTag(input: TagCreateInput): Promise<WPTag> {
    return this.request<WPTag>('/tags', {
      method: 'POST',
      body: JSON.stringify(input),
    }) as Promise<WPTag>;
  }

  async updateTag(id: number, input: TagUpdateInput): Promise<WPTag> {
    return this.request<WPTag>(`/tags/${id}`, {
      method: 'POST',
      body: JSON.stringify(input),
    }) as Promise<WPTag>;
  }

  async deleteTag(id: number): Promise<{ deleted: boolean }> {
    return this.request<{ deleted: boolean }>(`/tags/${id}?force=true`, {
      method: 'DELETE',
    }) as Promise<{ deleted: boolean }>;
  }

  // ===========================================================================
  // Users
  // ===========================================================================

  async listUsers(params?: UserListParams): Promise<PaginatedResponse<WPUser>> {
    return this.paginatedRequest<WPUser>('/users', params);
  }

  async getUser(id: number): Promise<WPUser> {
    return this.request<WPUser>(`/users/${id}?context=edit`) as Promise<WPUser>;
  }

  async getCurrentUser(): Promise<WPUser> {
    return this.request<WPUser>('/users/me?context=edit') as Promise<WPUser>;
  }

  async createUser(input: UserCreateInput): Promise<WPUser> {
    return this.request<WPUser>('/users', {
      method: 'POST',
      body: JSON.stringify(input),
    }) as Promise<WPUser>;
  }

  async updateUser(id: number, input: UserUpdateInput): Promise<WPUser> {
    return this.request<WPUser>(`/users/${id}`, {
      method: 'POST',
      body: JSON.stringify(input),
    }) as Promise<WPUser>;
  }

  async deleteUser(id: number, reassign: number): Promise<{ deleted: boolean }> {
    return this.request<{ deleted: boolean }>(`/users/${id}?force=true&reassign=${reassign}`, {
      method: 'DELETE',
    }) as Promise<{ deleted: boolean }>;
  }

  // ===========================================================================
  // Taxonomies
  // ===========================================================================

  async listTaxonomies(): Promise<Record<string, WPTaxonomy>> {
    return this.request<Record<string, WPTaxonomy>>('/taxonomies') as Promise<Record<string, WPTaxonomy>>;
  }

  async getTaxonomy(slug: string): Promise<WPTaxonomy> {
    return this.request<WPTaxonomy>(`/taxonomies/${slug}`) as Promise<WPTaxonomy>;
  }

  // ===========================================================================
  // Post Types
  // ===========================================================================

  async listPostTypes(): Promise<Record<string, WPPostType>> {
    return this.request<Record<string, WPPostType>>('/types') as Promise<Record<string, WPPostType>>;
  }

  async getPostType(slug: string): Promise<WPPostType> {
    return this.request<WPPostType>(`/types/${slug}`) as Promise<WPPostType>;
  }

  // ===========================================================================
  // Post Statuses
  // ===========================================================================

  async listPostStatuses(): Promise<Record<string, WPPostStatus>> {
    return this.request<Record<string, WPPostStatus>>('/statuses') as Promise<Record<string, WPPostStatus>>;
  }

  async getPostStatus(slug: string): Promise<WPPostStatus> {
    return this.request<WPPostStatus>(`/statuses/${slug}`) as Promise<WPPostStatus>;
  }

  // ===========================================================================
  // Settings
  // ===========================================================================

  async getSettings(): Promise<WPSettings> {
    return this.request<WPSettings>('/settings') as Promise<WPSettings>;
  }

  async updateSettings(input: SettingsUpdateInput): Promise<WPSettings> {
    return this.request<WPSettings>('/settings', {
      method: 'POST',
      body: JSON.stringify(input),
    }) as Promise<WPSettings>;
  }

  // ===========================================================================
  // Search
  // ===========================================================================

  async search(params: SearchParams): Promise<WPSearchResult[]> {
    const query = this.buildQueryString({
      search: params.search,
      per_page: params.perPage || 10,
      page: params.page || 1,
      type: params.type,
      subtype: params.subtype,
    });
    return this.request<WPSearchResult[]>(`/search${query}`) as Promise<WPSearchResult[]>;
  }

  // ===========================================================================
  // Plugins
  // ===========================================================================

  async listPlugins(params?: PluginListParams): Promise<WPPlugin[]> {
    const query = this.buildQueryString({
      status: params?.status,
      search: params?.search,
    });
    return this.request<WPPlugin[]>(`/plugins${query}`) as Promise<WPPlugin[]>;
  }

  async getPlugin(plugin: string): Promise<WPPlugin> {
    return this.request<WPPlugin>(`/plugins/${encodeURIComponent(plugin)}`) as Promise<WPPlugin>;
  }

  async activatePlugin(plugin: string): Promise<WPPlugin> {
    return this.request<WPPlugin>(`/plugins/${encodeURIComponent(plugin)}`, {
      method: 'POST',
      body: JSON.stringify({ status: 'active' }),
    }) as Promise<WPPlugin>;
  }

  async deactivatePlugin(plugin: string): Promise<WPPlugin> {
    return this.request<WPPlugin>(`/plugins/${encodeURIComponent(plugin)}`, {
      method: 'POST',
      body: JSON.stringify({ status: 'inactive' }),
    }) as Promise<WPPlugin>;
  }

  async deletePlugin(plugin: string): Promise<{ deleted: boolean }> {
    return this.request<{ deleted: boolean }>(`/plugins/${encodeURIComponent(plugin)}`, {
      method: 'DELETE',
    }) as Promise<{ deleted: boolean }>;
  }

  // ===========================================================================
  // Themes
  // ===========================================================================

  async listThemes(status?: 'active' | 'inactive'): Promise<WPTheme[]> {
    const query = status ? `?status=${status}` : '';
    return this.request<WPTheme[]>(`/themes${query}`) as Promise<WPTheme[]>;
  }

  async getTheme(stylesheet: string): Promise<WPTheme> {
    return this.request<WPTheme>(`/themes/${encodeURIComponent(stylesheet)}`) as Promise<WPTheme>;
  }

  // ===========================================================================
  // Blocks (Reusable Blocks)
  // ===========================================================================

  async listBlocks(params?: PaginationParams): Promise<PaginatedResponse<WPBlock>> {
    return this.paginatedRequest<WPBlock>('/blocks', params);
  }

  async getBlock(id: number): Promise<WPBlock> {
    return this.request<WPBlock>(`/blocks/${id}?context=edit`) as Promise<WPBlock>;
  }

  async createBlock(input: BlockCreateInput): Promise<WPBlock> {
    return this.request<WPBlock>('/blocks', {
      method: 'POST',
      body: JSON.stringify(input),
    }) as Promise<WPBlock>;
  }

  async updateBlock(id: number, input: BlockUpdateInput): Promise<WPBlock> {
    return this.request<WPBlock>(`/blocks/${id}`, {
      method: 'POST',
      body: JSON.stringify(input),
    }) as Promise<WPBlock>;
  }

  async deleteBlock(id: number, force = false): Promise<{ deleted: boolean }> {
    return this.request<{ deleted: boolean }>(`/blocks/${id}?force=${force}`, {
      method: 'DELETE',
    }) as Promise<{ deleted: boolean }>;
  }

  // ===========================================================================
  // Block Types
  // ===========================================================================

  async listBlockTypes(namespace?: string): Promise<WPBlockType[]> {
    const query = namespace ? `?namespace=${encodeURIComponent(namespace)}` : '';
    return this.request<WPBlockType[]>(`/block-types${query}`) as Promise<WPBlockType[]>;
  }

  async getBlockType(namespace: string, name: string): Promise<WPBlockType> {
    return this.request<WPBlockType>(
      `/block-types/${encodeURIComponent(namespace)}/${encodeURIComponent(name)}`
    ) as Promise<WPBlockType>;
  }

  // ===========================================================================
  // Menus
  // ===========================================================================

  async listMenus(): Promise<WPMenu[]> {
    return this.request<WPMenu[]>('/menus') as Promise<WPMenu[]>;
  }

  async getMenu(id: number): Promise<WPMenu> {
    return this.request<WPMenu>(`/menus/${id}`) as Promise<WPMenu>;
  }

  async listMenuItems(menuId: number): Promise<WPMenuItem[]> {
    return this.request<WPMenuItem[]>(`/menu-items?menus=${menuId}`) as Promise<WPMenuItem[]>;
  }

  async getMenuItem(id: number): Promise<WPMenuItem> {
    return this.request<WPMenuItem>(`/menu-items/${id}`) as Promise<WPMenuItem>;
  }

  // ===========================================================================
  // Widgets
  // ===========================================================================

  async listWidgets(sidebar?: string): Promise<WPWidget[]> {
    const query = sidebar ? `?sidebar=${encodeURIComponent(sidebar)}` : '';
    return this.request<WPWidget[]>(`/widgets${query}`) as Promise<WPWidget[]>;
  }

  async getWidget(id: string): Promise<WPWidget> {
    return this.request<WPWidget>(`/widgets/${encodeURIComponent(id)}`) as Promise<WPWidget>;
  }

  async listWidgetTypes(): Promise<WPWidgetType[]> {
    return this.request<WPWidgetType[]>('/widget-types') as Promise<WPWidgetType[]>;
  }

  async listSidebars(): Promise<WPSidebar[]> {
    return this.request<WPSidebar[]>('/sidebars') as Promise<WPSidebar[]>;
  }

  async getSidebar(id: string): Promise<WPSidebar> {
    return this.request<WPSidebar>(`/sidebars/${encodeURIComponent(id)}`) as Promise<WPSidebar>;
  }

  // ===========================================================================
  // Application Passwords
  // ===========================================================================

  async listApplicationPasswords(userId: number): Promise<WPApplicationPassword[]> {
    return this.request<WPApplicationPassword[]>(
      `/users/${userId}/application-passwords`
    ) as Promise<WPApplicationPassword[]>;
  }

  async createApplicationPassword(
    userId: number,
    name: string,
    appId?: string
  ): Promise<{ password: string; item: WPApplicationPassword }> {
    const body: Record<string, string> = { name };
    if (appId) body.app_id = appId;

    const result = await this.request<WPApplicationPassword & { password: string }>(
      `/users/${userId}/application-passwords`,
      {
        method: 'POST',
        body: JSON.stringify(body),
      }
    ) as WPApplicationPassword & { password: string };

    const { password, ...item } = result;
    return { password, item };
  }

  async deleteApplicationPassword(userId: number, uuid: string): Promise<{ deleted: boolean }> {
    return this.request<{ deleted: boolean }>(
      `/users/${userId}/application-passwords/${uuid}`,
      { method: 'DELETE' }
    ) as Promise<{ deleted: boolean }>;
  }

  async deleteAllApplicationPasswords(userId: number): Promise<{ deleted: number }> {
    return this.request<{ deleted: number }>(
      `/users/${userId}/application-passwords`,
      { method: 'DELETE' }
    ) as Promise<{ deleted: number }>;
  }
}

// =============================================================================
// Factory Function
// =============================================================================

/**
 * Create a WordPress client instance with tenant-specific credentials.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
export function createWordPressClient(credentials: TenantCredentials): WordPressClient {
  return new WordPressClientImpl(credentials);
}
