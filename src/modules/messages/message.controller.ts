import { FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { getSocket } from '../../baileys/manager';

const sendTextSchema = z.object({
  device_id: z.string(),
  to: z.string(),
  message: z.string(),
});

function formatJid(phone: string) {
  if (phone.endsWith('@s.whatsapp.net') || phone.endsWith('@g.us')) {
    return phone;
  }
  return `${phone}@s.whatsapp.net`;
}

export async function sendText(request: FastifyRequest, reply: FastifyReply) {
  const parseResult = sendTextSchema.safeParse(request.body);
  if (!parseResult.success) {
    return reply.status(400).send({ success: false, errors: parseResult.error.format() });
  }

  const { device_id, to, message } = parseResult.data;
  const sock = getSocket(device_id);

  if (!sock) {
    return reply.status(400).send({ success: false, message: 'Device is not connected' });
  }

  const jid = formatJid(to);

  try {
    const result = await sock.sendMessage(jid, { text: message });
    return reply.send({ success: true, message: 'Message sent', data: result });
  } catch (error: any) {
    return reply.status(500).send({ success: false, message: 'Failed to send message', error: error.message });
  }
}

// TODO: implement actual media senders (image, video, etc) by accepting multipart/form-data or URLs
export async function sendMedia(request: FastifyRequest, reply: FastifyReply) {
  return reply.send({ success: true, message: 'Media endpoint placeholder' });
}
