import { useCallback, useEffect } from "react";
import "./index.css";
import { AppLayout } from "@/components/Layout/AppLayout";
import { ErrorBoundary } from "@/components/ErrorBoundary/ErrorBoundary";
import { LegoMap } from "@/components/LegoMap/LegoMap";
import { TaskPanel } from "@/components/TaskPanel/TaskPanel";
import { HybridTerminal } from "@/components/Terminal/HybridTerminal";
import { CharacterGallery } from "@/components/LegoCharacter/CharacterGallery";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { api } from "@/services/api";
import { useProjectStore } from "@/stores/projectStore";
import { useSessionStore } from "@/stores/sessionStore";

export const App = () => {
  const fetchProjects = useProjectStore((s) => s.fetchProjects);
  const selectedProjectId = useProjectStore((s) => s.selectedProjectId);
  const activeSessionId = useSessionStore((s) => s.activeSessionId);
  const setActiveSession = useSessionStore((s) => s.setActiveSession);
  const addSession = useSessionStore((s) => s.addSession);
  const sessions = useSessionStore((s) => s.sessions);

  useEffect(() => {
    void fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    let cancelled = false;
    api
      .getSessions()
      .then((list) => {
        if (cancelled) return;
        list.forEach((s) =>
          addSession({
            id: s.id,
            projectId: s.projectId,
            cliTool: s.cliTool,
            status: s.status,
          }),
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [addSession]);

  const toggleTerminal = useCallback(() => {
    if (activeSessionId) {
      setActiveSession(null);
    } else {
      const first = Array.from(sessions.values()).find(
        (s) => s.status === "running" || s.status === "starting",
      );
      if (first) setActiveSession(first.id);
    }
  }, [activeSessionId, sessions, setActiveSession]);

  const closeTerminal = useCallback(() => {
    if (activeSessionId) setActiveSession(null);
  }, [activeSessionId, setActiveSession]);

  useKeyboardShortcuts({
    onToggleTerminal: toggleTerminal,
    onCloseTerminal: closeTerminal,
  });

  const galleryCharacters = Array.from(sessions.values())
    .filter((s) => s.status === "running" || s.status === "starting")
    .map((s) => ({
      cliTool: s.cliTool,
      state: (s.status === "starting" ? "walking" : "working") as
        | "walking"
        | "working",
      sessionId: s.id,
    }));

  return (
    <ErrorBoundary>
      <AppLayout>
        <div className="flex h-full min-h-0 gap-0">
          <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
            <ErrorBoundary>
              <LegoMap />
            </ErrorBoundary>

            {galleryCharacters.length > 0 && (
              <div className="border-t border-lego-border bg-lego-surface/30 px-4">
                <CharacterGallery
                  characters={galleryCharacters}
                  onCharacterClick={(_cliTool, sessionId) => {
                    if (sessionId) setActiveSession(sessionId);
                  }}
                />
              </div>
            )}

            {selectedProjectId && (
              <div className="p-4">
                <TaskPanel projectId={selectedProjectId} />
              </div>
            )}
          </div>

          {activeSessionId && (
            <aside className="flex w-[min(55%,680px)] min-w-[340px] shrink-0 flex-col border-l border-lego-border bg-lego-dark p-3">
              <ErrorBoundary>
                <HybridTerminal
                  sessionId={activeSessionId}
                  onClose={closeTerminal}
                />
              </ErrorBoundary>
            </aside>
          )}
        </div>
      </AppLayout>
    </ErrorBoundary>
  );
};
