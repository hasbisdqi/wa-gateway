import { FastifyReply, FastifyRequest } from 'fastify';
import { env } from '../config/env';

/**
 * Middleware to check if the request has a valid API Key in the Authorization header.
 * Expected format: Authorization: Bearer API_KEY
 */
export async function authMiddleware(request: FastifyRequest, reply: FastifyReply) {
  const authHeader = request.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return reply.status(401).send({
      success: false,
      message: 'Unauthorized',
    });
  }

  const token = authHeader.split(' ')[1];
  
  if (token !== env.API_KEY) {
    return reply.status(401).send({
      success: false,
      message: 'Unauthorized',
    });
  }
}
