import { Worker, Job } from 'bullmq';
import { redisConnection } from '../index';
import { prisma } from '../../database';
import { env } from '../../config/env';
import crypto from 'crypto';

interface WebhookJobData {
  event: string;
  data: any;
}

export const webhookWorker = new Worker<WebhookJobData>(
  'webhookQueue',
  async (job: Job) => {
    const webhooks = await prisma.webhook.findMany({
      where: { is_active: true }
    });

    if (webhooks.length === 0) return;

    const payload = JSON.stringify({
      event: job.data.event,
      ...job.data.data
    });

    for (const webhook of webhooks) {
      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };

        if (webhook.secret) {
          const signature = crypto.createHmac('sha256', webhook.secret).update(payload).digest('hex');
          headers['X-Hub-Signature-256'] = signature;
        }

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), env.WEBHOOK_TIMEOUT);

        const response = await fetch(webhook.url, {
          method: 'POST',
          headers,
          body: payload,
          signal: controller.signal
        });

        clearTimeout(timeout);

        await prisma.webhookLog.create({
          data: {
            event: job.data.event,
            status: response.ok ? 'success' : 'failed',
            response_code: response.status,
          }
        });

      } catch (error: any) {
        await prisma.webhookLog.create({
          data: {
            event: job.data.event,
            status: 'failed',
            response_code: 500,
          }
        });
      }
    }
  },
  { connection: redisConnection as any }
);

webhookWorker.on('failed', (job, err) => {
  console.error(`Job ${job?.id} failed:`, err);
});
