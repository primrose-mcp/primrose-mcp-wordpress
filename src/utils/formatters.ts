/**
 * Response Formatting Utilities
 *
 * Helpers for formatting tool responses in JSON or Markdown.
 */

import type {
  PaginatedResponse,
  ResponseFormat,
  WPBlock,
  WPCategory,
  WPComment,
  WPMedia,
  WPPage,
  WPPlugin,
  WPPost,
  WPTag,
  WPTheme,
  WPUser,
} from '../types/wordpress.js';
import { WordPressApiError, formatErrorForLogging } from './errors.js';

/**
 * MCP tool response type
 */
export interface ToolResponse {
  [key: string]: unknown;
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

/**
 * Format a successful response
 */
export function formatResponse(
  data: unknown,
  format: ResponseFormat,
  entityType: string
): ToolResponse {
  if (format === 'markdown') {
    return {
      content: [{ type: 'text', text: formatAsMarkdown(data, entityType) }],
    };
  }
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
  };
}

/**
 * Format an error response
 */
export function formatError(error: unknown): ToolResponse {
  const errorInfo = formatErrorForLogging(error);

  let message: string;
  if (error instanceof WordPressApiError) {
    message = `Error: ${error.message}`;
    if (error.retryable) {
      message += ' (retryable)';
    }
  } else if (error instanceof Error) {
    message = `Error: ${error.message}`;
  } else {
    message = `Error: ${String(error)}`;
  }

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({ error: message, details: errorInfo }, null, 2),
      },
    ],
    isError: true,
  };
}

/**
 * Format data as Markdown
 */
function formatAsMarkdown(data: unknown, entityType: string): string {
  if (isPaginatedResponse(data)) {
    return formatPaginatedAsMarkdown(data, entityType);
  }

  if (Array.isArray(data)) {
    return formatArrayAsMarkdown(data, entityType);
  }

  if (typeof data === 'object' && data !== null) {
    return formatObjectAsMarkdown(data as Record<string, unknown>, entityType);
  }

  return String(data);
}

/**
 * Type guard for paginated response
 */
function isPaginatedResponse(data: unknown): data is PaginatedResponse<unknown> {
  return (
    typeof data === 'object' &&
    data !== null &&
    'items' in data &&
    Array.isArray((data as PaginatedResponse<unknown>).items)
  );
}

/**
 * Format paginated response as Markdown
 */
function formatPaginatedAsMarkdown(data: PaginatedResponse<unknown>, entityType: string): string {
  const lines: string[] = [];

  lines.push(`## ${capitalize(entityType)}`);
  lines.push('');
  lines.push(`**Total:** ${data.total} | **Showing:** ${data.count} | **Pages:** ${data.totalPages}`);

  if (data.hasMore) {
    lines.push('**More available:** Yes');
  }
  lines.push('');

  if (data.items.length === 0) {
    lines.push('_No items found._');
    return lines.join('\n');
  }

  switch (entityType) {
    case 'posts':
      lines.push(formatPostsTable(data.items as WPPost[]));
      break;
    case 'pages':
      lines.push(formatPagesTable(data.items as WPPage[]));
      break;
    case 'media':
      lines.push(formatMediaTable(data.items as WPMedia[]));
      break;
    case 'comments':
      lines.push(formatCommentsTable(data.items as WPComment[]));
      break;
    case 'categories':
      lines.push(formatCategoriesTable(data.items as WPCategory[]));
      break;
    case 'tags':
      lines.push(formatTagsTable(data.items as WPTag[]));
      break;
    case 'users':
      lines.push(formatUsersTable(data.items as WPUser[]));
      break;
    case 'plugins':
      lines.push(formatPluginsTable(data.items as WPPlugin[]));
      break;
    case 'themes':
      lines.push(formatThemesTable(data.items as WPTheme[]));
      break;
    case 'blocks':
      lines.push(formatBlocksTable(data.items as WPBlock[]));
      break;
    default:
      lines.push(formatGenericTable(data.items));
  }

  return lines.join('\n');
}

/**
 * Format posts as Markdown table
 */
function formatPostsTable(posts: WPPost[]): string {
  const lines: string[] = [];
  lines.push('| ID | Title | Status | Date | Author |');
  lines.push('|---|---|---|---|---|');

  for (const post of posts) {
    const title = stripHtml(post.title.rendered).slice(0, 50);
    const date = post.date.split('T')[0];
    lines.push(`| ${post.id} | ${title} | ${post.status} | ${date} | ${post.author} |`);
  }

  return lines.join('\n');
}

/**
 * Format pages as Markdown table
 */
