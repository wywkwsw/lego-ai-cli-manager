import { useCallback, useEffect, useRef, useState } from 'react';
import type { CliTool, CliToolInfo } from '@ai-cli-manager/shared';
import { useWebSocket } from '@/hooks/useWebSocket';
import { api } from '@/services/api';
import { useProjectStore } from '@/stores/projectStore';
import { useSessionStore } from '@/stores/sessionStore';

type TaskPanelProps = {
  projectId: string;
};

export const TaskPanel = ({ projectId }: TaskPanelProps) => {
  const projects = useProjectStore((s) => s.projects);
  const sessions = useSessionStore((s) => s.sessions);
  const addSession = useSessionStore((s) => s.addSession);
  const removeSession = useSessionStore((s) => s.removeSession);
  const setActiveSession = useSessionStore((s) => s.setActiveSession);
  const updateSessionStatus = useSessionStore((s) => s.updateSessionStatus);
  const { send, subscribe } = useWebSocket();

  const project = projects.find((p) => p.id === projectId);
  const [tools, setTools] = useState<CliToolInfo[]>([]);
  const [selectedCli, setSelectedCli] = useState<CliTool | null>(null);
  const [taskNote, setTaskNote] = useState('');
  const [launching, setLaunching] = useState(false);
  const pendingRef = useRef<{ projectId: string; cliTool: CliTool } | null>(
    null,
  );

  useEffect(() => {
    let cancelled = false;
    api
      .getCliTools()
      .then((list) => {
        if (!cancelled) setTools(list);
      })
      .catch(() => {
        if (!cancelled) setTools([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (project) {
      setSelectedCli((prev) => prev ?? project.defaultCli);
    }
  }, [project]);

  useEffect(() => {
    return subscribe('session:created', (msg) => {
      if (msg.type !== 'session:created') return;
      const pending = pendingRef.current;
      if (!pending || pending.projectId !== projectId) return;
      addSession({
        id: msg.sessionId,
        projectId: pending.projectId,
        cliTool: pending.cliTool,
        status: 'starting',
      });
      pendingRef.current = null;
      setLaunching(false);
      setActiveSession(msg.sessionId);
    });
  }, [addSession, projectId, setActiveSession, subscribe]);

  useEffect(() => {
    return subscribe('session:status', (msg) => {
      if (msg.type !== 'session:status') return;
      updateSessionStatus(msg.sessionId, msg.status);
    });
  }, [subscribe, updateSessionStatus]);

  const projectSessions = Array.from(sessions.values()).filter(
    (s) => s.projectId === projectId && s.status !== 'closed',
  );

  const handleLaunch = useCallback(() => {
    if (!project || !selectedCli || launching) return;
    pendingRef.current = { projectId, cliTool: selectedCli };
    setLaunching(true);
    send({ type: 'session:create', projectId, cliTool: selectedCli });
  }, [launching, project, projectId, selectedCli, send]);

  if (!project) {
    return (
      <div className="rounded-lg border border-lego-border bg-lego-surface p-4 text-sm text-lego-text-dim">
        Project not found.
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-lg border border-lego-border bg-lego-surface p-4">
      <div>
        <h3 className="text-lg font-semibold text-lego-text">{project.name}</h3>
        <p className="mt-1 truncate font-mono text-xs text-lego-text-dim">
          {project.path}
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-[140px] flex-1 flex-col gap-1 text-sm">
          <span className="text-lego-text-dim">CLI tool</span>
          <select
            value={selectedCli ?? ''}
            onChange={(e) => setSelectedCli(e.target.value as CliTool)}
            className="rounded-md border border-lego-border bg-lego-darker px-3 py-2 font-mono text-sm text-lego-text outline-none focus:ring-2 focus:ring-lego-blue"
          >
            {tools.length === 0 ? (
              <option value={project.defaultCli}>{project.defaultCli}</option>
            ) : (
              tools.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                  {!t.installed ? ' (not installed)' : ''}
                </option>
              ))
            )}
          </select>
        </label>

        <label className="min-w-[200px] flex-[2] flex flex-col gap-1 text-sm">
          <span className="text-lego-text-dim">Task (optional)</span>
          <input
            type="text"
            value={taskNote}
            onChange={(e) => setTaskNote(e.target.value)}
            placeholder="Describe what to run…"
            className="rounded-md border border-lego-border bg-lego-darker px-3 py-2 text-sm text-lego-text outline-none placeholder:text-lego-text-dim focus:ring-2 focus:ring-lego-blue"
          />
        </label>

        <button
          type="button"
          onClick={handleLaunch}
          disabled={!selectedCli || launching}
          className="rounded-md bg-lego-blue px-4 py-2 text-sm font-medium text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {launching ? 'Launching…' : 'Launch'}
        </button>
      </div>

      <div>
        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-lego-text-dim">
          Sessions for this project
        </h4>
        {projectSessions.length === 0 ? (
          <p className="text-sm text-lego-text-dim">No sessions yet.</p>
        ) : (
          <ul className="space-y-2">
            {projectSessions.map((s) => (
              <li
                key={s.id}
                className="flex items-center justify-between rounded-md border border-lego-border bg-lego-darker px-3 py-2"
              >
                <div>
                  <div className="font-mono text-sm text-lego-text">
                    {s.cliTool}
                  </div>
                  <div className="font-mono text-[11px] text-lego-text-dim">
                    {s.id} · {s.status}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    send({ type: 'session:close', sessionId: s.id });
                    removeSession(s.id);
                  }}
                  className="text-xs text-lego-red hover:underline"
                >
                  Dismiss
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
