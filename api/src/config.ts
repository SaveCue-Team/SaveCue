import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().max(65535).default(3000),
  UPSTREAM_TIMEOUT_MS: z.coerce.number().int().positive().max(9500).default(6000),
  OEMBED_TIMEOUT_MS: z.coerce.number().int().positive().max(9000).default(4000),
  HEADERS_TIMEOUT_MS: z.coerce.number().int().positive().max(9000).default(4000),
  MAX_HTML_BYTES: z.coerce.number().int().positive().default(1024 * 1024),
  MAX_REDIRECTS: z.coerce.number().int().min(0).max(10).default(3),
  MAX_CONCURRENT_FETCHES: z.coerce.number().int().positive().default(15),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(30),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
  CACHE_MAX_ITEMS: z.coerce.number().int().positive().default(500),
  CACHE_TTL_MS: z.coerce.number().int().positive().default(15 * 60_000),
  /**
   * Number of reverse proxies in front of the server whose X-Forwarded-For entries are trusted.
   * The client IP is taken from that many hops from the right, so a client cannot spoof it
   * by sending its own X-Forwarded-For. 0 = ignore the header (use the socket address).
   */
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(1),
});

export type AppConfig = z.infer<typeof envSchema>;

/** Parse and validate runtime configuration from environment variables. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  return envSchema.parse(env);
}
