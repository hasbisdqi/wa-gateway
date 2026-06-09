import { FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '../../database';
import { z } from 'zod';

const createWebhookSchema = z.object({
  url: z.string().url(),
  secret: z.string().optional(),
});

export async function createWebhook(request: FastifyRequest, reply: FastifyReply) {
  const parseResult = createWebhookSchema.safeParse(request.body);
  if (!parseResult.success) {
    return reply.status(400).send({ success: false, errors: parseResult.error.format() });
  }

  const { url, secret } = parseResult.data;

  const webhook = await prisma.webhook.create({
    data: {
      url,
      secret,
    },
  });

  return reply.send({ success: true, data: webhook });
}

export async function getWebhooks(request: FastifyRequest, reply: FastifyReply) {
  const webhooks = await prisma.webhook.findMany();
  return reply.send({ success: true, data: webhooks });
}

export async function deleteWebhook(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
  const { id } = request.params;
  await prisma.webhook.delete({ where: { id } });
  return reply.send({ success: true, message: 'Webhook deleted' });
}
