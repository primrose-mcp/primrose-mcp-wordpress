# WordPress MCP Server

[![Primrose MCP](https://img.shields.io/badge/Primrose-MCP-blue)](https://primrose.dev/mcp/wordpress)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A Model Context Protocol (MCP) server for WordPress, enabling AI assistants to manage posts, pages, media, and site content through the WordPress REST API.

## Features

- **Posts** - Create, edit, and manage blog posts
- **Pages** - Manage static pages
- **Media** - Upload and manage media files
- **Comments** - Moderate and manage comments
- **Taxonomies** - Manage categories and tags
- **Users** - Manage WordPress users
- **Settings** - Configure site settings
- **Plugins** - Manage installed plugins
- **Themes** - Manage and configure themes
- **Blocks** - Work with block patterns and templates
- **Menus** - Manage navigation menus
- **Widgets** - Configure sidebar widgets

## Quick Start

### Recommended: Use Primrose SDK

The easiest way to use this MCP server is with the Primrose SDK:

```bash
npm install primrose-mcp
```

```typescript
import { PrimroseMCP } from 'primrose-mcp';

const primrose = new PrimroseMCP({
  apiKey: process.env.PRIMROSE_API_KEY,
});

const wpClient = primrose.getClient('wordpress', {
  siteUrl: process.env.WORDPRESS_SITE_URL,
  username: process.env.WORDPRESS_USERNAME,
  appPassword: process.env.WORDPRESS_APP_PASSWORD,
});
```

## Manual Installation

### Prerequisites

- Node.js 18+
- Wrangler CLI (`npm install -g wrangler`)
- WordPress site with REST API and Application Passwords enabled

### Setup

1. Clone and install dependencies:

```bash
git clone <repository-url>
cd primrose-mcp-wordpress
npm install
```

2. Deploy to Cloudflare Workers:

```bash
npx wrangler deploy
```

## Configuration

### Required Headers

| Header | Description |
|--------|-------------|
| `X-WordPress-Site-URL` | WordPress site URL (e.g., https://example.com) |
| `X-WordPress-Username` | WordPress username |
| `X-WordPress-App-Password` | WordPress application password |

### Optional Headers

| Header | Description |
|--------|-------------|
| `X-WordPress-API-Base` | Override the default REST API base (default: /wp-json/wp/v2) |

### Example Request

```bash
curl -X POST https://your-worker.workers.dev/mcp \
  -H "Content-Type: application/json" \
  -H "X-WordPress-Site-URL: https://example.com" \
  -H "X-WordPress-Username: your-username" \
  -H "X-WordPress-App-Password: xxxx xxxx xxxx xxxx" \
  -d '{"jsonrpc":"2.0","method":"tools/list","id":1}'
```

## Available Tools

### Post Tools
- `wordpress_list_posts` - List blog posts
- `wordpress_get_post` - Get post details
- `wordpress_create_post` - Create a new post
- `wordpress_update_post` - Update a post
- `wordpress_delete_post` - Delete a post

### Page Tools
- `wordpress_list_pages` - List pages
- `wordpress_get_page` - Get page details
- `wordpress_create_page` - Create a new page
- `wordpress_update_page` - Update a page
- `wordpress_delete_page` - Delete a page

### Media Tools
- `wordpress_list_media` - List media items
- `wordpress_get_media` - Get media details
- `wordpress_upload_media` - Upload media file
- `wordpress_update_media` - Update media metadata
- `wordpress_delete_media` - Delete media

### Comment Tools
- `wordpress_list_comments` - List comments
- `wordpress_get_comment` - Get comment details
- `wordpress_create_comment` - Create a comment
- `wordpress_update_comment` - Update/moderate a comment
- `wordpress_delete_comment` - Delete a comment

### Taxonomy Tools
- `wordpress_list_categories` - List categories
- `wordpress_create_category` - Create a category
- `wordpress_list_tags` - List tags
- `wordpress_create_tag` - Create a tag

### User Tools
- `wordpress_list_users` - List users
- `wordpress_get_user` - Get user details
- `wordpress_create_user` - Create a user
- `wordpress_update_user` - Update a user
- `wordpress_delete_user` - Delete a user
- `wordpress_get_me` - Get current user

### Settings Tools
- `wordpress_get_settings` - Get site settings
- `wordpress_update_settings` - Update site settings

### Plugin Tools
- `wordpress_list_plugins` - List installed plugins
- `wordpress_get_plugin` - Get plugin details
- `wordpress_activate_plugin` - Activate a plugin
- `wordpress_deactivate_plugin` - Deactivate a plugin

### Theme Tools
- `wordpress_list_themes` - List installed themes
- `wordpress_get_theme` - Get theme details
- `wordpress_activate_theme` - Activate a theme

### Block Tools
- `wordpress_list_block_patterns` - List block patterns
- `wordpress_list_block_types` - List block types
- `wordpress_list_templates` - List templates

### Menu Tools
- `wordpress_list_menus` - List navigation menus
- `wordpress_get_menu` - Get menu details
- `wordpress_create_menu` - Create a menu
- `wordpress_update_menu` - Update a menu
- `wordpress_list_menu_items` - List menu items

### Widget Tools
- `wordpress_list_widgets` - List widgets
- `wordpress_list_sidebars` - List sidebars
- `wordpress_create_widget` - Create a widget
- `wordpress_update_widget` - Update a widget

## Development

```bash
# Install dependencies
npm install

# Run locally
npm run dev

# Type check
npm run typecheck

# Deploy
npm run deploy
```

## Related Resources

- [Primrose SDK Documentation](https://primrose.dev/docs)
- [WordPress REST API Handbook](https://developer.wordpress.org/rest-api/)
- [WordPress Developer Resources](https://developer.wordpress.org)
- [Model Context Protocol](https://modelcontextprotocol.io)
