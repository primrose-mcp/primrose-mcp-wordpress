/**
 * Theme Tools
 *
 * MCP tools for WordPress theme management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WordPressClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all theme-related tools
 */
export function registerThemeTools(server: McpServer, client: WordPressClient): void {
  // ===========================================================================
  // List Themes
  // ===========================================================================
  server.tool(
    'wordpress_list_themes',
    `List installed themes.

Args:
  - status: Filter by status (active, inactive)
  - format: Response format (json or markdown)

Returns list of installed themes with status and version.`,
    {
      status: z.enum(['active', 'inactive']).optional().describe('Filter by status'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ status, format }) => {
      try {
        const themes = await client.listThemes(status);
        return formatResponse({ items: themes, count: themes.length, total: themes.length, totalPages: 1, hasMore: false }, format, 'themes');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Theme
  // ===========================================================================
  server.tool(
    'wordpress_get_theme',
    `Get details about a specific theme.

Args:
  - stylesheet: Theme stylesheet/slug (required)
  - format: Response format

Returns theme details including version, author, and features.`,
    {
      stylesheet: z.string().describe('Theme stylesheet'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ stylesheet, format }) => {
      try {
        const theme = await client.getTheme(stylesheet);
        return formatResponse(theme, format, 'theme');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Active Theme
  // ===========================================================================
  server.tool(
    'wordpress_get_active_theme',
    `Get the currently active theme.

Args:
  - format: Response format

Returns the active theme details.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const themes = await client.listThemes('active');
        if (themes.length === 0) {
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify({ error: 'No active theme found' }, null, 2),
              },
            ],
            isError: true,
          };
        }
        return formatResponse(themes[0], format, 'theme');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
