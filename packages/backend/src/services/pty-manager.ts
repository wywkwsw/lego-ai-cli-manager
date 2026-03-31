import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

import type { CliTool } from '@ai-cli-manager/shared';
import type { SessionStatus } from '@ai-cli-manager/shared';

import { CLI_TOOLS } from '../config/cli-tools.js';

const require = createRequire(import.meta.url);

type NodePtyModule = typeof import('node-pty');

let nodePty: NodePtyModule | null;
try {
  nodePty = require('node-pty') as NodePtyModule;
} catch {
  nodePty = null;
}

export function isPtyAvailable(): boolean {
  return nodePty !== null;
}

function getPty(): NodePtyModule {
  if (!nodePty) {
    throw new Error('node-pty is not available (optional native dependency failed to load)');
  }
  return nodePty;
}

function getLoginShellPath(): string {
  return process.env.SHELL || '/bin/zsh';
}

function getLoginShellEnv(): Record<string, string> {
  try {
    const shell = getLoginShellPath();
    const envStr = execSync(`${shell} -lc "env" 2>/dev/null`, {
      encoding: 'utf8',
      timeout: 10000,
    });
    const env: Record<string, string> = {};
    for (const line of envStr.split('\n')) {
      const idx = line.indexOf('=');
      if (idx > 0) {
        env[line.slice(0, idx)] = line.slice(idx + 1);
      }
    }
    return env;
  } catch {
    return process.env as Record<string, string>;
  }
}

let cachedEnv: Record<string, string> | null = null;
function getShellEnv(): Record<string, string> {
  if (!cachedEnv) {
    cachedEnv = getLoginShellEnv();
  }
  return cachedEnv;
}

export interface PtySession {
  id: string;
  projectId: string;
  cliTool: CliTool;
  pty: import('node-pty').IPty;
  status: SessionStatus;
  createdAt: Date;
}

export type PtySessionPublic = Omit<PtySession, 'pty'>;

const defaultCols = 120;
const defaultRows = 30;

export class PtyManager {
  private readonly sessions = new Map<string, PtySession>();

  createSession(
    id: string,
    projectId: string,
    cliTool: CliTool,
    cwd: string,
    cols: number = defaultCols,
    rows: number = defaultRows
  ): PtySession {
    const pty = getPty();
    const tool = CLI_TOOLS.find((t) => t.id === cliTool);
    const command = tool?.command ?? cliTool;
    const shell = getLoginShellPath();
    const env = getShellEnv();

    const session: PtySession = {
      id,
      projectId,
      cliTool,
      status: 'starting',
      createdAt: new Date(),
      pty: pty.spawn(shell, ['-lc', command], {
        name: 'xterm-256color',
        cols,
        rows,
        cwd,
        env,
      })
    };

    this.sessions.set(id, session);
    session.status = 'running';
    return session;
  }

  getSession(id: string): PtySession | undefined {
    return this.sessions.get(id);
  }

  getAllSessions(): PtySessionPublic[] {
    return [...this.sessions.values()].map(({ pty: _pty, ...rest }) => rest);
  }

  writeToSession(id: string, data: string): void {
    const session = this.sessions.get(id);
    if (session) {
      session.pty.write(data);
    }
  }

  resizeSession(id: string, cols: number, rows: number): void {
    const session = this.sessions.get(id);
    if (session) {
      session.pty.resize(cols, rows);
    }
  }

  closeSession(id: string): void {
    const session = this.sessions.get(id);
    if (!session) {
      return;
    }
    session.status = 'closed';
    try {
      session.pty.kill();
    } catch {
      /* process may already be gone */
    }
    this.sessions.delete(id);
  }

  onData(id: string, callback: (data: string) => void): void {
    const session = this.sessions.get(id);
    if (session) {
      session.pty.onData(callback);
    }
  }

  onExit(
    id: string,
    callback: (exitCode: number, signal?: number) => void
  ): void {
    const session = this.sessions.get(id);
    if (session) {
      session.pty.onExit((e) => callback(e.exitCode, e.signal));
    }
  }

  closeAll(): void {
    for (const id of [...this.sessions.keys()]) {
      this.closeSession(id);
    }
  }
}

export const ptyManager = new PtyManager();
