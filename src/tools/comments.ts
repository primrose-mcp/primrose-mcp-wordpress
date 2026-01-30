/**
 * Comment Tools
 *
 * MCP tools for WordPress comment management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WordPressClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all comment-related tools
 */
export function registerCommentTools(server: McpServer, client: WordPressClient): void {
  // ===========================================================================
  // List Comments
  // ===========================================================================
  server.tool(
    'wordpress_list_comments',
    `List comments from WordPress.

Args:
  - perPage: Number of comments to return (1-100, default: 10)
  - page: Page number (default: 1)
  - search: Search query string
  - post: Filter by post ID
  - parent: Filter by parent comment ID
  - author: Filter by author user ID
  - status: Filter by status (approved, hold, spam, trash, all)
  - type: Comment type
  - orderby: Sort field (date, id, parent)
  - order: Sort order (asc, desc)
  - format: Response format (json or markdown)

Returns paginated list of comments.`,
    {
      perPage: z.number().int().min(1).max(100).default(10),
      page: z.number().int().min(1).default(1),
      search: z.string().optional(),
      post: z.number().optional().describe('Filter by post ID'),
      parent: z.number().optional().describe('Filter by parent comment'),
      author: z.number().optional(),
      status: z.string().optional().describe('approved, hold, spam, trash'),
      type: z.string().optional(),
      orderby: z.string().optional(),
      order: z.enum(['asc', 'desc']).optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ perPage, page, search, post, parent, author, status, type, orderby, order, format }) => {
      try {
        const result = await client.listComments({
          perPage,
          page,
          search,
          post,
          parent,
          author,
          status,
          type,
          orderby,
          order,
        });
        return formatResponse(result, format, 'comments');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Comment
  // ===========================================================================
  server.tool(
    'wordpress_get_comment',
    `Get a single comment by ID.

Args:
  - commentId: The comment ID (required)
  - format: Response format (json or markdown)

Returns the comment with all fields.`,
    {
      commentId: z.number().describe('Comment ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ commentId, format }) => {
      try {
        const comment = await client.getComment(commentId);
        return formatResponse(comment, format, 'comment');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Comment
  // ===========================================================================
  server.tool(
    'wordpress_create_comment',
    `Create a new comment on a post.

Args:
  - post: Post ID to comment on (required)
  - content: Comment content (required)
  - parent: Parent comment ID for replies
  - author: Author user ID (for logged-in users)
  - authorName: Author name (for anonymous comments)
  - authorEmail: Author email (for anonymous comments)
  - authorUrl: Author website URL
  - status: Comment status (approved, hold)

Returns the created comment.`,
    {
      post: z.number().describe('Post ID to comment on'),
      content: z.string().describe('Comment content'),
      parent: z.number().optional().describe('Parent comment for replies'),
      author: z.number().optional().describe('Author user ID'),
      authorName: z.string().optional().describe('Author name (anonymous)'),
      authorEmail: z.string().email().optional().describe('Author email'),
      authorUrl: z.string().url().optional().describe('Author URL'),
      status: z.enum(['approved', 'hold']).optional(),
    },
    async ({ post, content, parent, author, authorName, authorEmail, authorUrl, status }) => {
      try {
        const comment = await client.createComment({
          post,
          content,
          parent,
          author,
          author_name: authorName,
          author_email: authorEmail,
          author_url: authorUrl,
          status,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Comment created', comment }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Comment
  // ===========================================================================
  server.tool(
    'wordpress_update_comment',
    `Update an existing comment.

Args:
  - commentId: Comment ID to update (required)
  - content: New comment content
  - status: New status (approved, hold, spam, trash)
  - authorName: New author name
  - authorEmail: New author email
  - authorUrl: New author URL

Returns the updated comment.`,
    {
      commentId: z.number().describe('Comment ID to update'),
      content: z.string().optional(),
      status: z.enum(['approved', 'hold', 'spam', 'trash']).optional(),
      authorName: z.string().optional(),
      authorEmail: z.string().email().optional(),
      authorUrl: z.string().url().optional(),
    },
    async ({ commentId, content, status, authorName, authorEmail, authorUrl }) => {
      try {
        const comment = await client.updateComment(commentId, {
          content,
          status,
          author_name: authorName,
          author_email: authorEmail,
          author_url: authorUrl,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Comment updated', comment }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Comment
  // ===========================================================================
  server.tool(
    'wordpress_delete_comment',
    `Delete a comment.

Args:
  - commentId: Comment ID to delete (required)
  - force: Bypass trash and permanently delete (default: false)

Returns confirmation of deletion.`,
    {
      commentId: z.number().describe('Comment ID to delete'),
      force: z.boolean().default(false).describe('Permanently delete'),
    },
    async ({ commentId, force }) => {
      try {
        const result = await client.deleteComment(commentId, force);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: force ? 'Comment permanently deleted' : 'Comment moved to trash',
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
  // Approve Comment
  // ===========================================================================
  server.tool(
    'wordpress_approve_comment',
    `Approve a pending comment.

Args:
  - commentId: Comment ID to approve (required)

Returns the approved comment.`,
    {
      commentId: z.number().describe('Comment ID to approve'),
    },
    async ({ commentId }) => {
      try {
        const comment = await client.updateComment(commentId, { status: 'approved' });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Comment approved', comment }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Spam Comment
  // ===========================================================================
  server.tool(
    'wordpress_spam_comment',
    `Mark a comment as spam.

Args:
  - commentId: Comment ID to mark as spam (required)

Returns the updated comment.`,
    {
      commentId: z.number().describe('Comment ID to mark as spam'),
    },
    async ({ commentId }) => {
      try {
        const comment = await client.updateComment(commentId, { status: 'spam' });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Comment marked as spam', comment }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
