import { FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '../../database';
import { z } from 'zod';
import { initDevice, getQrCode, removeDevice } from '../../baileys/manager';

const createDeviceSchema = z.object({
  name: z.string(),
});

export async function getDevices(request: FastifyRequest, reply: FastifyReply) {
  const devices = await prisma.device.findMany({
    orderBy: { created_at: 'desc' }
  });
  return reply.send({ success: true, data: devices });
}

export async function createDevice(request: FastifyRequest, reply: FastifyReply) {
  const parseResult = createDeviceSchema.safeParse(request.body);
  
  if (!parseResult.success) {
    return reply.status(400).send({ success: false, message: 'Invalid request body', errors: parseResult.error.format() });
  }

  const { name } = parseResult.data;

  // Insert to DB
  const device = await prisma.device.create({
    data: {
      name,
      status: 'connecting',
    },
  });

  // Start Baileys session
  initDevice(device.id);

  return reply.send({
    id: device.id,
    name: device.name,
  });
}

export async function getDeviceQr(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
  const { id } = request.params;
  const qr = getQrCode(id);

  if (!qr) {
    return reply.status(404).send({ success: false, message: 'QR code not found or device is already connected' });
  }

  return reply.send({ qr });
}

export async function getDeviceStatus(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
  const { id } = request.params;
  const device = await prisma.device.findUnique({ where: { id } });
  
  if (!device) {
    return reply.status(404).send({ success: false, message: 'Device not found' });
  }

  return reply.send({
    status: device.status
  });
}

export async function logoutDevice(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
  const { id } = request.params;
  
  await removeDevice(id);
  
  await prisma.device.update({
    where: { id },
    data: { status: 'disconnected' },
  });

  return reply.send({ success: true, message: 'Logged out' });
}

export async function deleteDevice(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
  const { id } = request.params;
  
  await removeDevice(id);

  await prisma.device.delete({
    where: { id }
  });

  return reply.send({ success: true, message: 'Device deleted' });
}
