import type { CliTool } from "@ai-cli-manager/shared";
import { motion } from "framer-motion";
import { lazy, Suspense, useCallback, useState } from "react";
import { ChatView } from "@/components/ChatView/ChatView";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useSessionStore } from "@/stores/sessionStore";

const TerminalView = lazy(() =>
  import("./TerminalView").then((m) => ({ default: m.TerminalView })),
);

type ViewMode = "chat" | "terminal" | "split";

interface HybridTerminalProps {
  sessionId: string;
  onClose: () => void;
}

export const HybridTerminal = ({ sessionId, onClose }: HybridTerminalProps) => {
  const [mode, setMode] = useState<ViewMode>("split");
  const { send } = useWebSocket();
  const entry = useSessionStore((s) => s.sessions.get(sessionId));
  const cliTool = (entry?.cliTool ?? "codex") as CliTool;

  const handleSendInput = useCallback(
    (data: string) => {
      send({ type: "session:input", sessionId, data });
    },
    [send, sessionId],
  );

  const modeButtons: { id: ViewMode; label: string }[] = [
    { id: "chat", label: "Chat" },
    { id: "split", label: "Split" },
    { id: "terminal", label: "Terminal" },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col rounded-lg border border-lego-border bg-lego-darker">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-lego-border bg-lego-surface px-3 py-2">
        <div className="flex items-center gap-2">
          {modeButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setMode(btn.id)}
              className={`relative rounded-md px-3 py-1 text-xs font-medium transition ${
                mode === btn.id
                  ? "text-lego-text"
                  : "text-lego-text-dim hover:text-lego-text"
              }`}
            >
              {mode === btn.id && (
                <motion.div
                  layoutId="hybrid-tab-indicator"
                  className="absolute inset-0 rounded-md bg-lego-surface-light"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10">{btn.label}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 rounded-md bg-lego-red/90 px-3 py-1 text-xs font-medium text-white transition hover:bg-lego-red"
        >
          Close
        </button>
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {(mode === "chat" || mode === "split") && (
          <div
            className={`min-h-0 overflow-hidden ${
              mode === "split" ? "w-1/2 border-r border-lego-border" : "w-full"
            }`}
          >
            <ChatView
              sessionId={sessionId}
              cliTool={cliTool}
              onSendInput={handleSendInput}
            />
          </div>
        )}
        {(mode === "terminal" || mode === "split") && (
          <div
            className={`min-h-0 overflow-hidden ${
              mode === "split" ? "w-1/2" : "w-full"
            }`}
          >
            <Suspense
              fallback={
                <div className="flex h-full items-center justify-center text-sm text-lego-text-dim">
                  Loading terminal…
                </div>
              }
            >
              <TerminalView sessionId={sessionId} onClose={onClose} headless />
            </Suspense>
          </div>
        )}
      </div>
    </div>
  );
};
