/**
 * WordPress REST API Types
 *
 * Type definitions for WordPress REST API entities.
 */

// =============================================================================
// Pagination
// =============================================================================

export interface PaginationParams {
  /** Number of items to return per page (1-100) */
  perPage?: number;
  /** Current page number */
  page?: number;
  /** Search query string */
  search?: string;
  /** Offset for pagination */
  offset?: number;
  /** Sort order */
  order?: 'asc' | 'desc';
  /** Field to order by */
  orderby?: string;
}

export interface PaginatedResponse<T> {
  /** Array of items */
  items: T[];
  /** Number of items in this response */
  count: number;
  /** Total count (from X-WP-Total header) */
  total: number;
  /** Total pages (from X-WP-TotalPages header) */
  totalPages: number;
  /** Whether more items are available */
  hasMore: boolean;
}

// =============================================================================
// Post
// =============================================================================

export interface WPPost {
  id: number;
  date: string;
  date_gmt: string;
  guid: { rendered: string };
  modified: string;
  modified_gmt: string;
  slug: string;
  status: PostStatus;
  type: string;
  link: string;
  title: { rendered: string };
  content: { rendered: string; protected: boolean };
  excerpt: { rendered: string; protected: boolean };
  author: number;
  featured_media: number;
  comment_status: 'open' | 'closed';
  ping_status: 'open' | 'closed';
  sticky: boolean;
  template: string;
  format: PostFormat;
  meta: Record<string, unknown>;
  categories: number[];
  tags: number[];
}

export type PostStatus = 'publish' | 'future' | 'draft' | 'pending' | 'private' | 'trash';
export type PostFormat =
  | 'standard'
  | 'aside'
  | 'chat'
  | 'gallery'
  | 'link'
  | 'image'
  | 'quote'
  | 'status'
  | 'video'
  | 'audio';

export interface PostCreateInput {
  title: string;
  content: string;
  status?: PostStatus;
  excerpt?: string;
  author?: number;
  featured_media?: number;
  comment_status?: 'open' | 'closed';
  ping_status?: 'open' | 'closed';
  format?: PostFormat;
  sticky?: boolean;
  categories?: number[];
  tags?: number[];
  meta?: Record<string, unknown>;
  slug?: string;
  date?: string;
  password?: string;
  template?: string;
}

export interface PostUpdateInput {
  title?: string;
  content?: string;
  status?: PostStatus;
  excerpt?: string;
  author?: number;
  featured_media?: number;
  comment_status?: 'open' | 'closed';
  ping_status?: 'open' | 'closed';
  format?: PostFormat;
  sticky?: boolean;
  categories?: number[];
  tags?: number[];
  meta?: Record<string, unknown>;
  slug?: string;
  date?: string;
  password?: string;
  template?: string;
}

// =============================================================================
// Page
// =============================================================================

export interface WPPage {
  id: number;
  date: string;
  date_gmt: string;
  guid: { rendered: string };
  modified: string;
  modified_gmt: string;
  slug: string;
  status: PostStatus;
  type: string;
  link: string;
  title: { rendered: string };
  content: { rendered: string; protected: boolean };
  excerpt: { rendered: string; protected: boolean };
  author: number;
  featured_media: number;
  comment_status: 'open' | 'closed';
  ping_status: 'open' | 'closed';
  template: string;
  meta: Record<string, unknown>;
  parent: number;
  menu_order: number;
}

export interface PageCreateInput {
  title: string;
  content: string;
  status?: PostStatus;
  excerpt?: string;
  author?: number;
  featured_media?: number;
  comment_status?: 'open' | 'closed';
  ping_status?: 'open' | 'closed';
  parent?: number;
  menu_order?: number;
  meta?: Record<string, unknown>;
  slug?: string;
  date?: string;
  password?: string;
  template?: string;
}

export interface PageUpdateInput {
  title?: string;
  content?: string;
  status?: PostStatus;
  excerpt?: string;
  author?: number;
  featured_media?: number;
  comment_status?: 'open' | 'closed';
  ping_status?: 'open' | 'closed';
  parent?: number;
  menu_order?: number;
  meta?: Record<string, unknown>;
  slug?: string;
  date?: string;
  password?: string;
  template?: string;
}

// =============================================================================
// Media
// =============================================================================

export interface WPMedia {
  id: number;
  date: string;
  date_gmt: string;
  guid: { rendered: string };
  modified: string;
  modified_gmt: string;
  slug: string;
  status: string;
  type: string;
  link: string;
  title: { rendered: string };
  author: number;
  comment_status: 'open' | 'closed';
  ping_status: 'open' | 'closed';
  template: string;
  meta: Record<string, unknown>;
  description: { rendered: string };
  caption: { rendered: string };
  alt_text: string;
  media_type: 'image' | 'file' | 'video' | 'audio';
  mime_type: string;
  media_details: MediaDetails;
  post: number | null;
  source_url: string;
}

