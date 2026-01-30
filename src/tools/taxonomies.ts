/**
 * Taxonomy Tools
 *
 * MCP tools for WordPress categories, tags, and custom taxonomies.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WordPressClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all taxonomy-related tools
 */
export function registerTaxonomyTools(server: McpServer, client: WordPressClient): void {
  // ===========================================================================
  // Categories
  // ===========================================================================

  server.tool(
    'wordpress_list_categories',
    `List categories from WordPress.

Args:
  - perPage: Number of categories to return (1-100, default: 10)
  - page: Page number (default: 1)
  - search: Search query string
  - parent: Filter by parent category ID
  - hideEmpty: Hide categories with no posts
  - orderby: Sort field (id, name, slug, count, term_group)
  - order: Sort order (asc, desc)
  - format: Response format (json or markdown)

Returns paginated list of categories.`,
    {
      perPage: z.number().int().min(1).max(100).default(10),
      page: z.number().int().min(1).default(1),
      search: z.string().optional(),
      parent: z.number().optional(),
      hideEmpty: z.boolean().optional().describe('Hide empty categories'),
      orderby: z.string().optional(),
      order: z.enum(['asc', 'desc']).optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ perPage, page, search, parent, hideEmpty, orderby, order, format }) => {
      try {
        const result = await client.listCategories({
          perPage,
          page,
          search,
          parent,
          hideEmpty,
          orderby,
          order,
        });
        return formatResponse(result, format, 'categories');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_get_category',
    `Get a single category by ID.

Args:
  - categoryId: The category ID (required)
  - format: Response format

Returns the category with all fields.`,
    {
      categoryId: z.number().describe('Category ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ categoryId, format }) => {
      try {
        const category = await client.getCategory(categoryId);
        return formatResponse(category, format, 'category');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_create_category',
    `Create a new category.

Args:
  - name: Category name (required)
  - slug: URL slug (optional, auto-generated from name)
  - description: Category description
  - parent: Parent category ID for hierarchical categories

Returns the created category.`,
    {
      name: z.string().describe('Category name'),
      slug: z.string().optional(),
      description: z.string().optional(),
      parent: z.number().optional().describe('Parent category ID'),
    },
    async ({ name, slug, description, parent }) => {
      try {
        const category = await client.createCategory({
          name,
          slug,
          description,
          parent,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Category created', category }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_update_category',
    `Update an existing category.

Args:
  - categoryId: Category ID to update (required)
  - name: New name
  - slug: New slug
  - description: New description
  - parent: New parent category ID

Returns the updated category.`,
    {
      categoryId: z.number().describe('Category ID'),
      name: z.string().optional(),
      slug: z.string().optional(),
      description: z.string().optional(),
      parent: z.number().optional(),
    },
    async ({ categoryId, ...input }) => {
      try {
        const category = await client.updateCategory(categoryId, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Category updated', category }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_delete_category',
    `Delete a category.

Args:
  - categoryId: Category ID to delete (required)

Note: Posts in this category will be moved to the default category.`,
    {
      categoryId: z.number().describe('Category ID'),
    },
    async ({ categoryId }) => {
      try {
        const result = await client.deleteCategory(categoryId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Category deleted', ...result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Tags
  // ===========================================================================

  server.tool(
    'wordpress_list_tags',
    `List tags from WordPress.

Args:
  - perPage: Number of tags to return (1-100, default: 10)
  - page: Page number (default: 1)
  - search: Search query string
  - hideEmpty: Hide tags with no posts
  - orderby: Sort field (id, name, slug, count)
  - order: Sort order (asc, desc)
  - format: Response format (json or markdown)

Returns paginated list of tags.`,
    {
      perPage: z.number().int().min(1).max(100).default(10),
      page: z.number().int().min(1).default(1),
      search: z.string().optional(),
      hideEmpty: z.boolean().optional(),
      orderby: z.string().optional(),
      order: z.enum(['asc', 'desc']).optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ perPage, page, search, hideEmpty, orderby, order, format }) => {
      try {
        const result = await client.listTags({
          perPage,
          page,
          search,
          hideEmpty,
          orderby,
          order,
        });
        return formatResponse(result, format, 'tags');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_get_tag',
    `Get a single tag by ID.

Args:
  - tagId: The tag ID (required)
  - format: Response format

Returns the tag with all fields.`,
    {
      tagId: z.number().describe('Tag ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ tagId, format }) => {
      try {
        const tag = await client.getTag(tagId);
        return formatResponse(tag, format, 'tag');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_create_tag',
    `Create a new tag.

Args:
  - name: Tag name (required)
  - slug: URL slug (optional)
  - description: Tag description

Returns the created tag.`,
    {
      name: z.string().describe('Tag name'),
      slug: z.string().optional(),
      description: z.string().optional(),
    },
    async ({ name, slug, description }) => {
      try {
        const tag = await client.createTag({ name, slug, description });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Tag created', tag }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_update_tag',
    `Update an existing tag.

Args:
  - tagId: Tag ID to update (required)
  - name: New name
  - slug: New slug
  - description: New description

Returns the updated tag.`,
    {
      tagId: z.number().describe('Tag ID'),
      name: z.string().optional(),
      slug: z.string().optional(),
      description: z.string().optional(),
    },
    async ({ tagId, ...input }) => {
      try {
        const tag = await client.updateTag(tagId, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Tag updated', tag }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_delete_tag',
    `Delete a tag.

Args:
  - tagId: Tag ID to delete (required)

Returns confirmation of deletion.`,
    {
      tagId: z.number().describe('Tag ID'),
    },
    async ({ tagId }) => {
      try {
        const result = await client.deleteTag(tagId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Tag deleted', ...result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Taxonomies (Meta)
  // ===========================================================================

  server.tool(
    'wordpress_list_taxonomies',
    `List all registered taxonomies.

Args:
  - format: Response format (json or markdown)

Returns all taxonomies including categories, tags, and custom taxonomies.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const taxonomies = await client.listTaxonomies();
        return formatResponse(taxonomies, format, 'taxonomies');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_get_taxonomy',
    `Get details about a specific taxonomy.

Args:
  - taxonomy: Taxonomy slug (e.g., 'category', 'post_tag') (required)
  - format: Response format

Returns taxonomy details including labels and settings.`,
    {
      taxonomy: z.string().describe('Taxonomy slug'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ taxonomy, format }) => {
      try {
        const result = await client.getTaxonomy(taxonomy);
        return formatResponse(result, format, 'taxonomy');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
