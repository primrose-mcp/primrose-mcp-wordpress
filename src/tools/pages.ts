/**
 * Page Tools
 *
 * MCP tools for WordPress page management including revisions and autosaves.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WordPressClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all page-related tools
 */
export function registerPageTools(server: McpServer, client: WordPressClient): void {
  // ===========================================================================
  // List Pages
  // ===========================================================================
  server.tool(
    'wordpress_list_pages',
    `List pages from WordPress with filtering and pagination.

Args:
  - perPage: Number of pages to return (1-100, default: 10)
  - page: Page number (default: 1)
  - search: Search query string
  - status: Filter by status (publish, draft, pending, private, future, trash)
  - author: Filter by author ID
  - parent: Filter by parent page ID
  - menuOrder: Filter by menu order
  - orderby: Sort field (date, title, id, modified, author, parent, menu_order)
  - order: Sort order (asc, desc)
  - format: Response format (json or markdown)

Returns paginated list of pages.`,
    {
      perPage: z.number().int().min(1).max(100).default(10).describe('Number of pages per page'),
      page: z.number().int().min(1).default(1).describe('Page number'),
      search: z.string().optional().describe('Search query'),
      status: z.string().optional().describe('Filter by status'),
      author: z.number().optional().describe('Filter by author ID'),
      parent: z.number().optional().describe('Filter by parent page ID'),
      menuOrder: z.number().optional().describe('Filter by menu order'),
      orderby: z.string().optional().describe('Sort field'),
      order: z.enum(['asc', 'desc']).optional().describe('Sort order'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ perPage, page, search, status, author, parent, menuOrder, orderby, order, format }) => {
      try {
        const result = await client.listPages({
          perPage,
          page,
          search,
          status,
          author,
          parent,
          menuOrder,
          orderby,
          order,
        });
        return formatResponse(result, format, 'pages');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Page
  // ===========================================================================
  server.tool(
    'wordpress_get_page',
    `Get a single page by ID.

Args:
  - pageId: The page ID (required)
  - format: Response format (json or markdown)

Returns the page with all fields.`,
    {
      pageId: z.number().describe('Page ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ pageId, format }) => {
      try {
        const page = await client.getPage(pageId);
        return formatResponse(page, format, 'page');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Page
  // ===========================================================================
  server.tool(
    'wordpress_create_page',
    `Create a new page in WordPress.

Args:
  - title: Page title (required)
  - content: Page content in HTML (required)
  - status: Page status (publish, draft, pending, private, future)
  - excerpt: Page excerpt
  - author: Author user ID
  - parent: Parent page ID for hierarchical pages
  - menuOrder: Order in page menus
  - featuredMedia: Featured image media ID
  - commentStatus: Comment status (open, closed)
  - template: Page template slug
  - slug: URL slug

Returns the created page.`,
    {
      title: z.string().describe('Page title'),
      content: z.string().describe('Page content (HTML)'),
      status: z.enum(['publish', 'draft', 'pending', 'private', 'future']).optional(),
      excerpt: z.string().optional(),
      author: z.number().optional(),
      parent: z.number().optional().describe('Parent page ID'),
      menuOrder: z.number().optional().describe('Menu order'),
      featuredMedia: z.number().optional(),
      commentStatus: z.enum(['open', 'closed']).optional(),
      template: z.string().optional().describe('Page template'),
      slug: z.string().optional(),
    },
    async (input) => {
      try {
        const page = await client.createPage({
          title: input.title,
          content: input.content,
          status: input.status,
          excerpt: input.excerpt,
          author: input.author,
          parent: input.parent,
          menu_order: input.menuOrder,
          featured_media: input.featuredMedia,
          comment_status: input.commentStatus,
          template: input.template,
          slug: input.slug,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Page created', page }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Page
  // ===========================================================================
  server.tool(
    'wordpress_update_page',
    `Update an existing page.

Args:
  - pageId: Page ID to update (required)
  - title: New title
  - content: New content (HTML)
  - status: New status
  - excerpt: New excerpt
  - author: New author ID
  - parent: New parent page ID
  - menuOrder: New menu order
  - featuredMedia: New featured image ID
  - template: New page template

Returns the updated page.`,
    {
      pageId: z.number().describe('Page ID to update'),
      title: z.string().optional(),
      content: z.string().optional(),
      status: z.enum(['publish', 'draft', 'pending', 'private', 'future', 'trash']).optional(),
      excerpt: z.string().optional(),
      author: z.number().optional(),
      parent: z.number().optional(),
      menuOrder: z.number().optional(),
      featuredMedia: z.number().optional(),
      template: z.string().optional(),
    },
    async ({ pageId, ...input }) => {
      try {
        const page = await client.updatePage(pageId, {
          title: input.title,
          content: input.content,
          status: input.status,
          excerpt: input.excerpt,
          author: input.author,
          parent: input.parent,
          menu_order: input.menuOrder,
          featured_media: input.featuredMedia,
          template: input.template,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Page updated', page }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Page
  // ===========================================================================
  server.tool(
    'wordpress_delete_page',
    `Delete a page.

Args:
  - pageId: Page ID to delete (required)
  - force: Bypass trash and permanently delete (default: false)

Returns confirmation of deletion.`,
    {
      pageId: z.number().describe('Page ID to delete'),
      force: z.boolean().default(false).describe('Permanently delete'),
    },
    async ({ pageId, force }) => {
      try {
        const result = await client.deletePage(pageId, force);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: force ? 'Page permanently deleted' : 'Page moved to trash',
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
  // List Page Revisions
  // ===========================================================================
  server.tool(
    'wordpress_list_page_revisions',
    `List revisions for a specific page.

Args:
  - pageId: Parent page ID (required)
  - perPage: Number of revisions per page
  - page: Page number
  - format: Response format

Returns list of page revisions.`,
    {
      pageId: z.number().describe('Parent page ID'),
      perPage: z.number().int().min(1).max(100).default(10),
      page: z.number().int().min(1).default(1),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ pageId, perPage, page, format }) => {
      try {
        const result = await client.listPageRevisions(pageId, { perPage, page });
        return formatResponse(result, format, 'revisions');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Page Revision
  // ===========================================================================
  server.tool(
    'wordpress_get_page_revision',
    `Get a specific page revision.

Args:
  - pageId: Parent page ID (required)
  - revisionId: Revision ID (required)
  - format: Response format

Returns the revision.`,
    {
      pageId: z.number().describe('Parent page ID'),
      revisionId: z.number().describe('Revision ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ pageId, revisionId, format }) => {
      try {
        const revision = await client.getPageRevision(pageId, revisionId);
        return formatResponse(revision, format, 'revision');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Page Revision
  // ===========================================================================
  server.tool(
    'wordpress_delete_page_revision',
    `Delete a page revision.

Args:
  - pageId: Parent page ID (required)
  - revisionId: Revision ID to delete (required)

Returns confirmation.`,
    {
      pageId: z.number().describe('Parent page ID'),
      revisionId: z.number().describe('Revision ID'),
    },
    async ({ pageId, revisionId }) => {
      try {
        const result = await client.deletePageRevision(pageId, revisionId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Revision deleted', ...result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Page Autosaves
  // ===========================================================================
  server.tool(
    'wordpress_list_page_autosaves',
    `List autosaves for a specific page.

Args:
  - pageId: Parent page ID (required)
  - format: Response format

Returns list of autosaves.`,
    {
      pageId: z.number().describe('Parent page ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ pageId, format }) => {
      try {
        const autosaves = await client.listPageAutosaves(pageId);
        return formatResponse(autosaves, format, 'autosaves');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Page Autosave
  // ===========================================================================
  server.tool(
    'wordpress_create_page_autosave',
    `Create an autosave for a page.

Args:
  - pageId: Parent page ID (required)
  - title: Title content (required)
  - content: Content to autosave (required)
  - excerpt: Excerpt content

Returns the created autosave.`,
    {
      pageId: z.number().describe('Parent page ID'),
      title: z.string().describe('Title'),
      content: z.string().describe('Content'),
      excerpt: z.string().optional(),
    },
    async ({ pageId, title, content, excerpt }) => {
      try {
        const autosave = await client.createPageAutosave(pageId, { title, content, excerpt });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Autosave created', autosave }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