function formatPagesTable(pages: WPPage[]): string {
  const lines: string[] = [];
  lines.push('| ID | Title | Status | Parent | Menu Order |');
  lines.push('|---|---|---|---|---|');

  for (const page of pages) {
    const title = stripHtml(page.title.rendered).slice(0, 50);
    lines.push(
      `| ${page.id} | ${title} | ${page.status} | ${page.parent || '-'} | ${page.menu_order} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format media as Markdown table
 */
function formatMediaTable(media: WPMedia[]): string {
  const lines: string[] = [];
  lines.push('| ID | Title | Type | MIME | Date |');
  lines.push('|---|---|---|---|---|');

  for (const item of media) {
    const title = stripHtml(item.title.rendered).slice(0, 40);
    const date = item.date.split('T')[0];
    lines.push(`| ${item.id} | ${title} | ${item.media_type} | ${item.mime_type} | ${date} |`);
  }

  return lines.join('\n');
}

/**
 * Format comments as Markdown table
 */
function formatCommentsTable(comments: WPComment[]): string {
  const lines: string[] = [];
  lines.push('| ID | Author | Post | Status | Date |');
  lines.push('|---|---|---|---|---|');

  for (const comment of comments) {
    const date = comment.date.split('T')[0];
    lines.push(
      `| ${comment.id} | ${comment.author_name} | ${comment.post} | ${comment.status} | ${date} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format categories as Markdown table
 */
function formatCategoriesTable(categories: WPCategory[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Slug | Count | Parent |');
  lines.push('|---|---|---|---|---|');

  for (const cat of categories) {
    lines.push(`| ${cat.id} | ${cat.name} | ${cat.slug} | ${cat.count} | ${cat.parent || '-'} |`);
  }

  return lines.join('\n');
}

/**
 * Format tags as Markdown table
 */
function formatTagsTable(tags: WPTag[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Slug | Count |');
  lines.push('|---|---|---|---|');

  for (const tag of tags) {
    lines.push(`| ${tag.id} | ${tag.name} | ${tag.slug} | ${tag.count} |`);
  }

  return lines.join('\n');
}

/**
 * Format users as Markdown table
 */
function formatUsersTable(users: WPUser[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Username | Email | Roles |');
  lines.push('|---|---|---|---|---|');

  for (const user of users) {
    const roles = user.roles?.join(', ') || '-';
    lines.push(`| ${user.id} | ${user.name} | ${user.username} | ${user.email || '-'} | ${roles} |`);
  }

  return lines.join('\n');
}

/**
 * Format plugins as Markdown table
 */
function formatPluginsTable(plugins: WPPlugin[]): string {
  const lines: string[] = [];
  lines.push('| Name | Status | Version | Author |');
  lines.push('|---|---|---|---|');

  for (const plugin of plugins) {
    lines.push(`| ${plugin.name} | ${plugin.status} | ${plugin.version} | ${plugin.author} |`);
  }

  return lines.join('\n');
}

/**
 * Format themes as Markdown table
 */
function formatThemesTable(themes: WPTheme[]): string {
  const lines: string[] = [];
  lines.push('| Name | Status | Version | Block Theme |');
  lines.push('|---|---|---|---|');

  for (const theme of themes) {
    const name = typeof theme.name === 'object' ? theme.name.rendered : theme.name;
    lines.push(
      `| ${name} | ${theme.status} | ${theme.version} | ${theme.is_block_theme ? 'Yes' : 'No'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format blocks as Markdown table
 */
function formatBlocksTable(blocks: WPBlock[]): string {
  const lines: string[] = [];
  lines.push('| ID | Title | Status | Date |');
  lines.push('|---|---|---|---|');

  for (const block of blocks) {
    const title = stripHtml(block.title.rendered).slice(0, 50);
    const date = block.date.split('T')[0];
    lines.push(`| ${block.id} | ${title} | ${block.status} | ${date} |`);
  }

  return lines.join('\n');
}

/**
 * Format a generic array as Markdown table
 */
function formatGenericTable(items: unknown[]): string {
  if (items.length === 0) return '_No items_';

  const first = items[0] as Record<string, unknown>;
  const keys = Object.keys(first).slice(0, 5);

  const lines: string[] = [];
  lines.push(`| ${keys.join(' | ')} |`);
  lines.push(`|${keys.map(() => '---').join('|')}|`);

  for (const item of items) {
    const record = item as Record<string, unknown>;
    const values = keys.map((k) => String(record[k] ?? '-').slice(0, 30));
    lines.push(`| ${values.join(' | ')} |`);
  }

  return lines.join('\n');
}

/**
 * Format an array as Markdown
 */
function formatArrayAsMarkdown(data: unknown[], entityType: string): string {
  return formatGenericTable(data);
}

/**
 * Format a single object as Markdown
 */
function formatObjectAsMarkdown(data: Record<string, unknown>, entityType: string): string {
  const lines: string[] = [];
  lines.push(`## ${capitalize(entityType.replace(/s$/, ''))}`);
  lines.push('');

  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) continue;

    if (typeof value === 'object') {
      lines.push(`**${formatKey(key)}:**`);
      lines.push('```json');
      lines.push(JSON.stringify(value, null, 2));
      lines.push('```');
    } else {
      lines.push(`**${formatKey(key)}:** ${value}`);
    }
  }

  return lines.join('\n');
}

/**
 * Capitalize first letter
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Format a key for display (camelCase to Title Case)
 */
function formatKey(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}

/**
 * Strip HTML tags from string
 */
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').trim();
}
