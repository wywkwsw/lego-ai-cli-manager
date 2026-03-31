import type { CliTool } from '@ai-cli-manager/shared';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChatBubble } from './ChatBubble';
import { useWebSocket } from '@/hooks/useWebSocket';
import { CHARACTER_CONFIGS } from '@/components/LegoCharacter/characters';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

interface ChatViewProps {
  sessionId: string;
  cliTool: CliTool;
  onSendInput: (data: string) => void;
}

function stripTerminalOutput(text: string): string {
  let s = text;
  // eslint-disable-next-line no-control-regex
  s = s.replace(/\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g, '');
  // eslint-disable-next-line no-control-regex
  s = s.replace(/\x1bP[^\x1b]*\x1b\\/g, '');
  // eslint-disable-next-line no-control-regex
  s = s.replace(/\x1b[\[\(][?!>]?[0-9;]*[A-Za-z~]/g, '');
  // eslint-disable-next-line no-control-regex
  s = s.replace(/\x1b[=>NOMDHc78]/g, '');
  // eslint-disable-next-line no-control-regex
  s = s.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '');
  s = s.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  s = s.replace(/[╭╮╰╯│─┌┐└┘├┤┬┴┼]/g, '');
  s = s.replace(/[ \t]+\n/g, '\n');
  s = s.replace(/\n{3,}/g, '\n\n');
  return s.trim();
}

function isUserPromptLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed || trimmed.length < 2) return false;
  return (
    /^>\s/.test(trimmed) ||
    trimmed.startsWith('❯ ') ||
    /^\$\s/.test(trimmed)
  );
}

export const ChatView = ({ sessionId, cliTool, onSendInput }: ChatViewProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const bufferRef = useRef('');
  const msgCounterRef = useRef(0);
  const { subscribe } = useWebSocket();
  const config = CHARACTER_CONFIGS[cliTool];

  const flush = useCallback(() => {
    const raw = bufferRef.current;
    if (!raw) return;
    bufferRef.current = '';

    const clean = stripTerminalOutput(raw);
    if (!clean) return;

    const lines = clean.split('\n').filter((l) => l.trim().length > 0);
    if (lines.length === 0) return;

    let currentRole: 'user' | 'assistant' = 'assistant';
    let chunk = '';

    const newMsgs: ChatMessage[] = [];
    for (const line of lines) {
      const lineRole = isUserPromptLine(line) ? 'user' : 'assistant';
      if (lineRole !== currentRole && chunk.trim()) {
        msgCounterRef.current += 1;
        newMsgs.push({
          id: `${sessionId}-${msgCounterRef.current}`,
          role: currentRole,
          content: chunk.trim(),
          timestamp: Date.now(),
        });
        chunk = '';
      }
      currentRole = lineRole;
      chunk += line + '\n';
    }
    if (chunk.trim()) {
      msgCounterRef.current += 1;
      newMsgs.push({
        id: `${sessionId}-${msgCounterRef.current}`,
        role: currentRole,
        content: chunk.trim(),
        timestamp: Date.now(),
      });
    }

    if (newMsgs.length > 0) {
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (
          last &&
          newMsgs.length === 1 &&
          last.role === newMsgs[0].role &&
          last.role === 'assistant' &&
          Date.now() - last.timestamp < 2000
        ) {
          const merged = [...prev];
          merged[merged.length - 1] = {
            ...last,
            content: last.content + '\n' + newMsgs[0].content,
            timestamp: Date.now(),
          };
          return merged;
        }
        return [...prev, ...newMsgs];
      });
    }
  }, [sessionId]);

  useEffect(() => {
    const flushTimer = setInterval(flush, 400);

    const unsubOutput = subscribe('session:output', (msg) => {
      if (msg.type === 'session:output' && msg.sessionId === sessionId) {
        bufferRef.current += msg.data;
      }
    });

    const unsubError = subscribe('session:error', (msg) => {
      if (msg.type === 'session:error' && msg.sessionId === sessionId) {
        msgCounterRef.current += 1;
        setMessages((prev) => [
          ...prev,
          {
            id: `${sessionId}-err-${msgCounterRef.current}`,
            role: 'system',
            content: msg.error,
            timestamp: Date.now(),
          },
        ]);
      }
    });

    return () => {
      clearInterval(flushTimer);
      unsubOutput();
      unsubError();
    };
  }, [sessionId, subscribe, flush]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSendInput(input + '\r');
    msgCounterRef.current += 1;
    setMessages((prev) => [
      ...prev,
      {
        id: `${sessionId}-user-${msgCounterRef.current}`,
        role: 'user',
        content: input.trim(),
        timestamp: Date.now(),
      },
    ]);
    setInput('');
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div
        ref={scrollRef}
        className="flex-1 space-y-3 overflow-y-auto p-3"
      >
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 text-center text-sm text-lego-text-dim">
            <div
              className="mb-2 flex h-10 w-10 items-center justify-center rounded-full text-lg font-bold text-white"
              style={{ background: config.color }}
            >
              {config.name[0]}
            </div>
            <p>Waiting for {config.name} output...</p>
          </div>
        )}
        {messages.map((msg) => (
          <ChatBubble key={msg.id} message={msg} cliColor={config.color} />
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex shrink-0 items-center gap-2 border-t border-lego-border bg-lego-surface px-3 py-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Message ${config.name}...`}
          className="flex-1 rounded-md border border-lego-border bg-lego-darker px-3 py-2 text-sm text-lego-text outline-none placeholder:text-lego-text-dim focus:ring-2 focus:ring-lego-blue"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="rounded-md px-4 py-2 text-sm font-medium text-white transition hover:brightness-110 disabled:opacity-40"
          style={{ background: config.color }}
        >
          Send
        </button>
      </form>
    </div>
  );
};
