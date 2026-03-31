export type CliTool = 'codex' | 'claude' | 'gemini' | 'opencode';

export interface Project {
  id: string;
  name: string;
  path: string;
  color: string;
  defaultCli: CliTool;
  createdAt: string;
}

export interface CliToolInfo {
  id: CliTool;
  name: string;
  command: string;
  installed: boolean;
  color: string;
  description: string;
}
