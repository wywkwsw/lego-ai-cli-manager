import type { CliTool } from '@ai-cli-manager/shared';
import type { ClientMessage, ServerMessage } from '@ai-cli-manager/shared';

import { sessionManager } from '../services/session-manager.js';

const WS_OPEN = 1;

type WsMessageData = string | Buffer | ArrayBuffer | Buffer[];

interface WsSocket {
  readonly readyState: number;
  send(data: string): void;
  on(event: 'message', listener: (data: WsMessageData) => void): void;
  on(event: 'close', listener: () => void): void;
  on(event: 'error', listener: (err: Error) => void): void;
}

const CLI_TOOL_IDS: readonly CliTool[] = ['codex', 'claude', 'gemini', 'opencode'];

function isCliTool(value: unknown): value is CliTool {
  return typeof value === 'string' && (CLI_TOOL_IDS as readonly string[]).includes(value);
}

function parseClientMessage(raw: unknown): ClientMessage | null {
  if (typeof raw !== 'string' && !(raw instanceof Buffer)) {
    return null;
  }
  const text = typeof raw === 'string' ? raw : raw.toString('utf8');
  let parsed: unknown;
  try {
    parsed = JSON.parse(text) as unknown;
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== 'object') {
    return null;
  }
  const rec = parsed as Record<string, unknown>;
  const type = rec.type;
  if (typeof type !== 'string') {
    return null;
  }
  switch (type) {
    case 'session:create': {
      if (typeof rec.projectId !== 'string' || !isCliTool(rec.cliTool)) {
        return null;
      }
      return { type: 'session:create', projectId: rec.projectId, cliTool: rec.cliTool };
    }
    case 'session:input': {
      if (typeof rec.sessionId !== 'string' || typeof rec.data !== 'string') {
        return null;
      }
      return { type: 'session:input', sessionId: rec.sessionId, data: rec.data };
    }
    case 'session:resize': {
      if (
        typeof rec.sessionId !== 'string' ||
        typeof rec.cols !== 'number' ||
        typeof rec.rows !== 'number' ||
        !Number.isFinite(rec.cols) ||
        !Number.isFinite(rec.rows)
      ) {
        return null;
      }
      return {
        type: 'session:resize',
        sessionId: rec.sessionId,
        cols: rec.cols,
        rows: rec.rows
      };
    }
    case 'session:close': {
      if (typeof rec.sessionId !== 'string') {
        return null;
      }
      return { type: 'session:close', sessionId: rec.sessionId };
    }
    default:
      return null;
  }
}

function sendJson(socket: WsSocket, payload: ServerMessage): void {
  if (socket.readyState === WS_OPEN) {
    socket.send(JSON.stringify(payload));
  }
}

export function attachWebSocket(socket: WsSocket): void {
  const connectionId = sessionManager.registerConnection();

  socket.on('message', (raw) => {
    const msg = parseClientMessage(raw);
    if (!msg) {
      return;
    }
    switch (msg.type) {
      case 'session:create':
        sessionManager.createSession(connectionId, msg.projectId, msg.cliTool, (m) =>
          sendJson(socket, m)
        );
        break;
      case 'session:input':
        sessionManager.handleInput(msg.sessionId, msg.data);
        break;
      case 'session:resize':
        sessionManager.handleResize(msg.sessionId, msg.cols, msg.rows);
        break;
      case 'session:close':
        sessionManager.closeSessionForConnection(connectionId, msg.sessionId);
        break;
      default:
        break;
    }
  });

  socket.on('close', () => {
    sessionManager.unregisterConnection(connectionId);
  });

  socket.on('error', () => {
    sessionManager.unregisterConnection(connectionId);
  });
}