export interface MediaDetails {
  width?: number;
  height?: number;
  file?: string;
  filesize?: number;
  sizes?: Record<
    string,
    {
      file: string;
      width: number;
      height: number;
      mime_type: string;
      source_url: string;
    }
  >;
}

export interface MediaUploadInput {
  title?: string;
  alt_text?: string;
  caption?: string;
  description?: string;
  post?: number;
  author?: number;
  status?: string;
}

export interface MediaUpdateInput {
  title?: string;
  alt_text?: string;
  caption?: string;
  description?: string;
  post?: number;
  author?: number;
}

// =============================================================================
// Comment
// =============================================================================

export interface WPComment {
  id: number;
  post: number;
  parent: number;
  author: number;
  author_name: string;
  author_email: string;
  author_url: string;
  author_ip?: string;
  date: string;
  date_gmt: string;
  content: { rendered: string };
  link: string;
  status: CommentStatus;
  type: string;
  author_avatar_urls: Record<string, string>;
  meta: Record<string, unknown>;
}

export type CommentStatus = 'approved' | 'hold' | 'spam' | 'trash' | '1' | '0';

export interface CommentCreateInput {
  post: number;
  content: string;
  parent?: number;
  author?: number;
  author_name?: string;
  author_email?: string;
  author_url?: string;
  date?: string;
  status?: CommentStatus;
  meta?: Record<string, unknown>;
}

export interface CommentUpdateInput {
  content?: string;
  status?: CommentStatus;
  author?: number;
  author_name?: string;
  author_email?: string;
  author_url?: string;
  date?: string;
  meta?: Record<string, unknown>;
}

// =============================================================================
// Category
// =============================================================================

export interface WPCategory {
  id: number;
  count: number;
  description: string;
  link: string;
  name: string;
  slug: string;
  taxonomy: string;
  parent: number;
  meta: Record<string, unknown>;
}

export interface CategoryCreateInput {
  name: string;
  slug?: string;
  description?: string;
  parent?: number;
  meta?: Record<string, unknown>;
}

export interface CategoryUpdateInput {
  name?: string;
  slug?: string;
  description?: string;
  parent?: number;
  meta?: Record<string, unknown>;
}

// =============================================================================
// Tag
// =============================================================================

export interface WPTag {
  id: number;
  count: number;
  description: string;
  link: string;
  name: string;
  slug: string;
  taxonomy: string;
  meta: Record<string, unknown>;
}

export interface TagCreateInput {
  name: string;
  slug?: string;
  description?: string;
  meta?: Record<string, unknown>;
}

export interface TagUpdateInput {
  name?: string;
  slug?: string;
  description?: string;
  meta?: Record<string, unknown>;
}

// =============================================================================
// User
// =============================================================================

export interface WPUser {
  id: number;
  username: string;
  name: string;
  first_name: string;
  last_name: string;
  email: string;
  url: string;
  description: string;
  link: string;
  locale: string;
  nickname: string;
  slug: string;
  roles: string[];
  registered_date: string;
  capabilities: Record<string, boolean>;
  extra_capabilities: Record<string, boolean>;
  avatar_urls: Record<string, string>;
  meta: Record<string, unknown>;
}

export interface UserCreateInput {
  username: string;
  email: string;
  password: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  url?: string;
  description?: string;
  locale?: string;
  nickname?: string;
  slug?: string;
  roles?: string[];
  meta?: Record<string, unknown>;
}

export interface UserUpdateInput {
  email?: string;
  password?: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  url?: string;
  description?: string;
  locale?: string;
  nickname?: string;
  slug?: string;
  roles?: string[];
  meta?: Record<string, unknown>;
}

// =============================================================================
// Taxonomy
// =============================================================================

export interface WPTaxonomy {
  name: string;
  slug: string;
  description: string;
  types: string[];
  hierarchical: boolean;
  rest_base: string;
  rest_namespace: string;
  labels: Record<string, string>;
}

// =============================================================================
// Post Type
// =============================================================================

export interface WPPostType {
  name: string;
  slug: string;
  description: string;
  hierarchical: boolean;
  rest_base: string;
  rest_namespace: string;
  taxonomies: string[];
  supports: Record<string, boolean>;
  labels: Record<string, string>;
}

// =============================================================================
// Post Status
// =============================================================================

export interface WPPostStatus {
  name: string;
  slug: string;
  public: boolean;
  queryable: boolean;
  private: boolean;
  protected: boolean;
  show_in_list: boolean;
  date_floating: boolean;
}

// =============================================================================
// Settings
// =============================================================================

export interface WPSettings {
  title: string;
  description: string;
  url: string;
  email: string;
  timezone: string;
  date_format: string;
  time_format: string;
  start_of_week: number;
  language: string;
  use_smilies: boolean;
  default_category: number;
  default_post_format: string;
  posts_per_page: number;
  show_on_front: string;
  page_on_front: number;
  page_for_posts: number;
  default_ping_status: 'open' | 'closed';
  default_comment_status: 'open' | 'closed';
  site_logo: number;
  site_icon: number;
}

