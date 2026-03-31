import type { CliTool } from './project.js';

export type SessionStatus = 'starting' | 'running' | 'idle' | 'closed';

export interface Session {
  id: string;
  projectId: string;
  cliTool: CliTool;
  status: SessionStatus;
  createdAt: string;
}
