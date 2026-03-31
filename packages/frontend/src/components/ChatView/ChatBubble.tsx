import ReactMarkdown from 'react-markdown';
import type { ChatMessage } from './ChatView';

interface ChatBubbleProps {
  message: ChatMessage;
  cliColor: string;
}

export const ChatBubble = ({ message, cliColor }: ChatBubbleProps) => {
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';

  if (isSystem) {
    return (
      <div className="flex justify-center">
        <div className="max-w-[90%] rounded-lg border border-red-800/40 bg-red-900/20 px-3 py-2 text-xs text-red-300">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isUser
            ? 'rounded-br-md bg-lego-blue/90 text-white'
            : 'rounded-bl-md border border-lego-border bg-lego-surface-light text-lego-text'
        }`}
        style={
          isUser
            ? undefined
            : { borderLeftColor: cliColor, borderLeftWidth: '3px' }
        }
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : (
          <div className="chat-bubble-content prose prose-sm prose-invert max-w-none [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-lego-darker [&_pre]:p-2 [&_pre]:text-xs [&_code]:rounded [&_code]:bg-lego-darker [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-xs">
            <ReactMarkdown>{message.content}</ReactMarkdown>
          </div>
        )}
        <div className="mt-1 text-[10px] opacity-50">
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>
      </div>
    </div>
  );
};
