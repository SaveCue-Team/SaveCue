import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { MetadataService } from '../services/metadataService.js';

const requestBodySchema = z.object({
  url: z.string().trim().min(1, 'url is required'),
});

export interface MetadataRouteOptions {
  rateLimitMax: number;
  rateLimitWindowMs: number;
}

export async function registerMetadataRoute(
  app: FastifyInstance,
  metadataService: MetadataService,
  options: MetadataRouteOptions,
): Promise<void> {
  app.post(
    '/metadata',
    {
      config: {
        rateLimit: {
          max: options.rateLimitMax,
          timeWindow: options.rateLimitWindowMs,
        },
      },
    },
    async (request, reply) => {
      const startMs = Date.now();
      const parsedBody = requestBodySchema.safeParse(request.body);
      if (!parsedBody.success) {
        return reply.status(400).send({
          message: parsedBody.error.issues[0]?.message ?? 'Invalid request body',
        });
      }

      const { data, cacheHit } = await metadataService.resolve(parsedBody.data.url);

      request.log.info(
        {
          source: data.source,
          statusCode: 200,
          cacheHit,
          durationMs: Date.now() - startMs,
        },
        'metadata_resolved',
      );

      return reply.status(200).send(data);
    },
  );
}
