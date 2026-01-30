/**
 * User Tools
 *
 * MCP tools for WordPress user management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WordPressClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all user-related tools
 */
export function registerUserTools(server: McpServer, client: WordPressClient): void {
  // ===========================================================================
  // List Users
  // ===========================================================================
  server.tool(
    'wordpress_list_users',
    `List users from WordPress.

Args:
  - perPage: Number of users to return (1-100, default: 10)
  - page: Page number (default: 1)
  - search: Search query string
  - roles: Filter by role(s) (comma-separated)
  - who: Filter authors ('authors' only)
  - orderby: Sort field (id, name, registered_date, email, url)
  - order: Sort order (asc, desc)
  - format: Response format (json or markdown)

Returns paginated list of users.`,
    {
      perPage: z.number().int().min(1).max(100).default(10),
      page: z.number().int().min(1).default(1),
      search: z.string().optional(),
      roles: z.string().optional().describe('Roles (comma-separated)'),
      who: z.enum(['authors']).optional().describe('Filter to authors only'),
      orderby: z.string().optional(),
      order: z.enum(['asc', 'desc']).optional(),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ perPage, page, search, roles, who, orderby, order, format }) => {
      try {
        const result = await client.listUsers({
          perPage,
          page,
          search,
          roles: roles ? roles.split(',') : undefined,
          who,
          orderby,
          order,
        });
        return formatResponse(result, format, 'users');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get User
  // ===========================================================================
  server.tool(
    'wordpress_get_user',
    `Get a single user by ID.

Args:
  - userId: The user ID (required)
  - format: Response format

Returns the user with all fields.`,
    {
      userId: z.number().describe('User ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ userId, format }) => {
      try {
        const user = await client.getUser(userId);
        return formatResponse(user, format, 'user');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Current User
  // ===========================================================================
  server.tool(
    'wordpress_get_current_user',
    `Get the currently authenticated user.

Args:
  - format: Response format

Returns the current user's profile.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const user = await client.getCurrentUser();
        return formatResponse(user, format, 'user');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create User
  // ===========================================================================
  server.tool(
    'wordpress_create_user',
    `Create a new user.

Args:
  - username: Username (required)
  - email: Email address (required)
  - password: Password (required)
  - name: Display name
  - firstName: First name
  - lastName: Last name
  - url: Website URL
  - description: Bio/description
  - locale: User locale
  - nickname: Nickname
  - roles: User roles (array)

Returns the created user.`,
    {
      username: z.string().describe('Username'),
      email: z.string().email().describe('Email'),
      password: z.string().describe('Password'),
      name: z.string().optional().describe('Display name'),
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      url: z.string().url().optional(),
      description: z.string().optional(),
      locale: z.string().optional(),
      nickname: z.string().optional(),
      roles: z.array(z.string()).optional().describe('User roles'),
    },
    async (input) => {
      try {
        const user = await client.createUser({
          username: input.username,
          email: input.email,
          password: input.password,
          name: input.name,
          first_name: input.firstName,
          last_name: input.lastName,
          url: input.url,
          description: input.description,
          locale: input.locale,
          nickname: input.nickname,
          roles: input.roles,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'User created', user }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update User
  // ===========================================================================
  server.tool(
    'wordpress_update_user',
    `Update an existing user.

Args:
  - userId: User ID to update (required)
  - email: New email
  - password: New password
  - name: New display name
  - firstName: New first name
  - lastName: New last name
  - url: New website URL
  - description: New bio
  - locale: New locale
  - nickname: New nickname
  - roles: New roles

Returns the updated user.`,
    {
      userId: z.number().describe('User ID'),
      email: z.string().email().optional(),
      password: z.string().optional(),
      name: z.string().optional(),
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      url: z.string().url().optional(),
      description: z.string().optional(),
      locale: z.string().optional(),
      nickname: z.string().optional(),
      roles: z.array(z.string()).optional(),
    },
    async ({ userId, ...input }) => {
      try {
        const user = await client.updateUser(userId, {
          email: input.email,
          password: input.password,
          name: input.name,
          first_name: input.firstName,
          last_name: input.lastName,
          url: input.url,
          description: input.description,
          locale: input.locale,
          nickname: input.nickname,
          roles: input.roles,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'User updated', user }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete User
  // ===========================================================================
  server.tool(
    'wordpress_delete_user',
    `Delete a user.

Args:
  - userId: User ID to delete (required)
  - reassign: User ID to reassign posts to (required)

Returns confirmation of deletion.`,
    {
      userId: z.number().describe('User ID to delete'),
      reassign: z.number().describe('User ID to reassign content to'),
    },
    async ({ userId, reassign }) => {
      try {
        const result = await client.deleteUser(userId, reassign);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'User deleted', ...result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Application Passwords
  // ===========================================================================

  server.tool(
    'wordpress_list_application_passwords',
    `List application passwords for a user.

Args:
  - userId: User ID (required)
  - format: Response format

Returns list of application passwords (without the actual passwords).`,
    {
      userId: z.number().describe('User ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ userId, format }) => {
      try {
        const passwords = await client.listApplicationPasswords(userId);
        return formatResponse(passwords, format, 'application_passwords');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_create_application_password',
    `Create a new application password for a user.

Args:
  - userId: User ID (required)
  - name: Application name (required)
  - appId: Application UUID (optional)

Returns the new application password. IMPORTANT: The password is only shown once!`,
    {
      userId: z.number().describe('User ID'),
      name: z.string().describe('Application name'),
      appId: z.string().optional().describe('Application UUID'),
    },
    async ({ userId, name, appId }) => {
      try {
        const result = await client.createApplicationPassword(userId, name, appId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: 'Application password created. SAVE THIS PASSWORD - it will not be shown again!',
                password: result.password,
                details: result.item,
              }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_delete_application_password',
    `Delete an application password.

Args:
  - userId: User ID (required)
  - uuid: Application password UUID (required)

Returns confirmation of deletion.`,
    {
      userId: z.number().describe('User ID'),
      uuid: z.string().describe('Application password UUID'),
    },
    async ({ userId, uuid }) => {
      try {
        const result = await client.deleteApplicationPassword(userId, uuid);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Application password deleted', ...result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'wordpress_delete_all_application_passwords',
    `Delete all application passwords for a user.

Args:
  - userId: User ID (required)

Returns count of deleted passwords.`,
    {
      userId: z.number().describe('User ID'),
    },
    async ({ userId }) => {
      try {
        const result = await client.deleteAllApplicationPasswords(userId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'All application passwords deleted', ...result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
