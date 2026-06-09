import { FastifyInstance } from 'fastify';
import { sendText, sendMedia } from './message.controller';
import { authMiddleware } from '../../middleware/auth';

export async function messageRoutes(fastify: FastifyInstance) {
  fastify.addHook('preHandler', authMiddleware);

  fastify.post('/send', sendText);
  fastify.post('/image', sendMedia);
  fastify.post('/video', sendMedia);
  fastify.post('/audio', sendMedia);
  fastify.post('/document', sendMedia);
  fastify.post('/sticker', sendMedia);
}
