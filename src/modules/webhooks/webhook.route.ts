import { FastifyInstance } from 'fastify';
import { createWebhook, getWebhooks, deleteWebhook } from './webhook.controller';
import { authMiddleware } from '../../middleware/auth';

export async function webhookRoutes(fastify: FastifyInstance) {
  fastify.addHook('preHandler', authMiddleware);

  fastify.post('/', createWebhook);
  fastify.get('/', getWebhooks);
  fastify.delete('/:id', deleteWebhook);
}
