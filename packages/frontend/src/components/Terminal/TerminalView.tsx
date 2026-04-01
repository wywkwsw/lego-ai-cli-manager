import { useEffect } from "react";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useTerminal } from "@/hooks/useTerminal";
import { useSessionStore } from "@/stores/sessionStore";

type TerminalViewProps = {
  sessionId: string;
  onClose: () => void;
  headless?: boolean;
};

export const TerminalView = ({
  sessionId,
  onClose,
  headless = false,
}: TerminalViewProps) => {
  const { send } = useWebSocket();
  const { terminalRef, fitTerminal } = useTerminal(sessionId);
  const entry = useSessionStore((s) => s.sessions.get(sessionId));

  useEffect(() => {
    const t = window.setTimeout(() => fitTerminal(), 0);
    return () => clearTimeout(t);
  }, [fitTerminal]);

  const handleClose = () => {
    send({ type: "session:close", sessionId });
    onClose();
  };

  if (headless) {
    return (
      <div className="flex h-full min-h-0 flex-col">
        <div
          ref={terminalRef}
          className="min-h-0 flex-1 overflow-hidden p-2"
          style={{ minHeight: "200px" }}
        />
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col rounded-lg border border-lego-border bg-lego-darker">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-lego-border bg-lego-surface px-3 py-2">
        <div className="min-w-0">
          <div className="truncate font-mono text-xs text-lego-text-dim">
            Session
          </div>
          <div className="truncate font-mono text-sm text-lego-text">
            {entry?.cliTool ?? "—"} · {sessionId.slice(0, 12)}…
          </div>
        </div>
        <button
          type="button"
          onClick={handleClose}
          className="shrink-0 rounded-md bg-lego-red/90 px-3 py-1 text-xs font-medium text-white transition hover:bg-lego-red"
        >
          Close
        </button>
      </div>
      <div
        ref={terminalRef}
        className="min-h-0 flex-1 overflow-hidden p-2"
        style={{ minHeight: "200px" }}
      />
    </div>
  );
};
