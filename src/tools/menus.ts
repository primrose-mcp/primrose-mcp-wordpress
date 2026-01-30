/**
 * Menu Tools
 *
 * MCP tools for WordPress menu and navigation management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WordPressClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all menu-related tools
 */
export function registerMenuTools(server: McpServer, client: WordPressClient): void {
  // ===========================================================================
  // Menus
  // ===========================================================================

  server.tool(
    'wordpress_list_menus',
    `List navigation menus.

Args:
  - format: Response format (json or markdown)

Returns list of registered menus with their locations.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const menus = await client.listMenus();
        return formatResponse(menus, format, 'menus');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_get_menu',
    `Get a specific menu by ID.

Args:
  - menuId: The menu ID (required)
  - format: Response format

Returns the menu with locations.`,
    {
      menuId: z.number().describe('Menu ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ menuId, format }) => {
      try {
        const menu = await client.getMenu(menuId);
        return formatResponse(menu, format, 'menu');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Menu Items
  // ===========================================================================

  server.tool(
    'wordpress_list_menu_items',
    `List items in a menu.

Args:
  - menuId: The menu ID (required)
  - format: Response format

Returns list of menu items with hierarchy.`,
    {
      menuId: z.number().describe('Menu ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ menuId, format }) => {
      try {
        const items = await client.listMenuItems(menuId);
        return formatResponse(items, format, 'menu_items');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_get_menu_item',
    `Get a specific menu item by ID.

Args:
  - menuItemId: The menu item ID (required)
  - format: Response format

Returns the menu item with details.`,
    {
      menuItemId: z.number().describe('Menu item ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ menuItemId, format }) => {
      try {
        const item = await client.getMenuItem(menuItemId);
        return formatResponse(item, format, 'menu_item');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
