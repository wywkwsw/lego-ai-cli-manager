import { execSync } from 'node:child_process';

import type { CliToolInfo } from '@ai-cli-manager/shared';

export const CLI_TOOLS: CliToolInfo[] = [
  {
    id: 'codex',
    name: 'Codex',
    command: 'codex',
    installed: false,
    color: '#3B82F6',
    description: 'OpenAI Codex CLI'
  },
  {
    id: 'claude',
    name: 'Claude',
    command: 'claude',
    installed: false,
    color: '#F97316',
    description: 'Anthropic Claude Code CLI'
  },
  {
    id: 'gemini',
    name: 'Gemini',
    command: 'gemini',
    installed: false,
    color: '#8B5CF6',
    description: 'Google Gemini CLI'
  },
  {
    id: 'opencode',
    name: 'OpenCode',
    command: 'opencode',
    installed: false,
    color: '#10B981',
    description: 'OpenCode CLI'
  }
];

function commandExistsOnPath(command: string): boolean {
  try {
    if (process.platform === 'win32') {
      execSync(`where ${command}`, { stdio: 'ignore', windowsHide: true });
    } else {
      execSync(`which ${command}`, { stdio: 'ignore' });
    }
    return true;
  } catch {
    return false;
  }
}

export function detectInstalledTools(): CliToolInfo[] {
  return CLI_TOOLS.map((tool) => ({
    ...tool,
    installed: commandExistsOnPath(tool.command)
  }));
}
