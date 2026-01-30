/**
 * Post Tools
 *
 * MCP tools for WordPress post management including revisions and autosaves.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WordPressClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all post-related tools
 */
export function registerPostTools(server: McpServer, client: WordPressClient): void {
  // ===========================================================================
  // List Posts
  // ===========================================================================
  server.tool(
    'wordpress_list_posts',
    `List posts from WordPress with filtering and pagination.

Args:
  - perPage: Number of posts to return (1-100, default: 10)
  - page: Page number (default: 1)
  - search: Search query string
  - status: Filter by status (publish, draft, pending, private, future, trash)
  - author: Filter by author ID
  - categories: Filter by category IDs (comma-separated)
  - tags: Filter by tag IDs (comma-separated)
  - orderby: Sort field (date, title, id, modified, author, relevance)
  - order: Sort order (asc, desc)
  - format: Response format (json or markdown)

Returns paginated list of posts with metadata.`,
    {
      perPage: z.number().int().min(1).max(100).default(10).describe('Number of posts per page'),
      page: z.number().int().min(1).default(1).describe('Page number'),
      search: z.string().optional().describe('Search query'),
      status: z.string().optional().describe('Filter by status'),
      author: z.number().optional().describe('Filter by author ID'),
      categories: z.string().optional().describe('Category IDs (comma-separated)'),
      tags: z.string().optional().describe('Tag IDs (comma-separated)'),
      orderby: z.string().optional().describe('Sort field'),
      order: z.enum(['asc', 'desc']).optional().describe('Sort order'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ perPage, page, search, status, author, categories, tags, orderby, order, format }) => {
      try {
        const result = await client.listPosts({
          perPage,
          page,
          search,
          status,
          author,
          categories: categories ? categories.split(',').map(Number) : undefined,
          tags: tags ? tags.split(',').map(Number) : undefined,
          orderby,
          order,
        });
        return formatResponse(result, format, 'posts');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Post
  // ===========================================================================
  server.tool(
    'wordpress_get_post',
    `Get a single post by ID.

Args:
  - postId: The post ID (required)
  - format: Response format (json or markdown)

Returns the post with all fields including content.`,
    {
      postId: z.number().describe('Post ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ postId, format }) => {
      try {
        const post = await client.getPost(postId);
        return formatResponse(post, format, 'post');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Post
  // ===========================================================================
  server.tool(
    'wordpress_create_post',
    `Create a new post in WordPress.

Args:
  - title: Post title (required)
  - content: Post content in HTML (required)
  - status: Post status (publish, draft, pending, private, future)
  - excerpt: Post excerpt
  - author: Author user ID
  - categories: Category IDs (array of numbers)
  - tags: Tag IDs (array of numbers)
  - featuredMedia: Featured image media ID
  - format: Post format (standard, aside, chat, gallery, link, image, quote, status, video, audio)
  - sticky: Whether the post is sticky
  - commentStatus: Comment status (open, closed)
  - slug: URL slug

Returns the created post.`,
    {
      title: z.string().describe('Post title'),
      content: z.string().describe('Post content (HTML)'),
      status: z.enum(['publish', 'draft', 'pending', 'private', 'future']).optional().describe('Post status'),
      excerpt: z.string().optional().describe('Post excerpt'),
      author: z.number().optional().describe('Author user ID'),
      categories: z.array(z.number()).optional().describe('Category IDs'),
      tags: z.array(z.number()).optional().describe('Tag IDs'),
      featuredMedia: z.number().optional().describe('Featured image media ID'),
      format: z.enum(['standard', 'aside', 'chat', 'gallery', 'link', 'image', 'quote', 'status', 'video', 'audio']).optional().describe('Post format'),
      sticky: z.boolean().optional().describe('Sticky post'),
      commentStatus: z.enum(['open', 'closed']).optional().describe('Comment status'),
      slug: z.string().optional().describe('URL slug'),
    },
    async (input) => {
      try {
        const post = await client.createPost({
          title: input.title,
          content: input.content,
          status: input.status,
          excerpt: input.excerpt,
          author: input.author,
          categories: input.categories,
          tags: input.tags,
          featured_media: input.featuredMedia,
          format: input.format,
          sticky: input.sticky,
          comment_status: input.commentStatus,
          slug: input.slug,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Post created', post }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Post
  // ===========================================================================
  server.tool(
    'wordpress_update_post',
    `Update an existing post.

Args:
  - postId: Post ID to update (required)
  - title: New title
  - content: New content (HTML)
  - status: New status
  - excerpt: New excerpt
  - author: New author ID
  - categories: New category IDs
  - tags: New tag IDs
  - featuredMedia: New featured image ID
  - sticky: Sticky status
  - commentStatus: Comment status

Returns the updated post.`,
    {
      postId: z.number().describe('Post ID to update'),
      title: z.string().optional(),
      content: z.string().optional(),
      status: z.enum(['publish', 'draft', 'pending', 'private', 'future', 'trash']).optional(),
      excerpt: z.string().optional(),
      author: z.number().optional(),
      categories: z.array(z.number()).optional(),
      tags: z.array(z.number()).optional(),
      featuredMedia: z.number().optional(),
      sticky: z.boolean().optional(),
      commentStatus: z.enum(['open', 'closed']).optional(),
    },
    async ({ postId, ...input }) => {
      try {
        const post = await client.updatePost(postId, {
          title: input.title,
          content: input.content,
          status: input.status,
          excerpt: input.excerpt,
          author: input.author,
          categories: input.categories,
          tags: input.tags,
          featured_media: input.featuredMedia,
          sticky: input.sticky,
          comment_status: input.commentStatus,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Post updated', post }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Post
  // ===========================================================================
  server.tool(
    'wordpress_delete_post',
    `Delete a post.

Args:
  - postId: Post ID to delete (required)
  - force: Bypass trash and permanently delete (default: false)

Returns confirmation of deletion.`,
    {
      postId: z.number().describe('Post ID to delete'),
      force: z.boolean().default(false).describe('Permanently delete (bypass trash)'),
    },
    async ({ postId, force }) => {
      try {
        const result = await client.deletePost(postId, force);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: force ? 'Post permanently deleted' : 'Post moved to trash',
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
  // List Post Revisions
  // ===========================================================================
  server.tool(
    'wordpress_list_post_revisions',
    `List revisions for a specific post.

Args:
  - postId: Parent post ID (required)
  - perPage: Number of revisions per page
  - page: Page number
  - format: Response format

Returns list of post revisions.`,
    {
      postId: z.number().describe('Parent post ID'),
      perPage: z.number().int().min(1).max(100).default(10),
      page: z.number().int().min(1).default(1),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ postId, perPage, page, format }) => {
      try {
        const result = await client.listPostRevisions(postId, { perPage, page });
        return formatResponse(result, format, 'revisions');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Post Revision
  // ===========================================================================
  server.tool(
    'wordpress_get_post_revision',
    `Get a specific post revision.

Args:
  - postId: Parent post ID (required)
  - revisionId: Revision ID (required)
  - format: Response format

Returns the revision with content.`,
    {
      postId: z.number().describe('Parent post ID'),
      revisionId: z.number().describe('Revision ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ postId, revisionId, format }) => {
      try {
        const revision = await client.getPostRevision(postId, revisionId);
        return formatResponse(revision, format, 'revision');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Post Revision
  // ===========================================================================
  server.tool(
    'wordpress_delete_post_revision',
    `Delete a post revision.

Args:
  - postId: Parent post ID (required)
  - revisionId: Revision ID to delete (required)

Returns confirmation of deletion.`,
    {
      postId: z.number().describe('Parent post ID'),
      revisionId: z.number().describe('Revision ID to delete'),
    },
    async ({ postId, revisionId }) => {
      try {
        const result = await client.deletePostRevision(postId, revisionId);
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
  // List Post Autosaves
  // ===========================================================================
  server.tool(
    'wordpress_list_post_autosaves',
    `List autosaves for a specific post.

Args:
  - postId: Parent post ID (required)
  - format: Response format

Returns list of autosaves.`,
    {
      postId: z.number().describe('Parent post ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ postId, format }) => {
      try {
        const autosaves = await client.listPostAutosaves(postId);
        return formatResponse(autosaves, format, 'autosaves');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Post Autosave
  // ===========================================================================
  server.tool(
    'wordpress_create_post_autosave',
    `Create an autosave for a post.

Args:
  - postId: Parent post ID (required)
  - title: Title content (required)
  - content: Content to autosave (required)
  - excerpt: Excerpt content

Returns the created autosave.`,
    {
      postId: z.number().describe('Parent post ID'),
      title: z.string().describe('Title'),
      content: z.string().describe('Content'),
      excerpt: z.string().optional(),
    },
    async ({ postId, title, content, excerpt }) => {
      try {
        const autosave = await client.createPostAutosave(postId, { title, content, excerpt });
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
