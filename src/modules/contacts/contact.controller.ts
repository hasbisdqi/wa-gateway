import { FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { getSocket } from '../../baileys/manager';

const checkNumberSchema = z.object({
  device_id: z.string(), // Need to know which device to check from
  number: z.string(),
});

function formatJid(phone: string) {
  if (phone.endsWith('@s.whatsapp.net')) return phone;
  return `${phone}@s.whatsapp.net`;
}

export async function checkNumber(request: FastifyRequest, reply: FastifyReply) {
  const parseResult = checkNumberSchema.safeParse(request.body);
  if (!parseResult.success) {
    return reply.status(400).send({ success: false, errors: parseResult.error.format() });
  }

  const { device_id, number } = parseResult.data;
  const sock = getSocket(device_id);

  if (!sock) {
    return reply.status(400).send({ success: false, message: 'Device is not connected' });
  }

  try {
    const jid = formatJid(number);
    const [result] = await sock.onWhatsApp(jid) || [];
    
    if (result && result.exists) {
      return reply.send({ exists: true, jid: result.jid });
    }
    return reply.send({ exists: false });
  } catch (error: any) {
    return reply.status(500).send({ success: false, message: 'Failed to check number', error: error.message });
  }
}
