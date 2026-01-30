/**
 * Block Tools
 *
 * MCP tools for WordPress reusable blocks and block types.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WordPressClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all block-related tools
 */
export function registerBlockTools(server: McpServer, client: WordPressClient): void {
  // ===========================================================================
  // Reusable Blocks
  // ===========================================================================

  server.tool(
    'wordpress_list_blocks',
    `List reusable blocks (patterns).

Args:
  - perPage: Number of blocks to return (1-100, default: 10)
  - page: Page number (default: 1)
  - search: Search query string
  - status: Filter by status (publish, draft, pending, private)
  - orderby: Sort field (date, title, id, modified)
  - order: Sort order (asc, desc)
  - format: Response format (json or markdown)

Returns paginated list of reusable blocks.`,
    {
      perPage: z.number().int().min(1).max(100).default(10),
      page: z.number().int().min(1).default(1),
      search: z.string().optional(),
      status: z.string().optional(),
      orderby: z.string().optional(),
      order: z.enum(['asc', 'desc']).optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ perPage, page, search, status, orderby, order, format }) => {
      try {
        const result = await client.listBlocks({
          perPage,
          page,
          search,
          orderby,
          order,
        });
        return formatResponse(result, format, 'blocks');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_get_block',
    `Get a single reusable block by ID.

Args:
  - blockId: The block ID (required)
  - format: Response format

Returns the block with content.`,
    {
      blockId: z.number().describe('Block ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ blockId, format }) => {
      try {
        const block = await client.getBlock(blockId);
        return formatResponse(block, format, 'block');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_create_block',
    `Create a new reusable block.

Args:
  - title: Block title (required)
  - content: Block content in block markup (required)
  - status: Block status (publish, draft)
  - slug: URL slug

Returns the created block.`,
    {
      title: z.string().describe('Block title'),
      content: z.string().describe('Block content'),
      status: z.enum(['publish', 'draft', 'pending', 'private']).optional(),
      slug: z.string().optional(),
    },
    async ({ title, content, status, slug }) => {
      try {
        const block = await client.createBlock({ title, content, status, slug });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Block created', block }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_update_block',
    `Update an existing reusable block.

Args:
  - blockId: Block ID to update (required)
  - title: New title
  - content: New content
  - status: New status
  - slug: New slug

Returns the updated block.`,
    {
      blockId: z.number().describe('Block ID'),
      title: z.string().optional(),
      content: z.string().optional(),
      status: z.enum(['publish', 'draft', 'pending', 'private', 'trash']).optional(),
      slug: z.string().optional(),
    },
    async ({ blockId, ...input }) => {
      try {
        const block = await client.updateBlock(blockId, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Block updated', block }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_delete_block',
    `Delete a reusable block.

Args:
  - blockId: Block ID to delete (required)
  - force: Permanently delete (default: false)

Returns confirmation of deletion.`,
    {
      blockId: z.number().describe('Block ID'),
      force: z.boolean().default(false),
    },
    async ({ blockId, force }) => {
      try {
        const result = await client.deleteBlock(blockId, force);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: force ? 'Block permanently deleted' : 'Block moved to trash',
                ...result,
              }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Block Types
  // ===========================================================================

  server.tool(
    'wordpress_list_block_types',
    `List all registered block types.

Args:
  - namespace: Filter by namespace (e.g., 'core', 'woocommerce')
  - format: Response format

Returns list of block types with their attributes and settings.`,
    {
      namespace: z.string().optional().describe('Filter by namespace'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ namespace, format }) => {
      try {
        const blockTypes = await client.listBlockTypes(namespace);
        return formatResponse(blockTypes, format, 'block_types');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_get_block_type',
    `Get details about a specific block type.

Args:
  - namespace: Block namespace (e.g., 'core') (required)
  - name: Block name (e.g., 'paragraph') (required)
  - format: Response format

Returns block type details including attributes and supports.`,
    {
      namespace: z.string().describe('Block namespace'),
      name: z.string().describe('Block name'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ namespace, name, format }) => {
      try {
        const blockType = await client.getBlockType(namespace, name);
        return formatResponse(blockType, format, 'block_type');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
