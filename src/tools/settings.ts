/**
 * Settings and Site Configuration Tools
 *
 * MCP tools for WordPress settings, post types, statuses, and search.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WordPressClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all settings-related tools
 */
export function registerSettingsTools(server: McpServer, client: WordPressClient): void {
  // ===========================================================================
  // Settings
  // ===========================================================================

  server.tool(
    'wordpress_get_settings',
    `Get site settings.

Args:
  - format: Response format (json or markdown)

Returns site settings including title, description, timezone, date format, etc.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const settings = await client.getSettings();
        return formatResponse(settings, format, 'settings');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_update_settings',
    `Update site settings.

Args:
  - title: Site title
  - description: Site tagline
  - timezone: Timezone city
  - dateFormat: Date format string
  - timeFormat: Time format string
  - startOfWeek: First day of week (0-6, Sunday-Saturday)
  - language: Site language code
  - postsPerPage: Number of posts per page
  - defaultCategory: Default post category ID
  - defaultCommentStatus: Default comment status (open, closed)
  - defaultPingStatus: Default ping status (open, closed)

Returns the updated settings.`,
    {
      title: z.string().optional().describe('Site title'),
      description: z.string().optional().describe('Site tagline'),
      timezone: z.string().optional().describe('Timezone'),
      dateFormat: z.string().optional().describe('Date format'),
      timeFormat: z.string().optional().describe('Time format'),
      startOfWeek: z.number().min(0).max(6).optional(),
      language: z.string().optional(),
      postsPerPage: z.number().optional(),
      defaultCategory: z.number().optional(),
      defaultCommentStatus: z.enum(['open', 'closed']).optional(),
      defaultPingStatus: z.enum(['open', 'closed']).optional(),
    },
    async (input) => {
      try {
        const settings = await client.updateSettings({
          title: input.title,
          description: input.description,
          timezone: input.timezone,
          date_format: input.dateFormat,
          time_format: input.timeFormat,
          start_of_week: input.startOfWeek,
          language: input.language,
          posts_per_page: input.postsPerPage,
          default_category: input.defaultCategory,
          default_comment_status: input.defaultCommentStatus,
          default_ping_status: input.defaultPingStatus,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Settings updated', settings }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Post Types
  // ===========================================================================

  server.tool(
    'wordpress_list_post_types',
    `List all registered post types.

Args:
  - format: Response format (json or markdown)

Returns all post types including posts, pages, and custom types.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const types = await client.listPostTypes();
        return formatResponse(types, format, 'post_types');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_get_post_type',
    `Get details about a specific post type.

Args:
  - postType: Post type slug (e.g., 'post', 'page') (required)
  - format: Response format

Returns post type details including labels and capabilities.`,
    {
      postType: z.string().describe('Post type slug'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ postType, format }) => {
      try {
        const type = await client.getPostType(postType);
        return formatResponse(type, format, 'post_type');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Post Statuses
  // ===========================================================================

  server.tool(
    'wordpress_list_post_statuses',
    `List all available post statuses.

Args:
  - format: Response format (json or markdown)

Returns all statuses (publish, draft, pending, private, etc.).`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const statuses = await client.listPostStatuses();
        return formatResponse(statuses, format, 'post_statuses');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_get_post_status',
    `Get details about a specific post status.

Args:
  - status: Status slug (e.g., 'publish', 'draft') (required)
  - format: Response format

Returns status details.`,
    {
      status: z.string().describe('Status slug'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ status, format }) => {
      try {
        const result = await client.getPostStatus(status);
        return formatResponse(result, format, 'post_status');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Search
  // ===========================================================================

  server.tool(
    'wordpress_search',
    `Search across WordPress content.

Args:
  - search: Search query string (required)
  - perPage: Results per page (1-100, default: 10)
  - page: Page number (default: 1)
  - type: Object type to search (post, term, post-format)
  - subtype: Specific subtype (post, page, category, post_tag)
  - format: Response format

Returns search results with titles and URLs.`,
    {
      search: z.string().describe('Search query'),
      perPage: z.number().int().min(1).max(100).default(10),
      page: z.number().int().min(1).default(1),
      type: z.enum(['post', 'term', 'post-format']).optional(),
      subtype: z.string().optional().describe('Specific subtype'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ search, perPage, page, type, subtype, format }) => {
      try {
        const results = await client.search({
          search,
          perPage,
          page,
          type,
          subtype,
        });
        return formatResponse(results, format, 'search_results');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
