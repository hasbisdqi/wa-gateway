import { FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { getSocket } from '../../baileys/manager';

const sendGroupMessageSchema = z.object({
  device_id: z.string(),
  to: z.string(), // group ID usually ends with @g.us
  message: z.string(),
});

function getDeviceSocket(request: FastifyRequest<{ Querystring: { device_id?: string } }>, reply: FastifyReply) {
  const { device_id } = request.query;
  if (!device_id) {
    reply.status(400).send({ success: false, message: 'device_id is required in query params' });
    return null;
  }
  const sock = getSocket(device_id);
  if (!sock) {
    reply.status(400).send({ success: false, message: 'Device is not connected' });
    return null;
  }
  return sock;
}

export async function getGroups(request: FastifyRequest<{ Querystring: { device_id?: string } }>, reply: FastifyReply) {
  const sock = getDeviceSocket(request, reply);
  if (!sock) return;

  try {
    const groups = await sock.groupFetchAllParticipating();
    return reply.send({ success: true, data: groups });
  } catch (error: any) {
    return reply.status(500).send({ success: false, message: 'Failed to fetch groups', error: error.message });
  }
}

export async function getGroupDetail(request: FastifyRequest<{ Params: { id: string }, Querystring: { device_id?: string } }>, reply: FastifyReply) {
  const sock = getDeviceSocket(request, reply);
  if (!sock) return;

  const { id } = request.params;

  try {
    const groupMetadata = await sock.groupMetadata(id);
    return reply.send({ success: true, data: groupMetadata });
  } catch (error: any) {
    return reply.status(500).send({ success: false, message: 'Failed to fetch group detail', error: error.message });
  }
}

export async function getGroupMembers(request: FastifyRequest<{ Params: { id: string }, Querystring: { device_id?: string } }>, reply: FastifyReply) {
  const sock = getDeviceSocket(request, reply);
  if (!sock) return;

  const { id } = request.params;

  try {
    const groupMetadata = await sock.groupMetadata(id);
    return reply.send({ success: true, data: groupMetadata.participants });
  } catch (error: any) {
    return reply.status(500).send({ success: false, message: 'Failed to fetch group members', error: error.message });
  }
}

export async function sendGroupMessage(request: FastifyRequest, reply: FastifyReply) {
  const parseResult = sendGroupMessageSchema.safeParse(request.body);
  if (!parseResult.success) {
    return reply.status(400).send({ success: false, errors: parseResult.error.format() });
  }

  const { device_id, to, message } = parseResult.data;
  const sock = getSocket(device_id);

  if (!sock) {
    return reply.status(400).send({ success: false, message: 'Device is not connected' });
  }

  // Ensure JID is formatted correctly for groups
  const jid = to.endsWith('@g.us') ? to : `${to}@g.us`;

  try {
    const result = await sock.sendMessage(jid, { text: message });
    return reply.send({ success: true, message: 'Message sent', data: result });
  } catch (error: any) {
    return reply.status(500).send({ success: false, message: 'Failed to send group message', error: error.message });
  }
}
