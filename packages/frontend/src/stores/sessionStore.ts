import type { CliTool, SessionStatus } from '@ai-cli-manager/shared';
import { create } from 'zustand';

export type SessionEntry = {
  id: string;
  projectId: string;
  cliTool: CliTool;
  status: SessionStatus;
};

interface SessionStore {
  sessions: Map<string, SessionEntry>;
  activeSessionId: string | null;
  addSession: (session: SessionEntry) => void;
  updateSessionStatus: (id: string, status: SessionStatus) => void;
  removeSession: (id: string) => void;
  setActiveSession: (id: string | null) => void;
}

export const useSessionStore = create<SessionStore>((set) => ({
  sessions: new Map(),
  activeSessionId: null,

  addSession: (session) =>
    set((s) => {
      const next = new Map(s.sessions);
      next.set(session.id, session);
      return { sessions: next };
    }),

  updateSessionStatus: (id, status) =>
    set((s) => {
      const existing = s.sessions.get(id);
      if (!existing) return s;
      const next = new Map(s.sessions);
      next.set(id, { ...existing, status });
      return { sessions: next };
    }),

  removeSession: (id) =>
    set((s) => {
      const next = new Map(s.sessions);
      next.delete(id);
      return {
        sessions: next,
        activeSessionId: s.activeSessionId === id ? null : s.activeSessionId,
      };
    }),

  setActiveSession: (id) => set({ activeSessionId: id }),
}));
