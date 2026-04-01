import { lazy, Suspense } from "react";
import { useSessionStore } from "@/stores/sessionStore";

const TerminalView = lazy(() =>
  import("./TerminalView").then((m) => ({ default: m.TerminalView })),
);

interface HybridTerminalProps {
  sessionId: string;
  onClose: () => void;
}

export const HybridTerminal = ({ sessionId, onClose }: HybridTerminalProps) => {
  const entry = useSessionStore((s) => s.sessions.get(sessionId));

  return (
    <div className="flex h-full min-h-0 flex-col rounded-lg border border-lego-border bg-lego-darker">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-lego-border bg-lego-surface px-3 py-2">
        <div className="min-w-0">
          <span className="font-mono text-xs text-lego-text-dim">Terminal</span>
          <span className="ml-2 font-mono text-xs text-lego-text">
            {entry?.cliTool ?? "—"} · {sessionId.slice(0, 12)}…
          </span>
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
        <div className="w-full min-h-0 overflow-hidden">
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
      </div>
    </div>
  );
};
