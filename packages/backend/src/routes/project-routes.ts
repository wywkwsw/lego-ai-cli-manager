import { execSync } from 'node:child_process';

import type { FastifyPluginAsync } from 'fastify';

import type { CliTool, Project } from '@ai-cli-manager/shared';

import {
  addProject,
  deleteProject,
  getProjects,
  updateProject
} from '../services/project-service.js';

const CLI_TOOLS: readonly CliTool[] = ['codex', 'claude', 'gemini', 'opencode'];

function isCliTool(value: unknown): value is CliTool {
  return typeof value === 'string' && (CLI_TOOLS as readonly string[]).includes(value);
}

function pickFolderNative(): string | null {
  try {
    if (process.platform === 'darwin') {
      const result = execSync(
        `osascript -e 'POSIX path of (choose folder with prompt "Select project folder")'`,
        { encoding: 'utf8', timeout: 60_000 },
      ).trim();
      return result || null;
    }
    if (process.platform === 'win32') {
      const ps = `Add-Type -AssemblyName System.Windows.Forms; $f=New-Object System.Windows.Forms.FolderBrowserDialog; if($f.ShowDialog() -eq 'OK'){$f.SelectedPath}`;
      const result = execSync(`powershell -Command "${ps}"`, {
        encoding: 'utf8',
        timeout: 60_000,
      }).trim();
      return result || null;
    }
    const result = execSync(
      `zenity --file-selection --directory --title="Select project folder" 2>/dev/null || kdialog --getexistingdirectory ~ 2>/dev/null`,
      { encoding: 'utf8', timeout: 60_000 },
    ).trim();
    return result || null;
  } catch {
    return null;
  }
}

const projectRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post('/api/pick-folder', async (_request, reply) => {
    const folder = pickFolderNative();
    if (!folder) {
      return reply.status(204).send();
    }
    return { path: folder };
  });

  fastify.get('/api/projects', async () => {
    return getProjects();
  });

  fastify.post<{
    Body: { name: string; path: string; color?: string; defaultCli?: CliTool };
  }>('/api/projects', async (request, reply) => {
    const { name, path, color, defaultCli } = request.body ?? {};
    if (typeof name !== 'string' || name.length === 0) {
      return reply.status(400).send({ error: 'name is required' });
    }
    if (typeof path !== 'string' || path.length === 0) {
      return reply.status(400).send({ error: 'path is required' });
    }
    const resolvedColor = typeof color === 'string' && color.length > 0 ? color : '#6366F1';
    const resolvedCli = defaultCli !== undefined && isCliTool(defaultCli) ? defaultCli : 'codex';
    const project = addProject({
      name,
      path,
      color: resolvedColor,
      defaultCli: resolvedCli
    });
    return reply.status(201).send(project);
  });

  fastify.put<{
    Params: { id: string };
    Body: Partial<{ name: string; path: string; color: string; defaultCli: CliTool }>;
  }>('/api/projects/:id', async (request, reply) => {
    const { id } = request.params;
    const body = request.body ?? {};
    const patch: Record<string, unknown> = {};
    if (typeof body.name === 'string') {
      patch.name = body.name;
    }
    if (typeof body.path === 'string') {
      patch.path = body.path;
    }
    if (typeof body.color === 'string') {
      patch.color = body.color;
    }
    if (body.defaultCli !== undefined) {
      if (!isCliTool(body.defaultCli)) {
        return reply.status(400).send({ error: 'invalid defaultCli' });
      }
      patch.defaultCli = body.defaultCli;
    }
    if (Object.keys(patch).length === 0) {
      return reply.status(400).send({ error: 'no valid fields to update' });
    }
    const updated = updateProject(id, patch as Partial<Project>);
    if (!updated) {
      return reply.status(404).send({ error: 'project not found' });
    }
    return updated;
  });

  fastify.delete<{ Params: { id: string } }>('/api/projects/:id', async (request, reply) => {
    const { id } = request.params;
    const ok = deleteProject(id);
    if (!ok) {
      return reply.status(404).send({ error: 'project not found' });
    }
    return reply.status(204).send();
  });
};

export default projectRoutes;
