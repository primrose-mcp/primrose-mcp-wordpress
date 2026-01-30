/**
 * Media Tools
 *
 * MCP tools for WordPress media management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WordPressClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all media-related tools
 */
export function registerMediaTools(server: McpServer, client: WordPressClient): void {
  // ===========================================================================
  // List Media
  // ===========================================================================
  server.tool(
    'wordpress_list_media',
    `List media items from WordPress media library.

Args:
  - perPage: Number of items to return (1-100, default: 10)
  - page: Page number (default: 1)
  - search: Search query string
  - mediaType: Filter by type (image, video, text, application, audio)
  - mimeType: Filter by MIME type (e.g., image/jpeg)
  - author: Filter by author ID
  - parent: Filter by parent post ID
  - orderby: Sort field (date, title, id, modified, author)
  - order: Sort order (asc, desc)
  - format: Response format (json or markdown)

Returns paginated list of media items.`,
    {
      perPage: z.number().int().min(1).max(100).default(10),
      page: z.number().int().min(1).default(1),
      search: z.string().optional(),
      mediaType: z.enum(['image', 'video', 'text', 'application', 'audio']).optional(),
      mimeType: z.string().optional().describe('MIME type filter'),
      author: z.number().optional(),
      parent: z.number().optional().describe('Parent post ID'),
      orderby: z.string().optional(),
      order: z.enum(['asc', 'desc']).optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ perPage, page, search, mediaType, mimeType, author, parent, orderby, order, format }) => {
      try {
        const result = await client.listMedia({
          perPage,
          page,
          search,
          mediaType,
          mimeType,
          author,
          parent,
          orderby,
          order,
        });
        return formatResponse(result, format, 'media');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Media
  // ===========================================================================
  server.tool(
    'wordpress_get_media',
    `Get a single media item by ID.

Args:
  - mediaId: The media ID (required)
  - format: Response format (json or markdown)

Returns the media item with details including source URL and sizes.`,
    {
      mediaId: z.number().describe('Media ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ mediaId, format }) => {
      try {
        const media = await client.getMedia(mediaId);
        return formatResponse(media, format, 'media');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Upload Media
  // ===========================================================================
  server.tool(
    'wordpress_upload_media',
    `Upload a media file to WordPress from a URL.

Args:
  - fileUrl: URL of the file to upload (required)
  - filename: Filename for the uploaded file (required)
  - title: Media title
  - altText: Alternative text for images
  - caption: Media caption
  - description: Media description
  - post: Parent post ID to attach media to

Returns the created media item with source URL.`,
    {
      fileUrl: z.string().url().describe('URL of the file to upload'),
      filename: z.string().describe('Filename for the uploaded file'),
      title: z.string().optional(),
      altText: z.string().optional().describe('Alt text for images'),
      caption: z.string().optional(),
      description: z.string().optional(),
      post: z.number().optional().describe('Parent post ID'),
    },
    async ({ fileUrl, filename, title, altText, caption, description, post }) => {
      try {
        const media = await client.uploadMedia(fileUrl, filename, {
          title,
          alt_text: altText,
          caption,
          description,
          post,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: 'Media uploaded successfully',
                media: {
                  id: media.id,
                  title: media.title.rendered,
                  source_url: media.source_url,
                  media_type: media.media_type,
                  mime_type: media.mime_type,
                },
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
  // Update Media
  // ===========================================================================
  server.tool(
    'wordpress_update_media',
    `Update media item metadata.

Args:
  - mediaId: Media ID to update (required)
  - title: New title
  - altText: New alt text
  - caption: New caption
  - description: New description
  - post: New parent post ID

Returns the updated media item.`,
    {
      mediaId: z.number().describe('Media ID to update'),
      title: z.string().optional(),
      altText: z.string().optional(),
      caption: z.string().optional(),
      description: z.string().optional(),
      post: z.number().optional(),
    },
    async ({ mediaId, title, altText, caption, description, post }) => {
      try {
        const media = await client.updateMedia(mediaId, {
          title,
          alt_text: altText,
          caption,
          description,
          post,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Media updated', media }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Media
  // ===========================================================================
  server.tool(
    'wordpress_delete_media',
    `Delete a media item.

Args:
  - mediaId: Media ID to delete (required)
  - force: Permanently delete (default: true, media doesn't support trash)

Returns confirmation of deletion.`,
    {
      mediaId: z.number().describe('Media ID to delete'),
      force: z.boolean().default(true).describe('Permanently delete'),
    },
    async ({ mediaId, force }) => {
      try {
        const result = await client.deleteMedia(mediaId, force);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Media deleted', ...result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
