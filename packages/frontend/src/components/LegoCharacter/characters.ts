import type { CliTool } from '@ai-cli-manager/shared';

export interface CharacterConfig {
  id: CliTool;
  name: string;
  color: string;
  accentColor: string;
  accessory: 'hardhat' | 'goggles' | 'wizard-hat' | 'cap';
  tool: 'hammer' | 'beaker' | 'wand' | 'wrench';
  description: string;
}

export const CHARACTER_CONFIGS: Record<CliTool, CharacterConfig> = {
  codex: {
    id: 'codex',
    name: 'Codex',
    color: '#3B82F6',
    accentColor: '#1D4ED8',
    accessory: 'hardhat',
    tool: 'hammer',
    description: 'OpenAI Codex CLI',
  },
  claude: {
    id: 'claude',
    name: 'Claude',
    color: '#F97316',
    accentColor: '#C2410C',
    accessory: 'goggles',
    tool: 'beaker',
    description: 'Anthropic Claude Code CLI',
  },
  gemini: {
    id: 'gemini',
    name: 'Gemini',
    color: '#8B5CF6',
    accentColor: '#6D28D9',
    accessory: 'wizard-hat',
    tool: 'wand',
    description: 'Google Gemini CLI',
  },
  opencode: {
    id: 'opencode',
    name: 'OpenCode',
    color: '#10B981',
    accentColor: '#047857',
    accessory: 'cap',
    tool: 'wrench',
    description: 'OpenCode CLI',
  },
};
