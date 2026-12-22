import Fastify, { type FastifyInstance } from 'fastify';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import type { Dispatcher, RequestInit, Response } from 'undici';
import { loadConfig, type AppConfig } from './config.js';
import { ApiError } from './errors.js';
import { registerHealthRoute } from './routes/health.js';
import { registerMetadataRoute } from './routes/metadata.js';
import { createSafeAgent } from './security/safeFetch.js';
import { MetadataService } from './services/metadataService.js';

export interface BuildAppOptions {
  config?: AppConfig;
  dispatcher?: Dispatcher;
  fetchImpl?: (input: string, init: RequestInit) => Promise<Response>;
  enableLogger?: boolean;
}

/** Builds and configures the Fastify instance with security middleware, rate limiting, and routes. */
export async function buildApp(options: BuildAppOptions = {}): Promise<FastifyInstance> {
  const config = options.config ?? loadConfig();
  const dispatcher = options.dispatcher ?? createSafeAgent(config.HEADERS_TIMEOUT_MS);

  const app = Fastify({
    // A hop count (not `true`): `true` trusts the left-most X-Forwarded-For entry, which the
    // client controls, so any caller could bypass the per-IP rate limit.
    // Same as proxy-addr's numeric form: trust the socket address and the next hops - 1 entries.
    trustProxy: (_address: string, hop: number) => hop < config.TRUST_PROXY_HOPS,
    bodyLimit: 4096,
    logger:
      options.enableLogger ?? config.NODE_ENV !== 'test'
        ? {
            redact: ['req.headers.authorization', 'req.headers.cookie'],
          }
        : false,
  });

  await app.register(helmet, {
    contentSecurityPolicy: false,
  });

  await app.register(rateLimit, {
    global: false,
    max: config.RATE_LIMIT_MAX,
    timeWindow: config.RATE_LIMIT_WINDOW_MS,
    errorResponseBuilder: () => ({
      statusCode: 429,
      message: 'Rate limit exceeded. Please try again later.',
    }),
  });

  const metadataService = new MetadataService({
    config,
    dispatcher,
    fetchImpl: options.fetchImpl,
  });

  await app.register(registerHealthRoute);
  await registerMetadataRoute(app, metadataService, {
    rateLimitMax: config.RATE_LIMIT_MAX,
    rateLimitWindowMs: config.RATE_LIMIT_WINDOW_MS,
  });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof ApiError) {
      request.log.warn(
        { statusCode: error.statusCode, errorCode: error.code },
        'metadata_domain_error',
      );
      return reply.status(error.statusCode).send({ message: error.message });
    }

    const fastifyError = error as { statusCode?: number; message?: string };
    if (fastifyError.statusCode === 429) {
      return reply.status(429).send({
        message: fastifyError.message ?? 'Rate limit exceeded. Please try again later.',
      });
    }
    if (fastifyError.statusCode === 400 || fastifyError.statusCode === 415) {
      return reply.status(400).send({
        message: fastifyError.message ?? 'Bad request',
      });
    }

    request.log.error({ errName: error instanceof Error ? error.name : 'UnknownError' }, 'unhandled_error');
    return reply.status(500).send({ message: 'Internal server error' });
  });

  app.addHook('onClose', async () => {
    if (!options.dispatcher && 'close' in dispatcher && typeof dispatcher.close === 'function') {
      await dispatcher.close();
    }
  });

  return app;
}
