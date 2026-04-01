import { motion } from "framer-motion";
import { useMemo, useState, type ReactNode } from "react";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useSessionStore } from "@/stores/sessionStore";

type AppLayoutProps = {
  children: ReactNode;
};

export const AppLayout = ({ children }: AppLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { status } = useWebSocket();
  const sessions = useSessionStore((s) => s.sessions);
  const setActiveSession = useSessionStore((s) => s.setActiveSession);
  const activeSessionId = useSessionStore((s) => s.activeSessionId);

  const sessionList = useMemo(() => Array.from(sessions.values()), [sessions]);

  const statusLabel =
    status === "open"
      ? "Connected"
      : status === "connecting"
        ? "Connecting…"
        : status === "error"
          ? "Connection error"
          : "Disconnected";

  const statusDot =
    status === "open"
      ? "bg-lego-green"
      : status === "connecting"
        ? "bg-lego-yellow animate-pulse"
        : "bg-lego-red";

  return (
    <div className="flex h-screen min-h-0 flex-col bg-lego-darker text-lego-text">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-lego-border bg-lego-dark px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-lego-red text-sm font-bold text-white shadow-lg">
            L
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight">
              LEGO AI CLI Manager
            </h1>
            <p className="text-xs text-lego-text-dim">
              Orchestrate AI CLIs across your projects
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen((o) => !o)}
          className="rounded-md border border-lego-border bg-lego-surface px-3 py-1.5 text-sm text-lego-text transition hover:bg-lego-surface-light"
        >
          {sidebarOpen ? "Hide sessions" : "Show sessions"}
        </button>
      </header>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <motion.aside
          aria-hidden={!sidebarOpen}
          {...(!sidebarOpen ? { inert: true as unknown as boolean } : {})}
          initial={false}
          animate={{
            width: sidebarOpen ? 240 : 0,
            opacity: sidebarOpen ? 1 : 0,
          }}
          transition={{ type: "spring", stiffness: 320, damping: 32 }}
          className="flex shrink-0 flex-col overflow-hidden border-r border-lego-border bg-lego-surface"
        >
          <div className="w-60 shrink-0 overflow-y-auto p-3">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-lego-text-dim">
              Active sessions
            </h2>
            {sessionList.length === 0 ? (
              <p className="text-sm text-lego-text-dim">No active sessions</p>
            ) : (
              <ul className="space-y-1">
                {sessionList.map((sess) => (
                  <li key={sess.id}>
                    <button
                      type="button"
                      onClick={() => setActiveSession(sess.id)}
                      className={`w-full rounded-md px-2 py-2 text-left text-sm transition ${
                        activeSessionId === sess.id
                          ? "bg-lego-blue/30 text-lego-text ring-1 ring-lego-blue"
                          : "text-lego-text-dim hover:bg-lego-surface-light hover:text-lego-text"
                      }`}
                    >
                      <div className="font-mono text-xs text-lego-text">
                        {sess.cliTool}
                      </div>
                      <div className="truncate text-[11px] text-lego-text-dim">
                        {sess.id.slice(0, 8)}… · {sess.status}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </motion.aside>

        <main className="min-w-0 flex-1 overflow-hidden">{children}</main>
      </div>

      <footer className="flex h-8 shrink-0 items-center justify-between border-t border-lego-border bg-lego-dark px-3 text-xs text-lego-text-dim">
        <div className="flex items-center gap-1">
          <span
            className={`mr-1.5 inline-block h-2 w-2 rounded-full ${statusDot}`}
            aria-hidden
          />
          <span>{statusLabel}</span>
          {sessionList.length > 0 && (
            <span className="ml-3 rounded-full bg-lego-surface px-2 py-0.5 text-[10px]">
              {sessionList.filter((s) => s.status === "running").length} active
            </span>
          )}
        </div>
        <div className="hidden items-center gap-3 sm:flex">
          <kbd className="rounded border border-lego-border bg-lego-surface px-1.5 py-0.5 font-mono text-[10px]">
            Ctrl+`
          </kbd>
          <span>Toggle terminal</span>
          <kbd className="rounded border border-lego-border bg-lego-surface px-1.5 py-0.5 font-mono text-[10px]">
            Esc
          </kbd>
          <span>Close</span>
        </div>
      </footer>
    </div>
  );
};
