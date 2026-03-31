import { nanoid } from 'nanoid';

import type { CliTool } from '@ai-cli-manager/shared';
import type { ServerMessage } from '@ai-cli-manager/shared';
import type { Session } from '@ai-cli-manager/shared';

import { getProject } from './project-service.js';
import { isPtyAvailable, ptyManager } from './pty-manager.js';

export type WsSend = (msg: ServerMessage) => void;

export class SessionManager {
  private readonly connectionSessions = new Map<string, Set<string>>();

  registerConnection(): string {
    const connectionId = nanoid();
    this.connectionSessions.set(connectionId, new Set());
    return connectionId;
  }

  unregisterConnection(connectionId: string): void {
    const ids = this.connectionSessions.get(connectionId);
    if (ids) {
      for (const sessionId of [...ids]) {
        this.closeSession(sessionId);
      }
    }
    this.connectionSessions.delete(connectionId);
  }

  private trackSession(connectionId: string, sessionId: string): void {
    const set = this.connectionSessions.get(connectionId);
    if (set) {
      set.add(sessionId);
    }
  }

  private untrackSession(connectionId: string, sessionId: string): void {
    const set = this.connectionSessions.get(connectionId);
    set?.delete(sessionId);
  }

  createSession(
    connectionId: string,
    projectId: string,
    cliTool: CliTool,
    send: WsSend
  ): void {
    if (!isPtyAvailable()) {
      send({
        type: 'session:error',
        sessionId: '',
        error: 'Terminal backend is unavailable (node-pty not loaded)'
      });
      return;
    }

    const project = getProject(projectId);
    if (!project) {
      send({
        type: 'session:error',
        sessionId: '',
        error: `Project not found: ${projectId}`
      });
      return;
    }

    const sessionId = nanoid();

    try {
      ptyManager.createSession(sessionId, projectId, cliTool, project.path);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      send({
        type: 'session:error',
        sessionId,
        error: message
      });
      return;
    }

    this.trackSession(connectionId, sessionId);

    send({ type: 'session:created', sessionId });
    send({ type: 'session:status', sessionId, status: 'running' });

    ptyManager.onData(sessionId, (data) => {
      send({ type: 'session:output', sessionId, data });
    });

    ptyManager.onExit(sessionId, () => {
      send({
        type: 'session:status',
        sessionId,
        status: 'closed'
      });
      this.untrackSession(connectionId, sessionId);
      ptyManager.closeSession(sessionId);
    });
  }

  handleInput(sessionId: string, data: string): void {
    ptyManager.writeToSession(sessionId, data);
  }

  handleResize(sessionId: string, cols: number, rows: number): void {
    ptyManager.resizeSession(sessionId, cols, rows);
  }

  closeSession(sessionId: string): void {
    ptyManager.closeSession(sessionId);
    for (const [, ids] of this.connectionSessions) {
      ids.delete(sessionId);
    }
  }

  closeSessionForConnection(connectionId: string, sessionId: string): void {
    const set = this.connectionSessions.get(connectionId);
    if (!set?.has(sessionId)) {
      return;
    }
    this.untrackSession(connectionId, sessionId);
    ptyManager.closeSession(sessionId);
  }

  getActiveSessions(): Session[] {
    return ptyManager.getAllSessions().map((s) => ({
      id: s.id,
      projectId: s.projectId,
      cliTool: s.cliTool,
      status: s.status,
      createdAt: s.createdAt.toISOString()
    }));
  }
}

export const sessionManager = new SessionManager();
