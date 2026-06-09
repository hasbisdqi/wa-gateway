import { FastifyInstance } from 'fastify';
import { getGroups, getGroupDetail, getGroupMembers, sendGroupMessage } from './group.controller';
import { authMiddleware } from '../../middleware/auth';

export async function groupRoutes(fastify: FastifyInstance) {
  fastify.addHook('preHandler', authMiddleware);

  fastify.get('/', getGroups);
  fastify.get('/:id', getGroupDetail);
  fastify.get('/:id/members', getGroupMembers);
  fastify.post('/send', sendGroupMessage);
}
