import cors from '@fastify/cors';
import websocket from '@fastify/websocket';
import Fastify from 'fastify';

import { attachWebSocket } from './websocket/handler.js';
import projectRoutes from './routes/project-routes.js';
import sessionRoutes from './routes/session-routes.js';
import { ptyManager } from './services/pty-manager.js';

const PORT = Number(process.env.PORT) || 3001;

async function main(): Promise<void> {
  const fastify = Fastify({ logger: true });

  await fastify.register(cors, {
    origin: 'http://localhost:5173'
  });

  await fastify.register(websocket);

  await fastify.register(projectRoutes);
  await fastify.register(sessionRoutes);

  fastify.get('/ws', { websocket: true }, (socket) => {
    attachWebSocket(socket);
  });

  const close = async (signal: string): Promise<void> => {
    fastify.log.info({ signal }, 'shutting down');
    try {
      ptyManager.closeAll();
      await fastify.close();
    } catch (err) {
      fastify.log.error(err);
      process.exit(1);
    }
    process.exit(0);
  };

  process.once('SIGINT', () => {
    void close('SIGINT');
  });
  process.once('SIGTERM', () => {
    void close('SIGTERM');
  });

  try {
    await fastify.listen({ port: PORT, host: '0.0.0.0' });
    fastify.log.info(`listening on ${PORT}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

void main();
