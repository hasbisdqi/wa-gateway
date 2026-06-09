import { FastifyInstance } from 'fastify';
import { checkNumber } from './contact.controller';
import { authMiddleware } from '../../middleware/auth';

export async function contactRoutes(fastify: FastifyInstance) {
  fastify.addHook('preHandler', authMiddleware);

  fastify.post('/check', checkNumber);
}
