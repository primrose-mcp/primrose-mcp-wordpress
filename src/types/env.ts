/**
 * Environment Bindings
 *
 * Type definitions for Cloudflare Worker environment variables and bindings.
 *
 * MULTI-TENANT ARCHITECTURE:
 * This server supports multiple WordPress sites. Credentials are passed via
 * request headers, NOT stored in wrangler secrets.
 *
 * Request Headers:
 * - X-WordPress-Site-URL: WordPress site URL (e.g., https://example.com)
 * - X-WordPress-Username: WordPress username
 * - X-WordPress-App-Password: WordPress application password
 */

// =============================================================================
// Tenant Credentials (parsed from request headers)
// =============================================================================

export interface TenantCredentials {
  /** WordPress site URL (from X-WordPress-Site-URL header) */
  siteUrl: string;

  /** WordPress username (from X-WordPress-Username header) */
  username: string;

  /** WordPress application password (from X-WordPress-App-Password header) */
  applicationPassword: string;

  /** Override REST API base path (from X-WordPress-API-Base header) */
  apiBase?: string;
}

/**
 * Parse tenant credentials from request headers
 */
export function parseTenantCredentials(request: Request): TenantCredentials {
  const headers = request.headers;

  return {
    siteUrl: headers.get('X-WordPress-Site-URL') || '',
    username: headers.get('X-WordPress-Username') || '',
    applicationPassword: headers.get('X-WordPress-App-Password') || '',
    apiBase: headers.get('X-WordPress-API-Base') || undefined,
  };
}

/**
 * Validate that required credentials are present
 */
export function validateCredentials(credentials: TenantCredentials): void {
  if (!credentials.siteUrl) {
    throw new Error('Missing X-WordPress-Site-URL header.');
  }
  if (!credentials.username) {
    throw new Error('Missing X-WordPress-Username header.');
  }
  if (!credentials.applicationPassword) {
    throw new Error('Missing X-WordPress-App-Password header.');
  }

  // Validate URL format
  try {
    new URL(credentials.siteUrl);
  } catch {
    throw new Error('Invalid X-WordPress-Site-URL: must be a valid URL.');
  }
}

// =============================================================================
// Environment Configuration (from wrangler.jsonc vars and bindings)
// =============================================================================

export interface Env {
  // ===========================================================================
  // Environment Variables (from wrangler.jsonc vars)
  // ===========================================================================

  /** Maximum character limit for responses */
  CHARACTER_LIMIT: string;

  /** Default page size for list operations */
  DEFAULT_PAGE_SIZE: string;

  /** Maximum page size allowed */
  MAX_PAGE_SIZE: string;

  // ===========================================================================
  // Bindings
  // ===========================================================================

  /** KV namespace for caching */
  CACHE_KV?: KVNamespace;

  /** Durable Object namespace for MCP sessions */
  MCP_SESSIONS?: DurableObjectNamespace;

  /** Cloudflare AI binding (optional) */
  AI?: Ai;
}

// ===========================================================================
// Helper Functions
// ===========================================================================

/**
 * Get a numeric environment value with a default
 */
export function getEnvNumber(env: Env, key: keyof Env, defaultValue: number): number {
  const value = env[key];
  if (typeof value === 'string') {
    const parsed = Number.parseInt(value, 10);
    return Number.isNaN(parsed) ? defaultValue : parsed;
  }
  return defaultValue;
}

/**
 * Get the character limit from environment
 */
export function getCharacterLimit(env: Env): number {
  return getEnvNumber(env, 'CHARACTER_LIMIT', 50000);
}

/**
 * Get the default page size from environment
 */
export function getDefaultPageSize(env: Env): number {
  return getEnvNumber(env, 'DEFAULT_PAGE_SIZE', 20);
}

/**
 * Get the maximum page size from environment
 */
export function getMaxPageSize(env: Env): number {
  return getEnvNumber(env, 'MAX_PAGE_SIZE', 100);
}
