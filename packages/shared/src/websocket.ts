import type { CliTool } from './project.js';
import type { SessionStatus } from './session.js';

export type ClientMessage =
  | { type: 'session:create'; projectId: string; cliTool: CliTool }
  | { type: 'session:input'; sessionId: string; data: string }
  | { type: 'session:resize'; sessionId: string; cols: number; rows: number }
  | { type: 'session:close'; sessionId: string };

export type ServerMessage =
  | { type: 'session:created'; sessionId: string }
  | { type: 'session:output'; sessionId: string; data: string }
  | { type: 'session:status'; sessionId: string; status: SessionStatus }
  | { type: 'session:error'; sessionId: string; error: string };
