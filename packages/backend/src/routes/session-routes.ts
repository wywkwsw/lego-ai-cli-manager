import type { FastifyPluginAsync } from 'fastify';

import { detectInstalledTools } from '../config/cli-tools.js';
import { sessionManager } from '../services/session-manager.js';

const sessionRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/api/sessions', async () => {
    return sessionManager.getActiveSessions();
  });

  fastify.get('/api/cli-tools', async () => {
    return detectInstalledTools();
  });
};

export default sessionRoutes;
