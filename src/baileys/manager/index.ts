import makeWASocket, { useMultiFileAuthState, DisconnectReason, Browsers } from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import { env } from '../../config/env';
import { prisma } from '../../database';
import path from 'path';
import QRCode from 'qrcode';
import fs from 'fs';
import { webhookQueue } from '../../queue';

type SocketInstance = ReturnType<typeof makeWASocket>;

const sessions = new Map<string, SocketInstance>();
const qrCodes = new Map<string, string>(); // deviceId -> base64 qr

export async function initDevice(deviceId: string) {
  const sessionDir = path.join(process.cwd(), env.SESSION_PATH, deviceId);
  const { state, saveCreds } = await useMultiFileAuthState(sessionDir);

  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: false,
    browser: Browsers.macOS('Desktop'),
    syncFullHistory: false,
  });

  sessions.set(deviceId, sock);

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      try {
        const qrBase64 = await QRCode.toDataURL(qr);
        qrCodes.set(deviceId, qrBase64);
        webhookQueue.add('webhook', { event: 'device.qr', data: { device_id: deviceId, qr: qrBase64 } });
      } catch (err) {
        console.error('Failed to generate QR base64', err);
      }
    }

    if (connection === 'close') {
      qrCodes.delete(deviceId);
      const shouldReconnect = (lastDisconnect?.error as Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
      
      console.log(`Connection closed for device ${deviceId}. Reconnect: ${shouldReconnect}`);
      
      try {
        await prisma.device.update({
          where: { id: deviceId },
          data: { status: 'disconnected' },
        });
        webhookQueue.add('webhook', { event: 'device.disconnected', data: { device_id: deviceId } });
      } catch (e) {
        // ignore if device was deleted
      }

      if (shouldReconnect) {
        setTimeout(() => initDevice(deviceId), 5000);
      } else {
        sessions.delete(deviceId);
        // Clean up session folder if logged out
        fs.rmSync(sessionDir, { recursive: true, force: true });
      }
    } else if (connection === 'open') {
      console.log(`Connection opened for device ${deviceId}`);
      qrCodes.delete(deviceId);
      
      try {
        await prisma.device.update({
          where: { id: deviceId },
          data: { status: 'connected' },
        });
        webhookQueue.add('webhook', { event: 'device.connected', data: { device_id: deviceId } });
      } catch (e) {
        // ignore
      }
    }
  });

  try {
    await prisma.device.update({
      where: { id: deviceId },
      data: { status: 'connecting' },
    });
  } catch (e) {}

  sock.ev.on('messages.upsert', (m) => {
    for (const msg of m.messages) {
      if (!msg.key.fromMe) {
        webhookQueue.add('webhook', { 
          event: 'message.received', 
          data: { 
            device_id: deviceId, 
            from: msg.key.remoteJid, 
            message: msg.message?.conversation || msg.message?.extendedTextMessage?.text || 'Media' 
          } 
        });
      } else {
        webhookQueue.add('webhook', { event: 'message.sent', data: { device_id: deviceId, to: msg.key.remoteJid } });
      }
    }
  });
}

export function getSocket(deviceId: string): SocketInstance | undefined {
  return sessions.get(deviceId);
}

export function getQrCode(deviceId: string): string | undefined {
  return qrCodes.get(deviceId);
}

export async function removeDevice(deviceId: string) {
  const sock = sessions.get(deviceId);
  if (sock) {
    try {
      await sock.logout();
    } catch (e) {}
    sessions.delete(deviceId);
  } else {
    // If socket doesn't exist, we just clean the session dir
    const sessionDir = path.join(process.cwd(), env.SESSION_PATH, deviceId);
    fs.rmSync(sessionDir, { recursive: true, force: true });
  }
}
