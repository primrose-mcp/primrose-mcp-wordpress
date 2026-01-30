/**
 * Widget Tools
 *
 * MCP tools for WordPress widget and sidebar management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WordPressClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all widget-related tools
 */
export function registerWidgetTools(server: McpServer, client: WordPressClient): void {
  // ===========================================================================
  // Widgets
  // ===========================================================================

  server.tool(
    'wordpress_list_widgets',
    `List widgets.

Args:
  - sidebar: Filter by sidebar ID
  - format: Response format (json or markdown)

Returns list of widgets with their configuration.`,
    {
      sidebar: z.string().optional().describe('Sidebar ID filter'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ sidebar, format }) => {
      try {
        const widgets = await client.listWidgets(sidebar);
        return formatResponse(widgets, format, 'widgets');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_get_widget',
    `Get a specific widget by ID.

Args:
  - widgetId: The widget ID (required)
  - format: Response format

Returns the widget with configuration.`,
    {
      widgetId: z.string().describe('Widget ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ widgetId, format }) => {
      try {
        const widget = await client.getWidget(widgetId);
        return formatResponse(widget, format, 'widget');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Widget Types
  // ===========================================================================

  server.tool(
    'wordpress_list_widget_types',
    `List available widget types.

Args:
  - format: Response format (json or markdown)

Returns list of registered widget types.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const types = await client.listWidgetTypes();
        return formatResponse(types, format, 'widget_types');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Sidebars
  // ===========================================================================

  server.tool(
    'wordpress_list_sidebars',
    `List registered sidebars (widget areas).

Args:
  - format: Response format (json or markdown)

Returns list of sidebars with their status and widgets.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const sidebars = await client.listSidebars();
        return formatResponse(sidebars, format, 'sidebars');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_get_sidebar',
    `Get a specific sidebar by ID.

Args:
  - sidebarId: The sidebar ID (required)
  - format: Response format

Returns the sidebar with widgets list.`,
    {
      sidebarId: z.string().describe('Sidebar ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ sidebarId, format }) => {
      try {
        const sidebar = await client.getSidebar(sidebarId);
        return formatResponse(sidebar, format, 'sidebar');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
