import { FastifyInstance } from 'fastify';
import { getDevices, createDevice, getDeviceQr, getDeviceStatus, logoutDevice, deleteDevice } from './device.controller';
import { authMiddleware } from '../../middleware/auth';

/**
 * Route registry for /devices
 */
export async function deviceRoutes(fastify: FastifyInstance) {
  // Require API Key authentication for all device endpoints
  fastify.addHook('preHandler', authMiddleware);

  fastify.get('/', getDevices);
  fastify.post('/', createDevice);
  fastify.get('/:id/qr', getDeviceQr);
  fastify.get('/:id/status', getDeviceStatus);
  fastify.post('/:id/logout', logoutDevice);
  fastify.delete('/:id', deleteDevice);
}
