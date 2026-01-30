/**
 * WordPress MCP Server - Main Entry Point
 *
 * This file sets up the MCP server using Cloudflare's Agents SDK.
 * It supports both stateless (McpServer) and stateful (McpAgent) modes.
 *
 * MULTI-TENANT ARCHITECTURE:
 * Tenant credentials (WordPress site URL, username, app password) are parsed
 * from request headers, allowing a single server to serve multiple WordPress sites.
 *
 * Required Headers:
 * - X-WordPress-Site-URL: WordPress site URL (e.g., https://example.com)
 * - X-WordPress-Username: WordPress username
 * - X-WordPress-App-Password: WordPress application password
 *
 * Optional Headers:
 * - X-WordPress-API-Base: Override the default REST API base (/wp-json/wp/v2)
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { McpAgent } from 'agents/mcp';
import { createWordPressClient } from './client.js';
import {
  registerBlockTools,
  registerCommentTools,
  registerMediaTools,
  registerMenuTools,
  registerPageTools,
  registerPluginTools,
  registerPostTools,
  registerSettingsTools,
  registerTaxonomyTools,
  registerThemeTools,
  registerUserTools,
  registerWidgetTools,
} from './tools/index.js';
import {
  type Env,
  type TenantCredentials,
  parseTenantCredentials,
  validateCredentials,
} from './types/env.js';

// =============================================================================
// MCP Server Configuration
// =============================================================================

const SERVER_NAME = 'primrose-mcp-wordpress';
const SERVER_VERSION = '1.0.0';

// =============================================================================
// MCP Agent (Stateful - uses Durable Objects)
// =============================================================================

/**
 * McpAgent provides stateful MCP sessions backed by Durable Objects.
 *
 * NOTE: For multi-tenant deployments, use the stateless mode instead.
 */
export class WordPressMcpAgent extends McpAgent<Env> {
  server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  async init() {
    throw new Error(
      'Stateful mode (McpAgent) is not supported for multi-tenant deployments. ' +
        'Use the stateless /mcp endpoint with X-WordPress-* headers instead.'
    );
  }
}

// =============================================================================
// Stateless MCP Server (Recommended - no Durable Objects needed)
// =============================================================================

/**
 * Creates a stateless MCP server instance with tenant-specific credentials.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
function createStatelessServer(credentials: TenantCredentials): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  // Create client with tenant-specific credentials
  const client = createWordPressClient(credentials);

  // Register all tool groups
  registerPostTools(server, client);
  registerPageTools(server, client);
  registerMediaTools(server, client);
  registerCommentTools(server, client);
  registerTaxonomyTools(server, client);
  registerUserTools(server, client);
  registerSettingsTools(server, client);
  registerPluginTools(server, client);
  registerThemeTools(server, client);
  registerBlockTools(server, client);
  registerMenuTools(server, client);
  registerWidgetTools(server, client);

  // Test connection tool
  server.tool(
    'wordpress_test_connection',
    'Test the connection to the WordPress REST API and verify credentials.',
    {},
    async () => {
      try {
        const result = await client.testConnection();
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  return server;
}

// =============================================================================
// Worker Export
// =============================================================================

export default {
  /**
   * Main fetch handler for the Worker
   */
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Health check endpoint
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', server: SERVER_NAME }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // ==========================================================================
    // Stateless MCP with Streamable HTTP (Recommended for multi-tenant)
    // ==========================================================================
    if (url.pathname === '/mcp' && request.method === 'POST') {
      // Parse tenant credentials from request headers
      const credentials = parseTenantCredentials(request);

      // Validate credentials are present
      try {
        validateCredentials(credentials);
      } catch (error) {
        return new Response(
          JSON.stringify({
            error: 'Unauthorized',
            message: error instanceof Error ? error.message : 'Invalid credentials',
            required_headers: [
              'X-WordPress-Site-URL',
              'X-WordPress-Username',
              'X-WordPress-App-Password',
            ],
          }),
          {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }

      // Create server with tenant-specific credentials
      const server = createStatelessServer(credentials);

      // Import and use createMcpHandler for streamable HTTP
      const { createMcpHandler } = await import('agents/mcp');
      const handler = createMcpHandler(server);
      return handler(request, env, ctx);
    }

    // SSE endpoint for legacy clients
    if (url.pathname === '/sse') {
      return new Response('SSE endpoint requires Durable Objects. Enable in wrangler.jsonc.', {
        status: 501,
      });
    }

    // Default response
    return new Response(
      JSON.stringify({
        name: SERVER_NAME,
        version: SERVER_VERSION,
        description: 'WordPress MCP Server - Manage WordPress sites via Model Context Protocol',
        endpoints: {
          mcp: '/mcp (POST) - Streamable HTTP MCP endpoint',
          health: '/health - Health check',
        },
        authentication: {
          description: 'Pass WordPress credentials via request headers',
          required_headers: {
            'X-WordPress-Site-URL': 'WordPress site URL (e.g., https://example.com)',
            'X-WordPress-Username': 'WordPress username',
            'X-WordPress-App-Password': 'Application password (generate in WordPress user profile)',
          },
          optional_headers: {
            'X-WordPress-API-Base': 'Override REST API base path (default: /wp-json/wp/v2)',
          },
        },
        tools: {
          posts: 'CRUD operations for posts, revisions, and autosaves',
          pages: 'CRUD operations for pages, revisions, and autosaves',
          media: 'Upload, list, update, and delete media files',
          comments: 'Manage comments on posts',
          categories: 'Manage post categories',
          tags: 'Manage post tags',
          taxonomies: 'List and get taxonomy information',
          users: 'User management and application passwords',
          settings: 'Site settings, post types, and statuses',
          search: 'Search across all content',
          plugins: 'List, activate, deactivate, and delete plugins',
          themes: 'List and get theme information',
          blocks: 'Reusable blocks and block types',
          menus: 'Navigation menus and menu items',
          widgets: 'Widgets and sidebars',
        },
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  },
};
