/**
 * Plugin Tools
 *
 * MCP tools for WordPress plugin management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WordPressClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all plugin-related tools
 */
export function registerPluginTools(server: McpServer, client: WordPressClient): void {
  // ===========================================================================
  // List Plugins
  // ===========================================================================
  server.tool(
    'wordpress_list_plugins',
    `List installed plugins.

Args:
  - status: Filter by status (active, inactive)
  - search: Search query string
  - format: Response format (json or markdown)

Returns list of installed plugins with status and version.`,
    {
      status: z.enum(['active', 'inactive']).optional().describe('Filter by status'),
      search: z.string().optional().describe('Search query'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ status, search, format }) => {
      try {
        const plugins = await client.listPlugins({ status, search });
        return formatResponse({ items: plugins, count: plugins.length, total: plugins.length, totalPages: 1, hasMore: false }, format, 'plugins');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Plugin
  // ===========================================================================
  server.tool(
    'wordpress_get_plugin',
    `Get details about a specific plugin.

Args:
  - plugin: Plugin file path (e.g., 'akismet/akismet.php') (required)
  - format: Response format

Returns plugin details including version and description.`,
    {
      plugin: z.string().describe('Plugin file path'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ plugin, format }) => {
      try {
        const result = await client.getPlugin(plugin);
        return formatResponse(result, format, 'plugin');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Activate Plugin
  // ===========================================================================
  server.tool(
    'wordpress_activate_plugin',
    `Activate an installed plugin.

Args:
  - plugin: Plugin file path (e.g., 'akismet/akismet.php') (required)

Returns the activated plugin.`,
    {
      plugin: z.string().describe('Plugin file path'),
    },
    async ({ plugin }) => {
      try {
        const result = await client.activatePlugin(plugin);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Plugin activated', plugin: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Deactivate Plugin
  // ===========================================================================
  server.tool(
    'wordpress_deactivate_plugin',
    `Deactivate an active plugin.

Args:
  - plugin: Plugin file path (e.g., 'akismet/akismet.php') (required)

Returns the deactivated plugin.`,
    {
      plugin: z.string().describe('Plugin file path'),
    },
    async ({ plugin }) => {
      try {
        const result = await client.deactivatePlugin(plugin);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Plugin deactivated', plugin: result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Plugin
  // ===========================================================================
  server.tool(
    'wordpress_delete_plugin',
    `Delete a plugin. The plugin must be deactivated first.

Args:
  - plugin: Plugin file path (e.g., 'akismet/akismet.php') (required)

Returns confirmation of deletion.`,
    {
      plugin: z.string().describe('Plugin file path'),
    },
    async ({ plugin }) => {
      try {
        const result = await client.deletePlugin(plugin);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Plugin deleted', ...result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
