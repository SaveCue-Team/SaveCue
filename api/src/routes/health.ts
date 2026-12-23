import type { FastifyInstance } from 'fastify';

export async function registerHealthRoute(app: FastifyInstance): Promise<void> {
  // Render's own health check calls this every few seconds; keep it out of the request logs so
  // metadata_resolved entries stay readable. Errors are still logged.
  app.get('/health', { logLevel: 'warn' }, async (_request, reply) => {
    return reply.status(200).send({ ok: true });
  });
}