export interface SettingsUpdateInput {
  title?: string;
  description?: string;
  email?: string;
  timezone?: string;
  date_format?: string;
  time_format?: string;
  start_of_week?: number;
  language?: string;
  use_smilies?: boolean;
  default_category?: number;
  default_post_format?: string;
  posts_per_page?: number;
  show_on_front?: string;
  page_on_front?: number;
  page_for_posts?: number;
  default_ping_status?: 'open' | 'closed';
  default_comment_status?: 'open' | 'closed';
  site_logo?: number;
  site_icon?: number;
}

// =============================================================================
// Revision
// =============================================================================

export interface WPRevision {
  id: number;
  author: number;
  date: string;
  date_gmt: string;
  guid: { rendered: string };
  modified: string;
  modified_gmt: string;
  parent: number;
  slug: string;
  title: { rendered: string };
  content: { rendered: string };
  excerpt: { rendered: string };
}

// =============================================================================
// Plugin
// =============================================================================

export interface WPPlugin {
  plugin: string;
  status: 'active' | 'inactive';
  name: string;
  plugin_uri: string;
  author: string;
  author_uri: string;
  description: { raw: string; rendered: string };
  version: string;
  network_only: boolean;
  requires_wp: string;
  requires_php: string;
  textdomain: string;
}

export interface PluginUpdateInput {
  status: 'active' | 'inactive';
}

// =============================================================================
// Theme
// =============================================================================

export interface WPTheme {
  stylesheet: string;
  template: string;
  name: { rendered: string };
  theme_uri: { rendered: string };
  description: { rendered: string };
  author: { rendered: string };
  author_uri: { rendered: string };
  version: string;
  screenshot: string;
  requires_wp: string;
  requires_php: string;
  tags: { rendered: string[] };
  textdomain: string;
  theme_supports: Record<string, unknown>;
  is_block_theme: boolean;
  status: 'active' | 'inactive';
}

// =============================================================================
// Block
// =============================================================================

export interface WPBlock {
  id: number;
  date: string;
  date_gmt: string;
  guid: { rendered: string };
  modified: string;
  modified_gmt: string;
  slug: string;
  status: PostStatus;
  type: string;
  link: string;
  title: { raw: string; rendered: string };
  content: { raw: string; rendered: string; protected: boolean };
  template: string;
  meta: Record<string, unknown>;
}

export interface BlockCreateInput {
  title: string;
  content: string;
  status?: PostStatus;
  slug?: string;
  meta?: Record<string, unknown>;
}

export interface BlockUpdateInput {
  title?: string;
  content?: string;
  status?: PostStatus;
  slug?: string;
  meta?: Record<string, unknown>;
}

// =============================================================================
// Block Type
// =============================================================================

export interface WPBlockType {
  name: string;
  title: string;
  description: string;
  icon: string | null;
  category: string;
  keywords: string[];
  parent: string[] | null;
  supports: Record<string, unknown>;
  attributes: Record<string, unknown>;
  styles: Array<{ name: string; label: string; isDefault?: boolean }>;
  example: Record<string, unknown> | null;
  textdomain: string;
}

// =============================================================================
// Search Result
// =============================================================================

export interface WPSearchResult {
  id: number | string;
  title: string;
  url: string;
  type: string;
  subtype: string;
}

// =============================================================================
// Menu
// =============================================================================

export interface WPMenu {
  id: number;
  name: string;
  slug: string;
  description: string;
  locations: string[];
  auto_add: boolean;
  meta: Record<string, unknown>;
}

export interface WPMenuItem {
  id: number;
  title: { rendered: string };
  status: string;
  url: string;
  attr_title: string;
  description: string;
  type: string;
  type_label: string;
  object: string;
  object_id: number;
  parent: number;
  menu_order: number;
  target: string;
  classes: string[];
  xfn: string[];
  invalid: boolean;
  menus: number;
  meta: Record<string, unknown>;
}

// =============================================================================
// Application Password
// =============================================================================

export interface WPApplicationPassword {
  uuid: string;
  app_id: string;
  name: string;
  created: string;
  last_used: string | null;
  last_ip: string | null;
}

// =============================================================================
// Widget
// =============================================================================

export interface WPWidget {
  id: string;
  id_base: string;
  sidebar: string;
  rendered: string;
  rendered_form: string;
  instance: { raw: Record<string, unknown>; encoded: string };
}

export interface WPWidgetType {
  id: string;
  name: string;
  description: string;
  is_multi: boolean;
  classname: string;
}

export interface WPSidebar {
  id: string;
  name: string;
  description: string;
  class: string;
  before_widget: string;
  after_widget: string;
  before_title: string;
  after_title: string;
  status: 'active' | 'inactive';
  widgets: string[];
}

// =============================================================================
// Response Format
// =============================================================================

export type ResponseFormat = 'json' | 'markdown';
