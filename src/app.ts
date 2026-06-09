import Fastify from 'fastify';
import cors from '@fastify/cors';
import fastifyStatic from '@fastify/static';
import path from 'path';
import { env } from './config/env';
import { prisma } from './database';
import { initDevice } from './baileys/manager';
import { deviceRoutes } from './modules/devices/device.route';
import { messageRoutes } from './modules/messages/message.route';
import { contactRoutes } from './modules/contacts/contact.route';
import { groupRoutes } from './modules/groups/group.route';
import { webhookRoutes } from './modules/webhooks/webhook.route';
import './queue/workers/webhook.worker';

const app = Fastify({
  logger: {
    level: env.LOG_LEVEL,
  },
});

app.register(cors, { origin: '*' });

app.register(fastifyStatic, {
  root: path.join(__dirname, '../frontend/dist'),
});

app.register(deviceRoutes, { prefix: 'api/devices' });
app.register(messageRoutes, { prefix: 'api/messages' });
app.register(contactRoutes, { prefix: 'api/contacts' });
app.register(groupRoutes, { prefix: 'api/groups' });
app.register(webhookRoutes, { prefix: 'api/webhooks' });

app.get('/health', async (request, reply) => {
  return reply.send({ status: 'ok' });
});

async function start() {
  try {
    // Reconnect devices
    const devices = await prisma.device.findMany();
    for (const device of devices) {
      if (device.status !== 'disconnected') {
        initDevice(device.id);
      }
    }

    await app.listen({ port: env.PORT, host: '0.0.0.0' });
    app.log.info(`Server running on port ${env.PORT}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

start();
