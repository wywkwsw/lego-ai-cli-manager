import type { Project } from '@ai-cli-manager/shared';
import { create } from 'zustand';
import { api } from '@/services/api';

interface ProjectStore {
  projects: Project[];
  loading: boolean;
  error: string | null;
  fetchProjects: () => Promise<void>;
  addProject: (data: {
    name: string;
    path: string;
    color?: string;
    defaultCli?: string;
  }) => Promise<void>;
  updateProject: (id: string, data: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  selectedProjectId: string | null;
  selectProject: (id: string | null) => void;
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  projects: [],
  loading: false,
  error: null,
  selectedProjectId: null,

  fetchProjects: async () => {
    set({ loading: true, error: null });
    try {
      const projects = await api.getProjects();
      set({ projects, loading: false });
      const { selectedProjectId } = get();
      if (
        selectedProjectId &&
        !projects.some((p) => p.id === selectedProjectId)
      ) {
        set({ selectedProjectId: null });
      }
    } catch (e) {
      set({
        loading: false,
        error: e instanceof Error ? e.message : 'Failed to load projects',
      });
    }
  },

  addProject: async (data) => {
    set({ error: null });
    try {
      const project = await api.addProject(data);
      set((s) => ({ projects: [...s.projects, project] }));
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : 'Failed to add project',
      });
      throw e;
    }
  },

  updateProject: async (id, data) => {
    set({ error: null });
    try {
      const updated = await api.updateProject(id, data);
      set((s) => ({
        projects: s.projects.map((p) => (p.id === id ? updated : p)),
      }));
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : 'Failed to update project',
      });
      throw e;
    }
  },

  deleteProject: async (id) => {
    set({ error: null });
    try {
      await api.deleteProject(id);
      set((s) => ({
        projects: s.projects.filter((p) => p.id !== id),
        selectedProjectId:
          s.selectedProjectId === id ? null : s.selectedProjectId,
      }));
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : 'Failed to delete project',
      });
      throw e;
    }
  },

  selectProject: (id) => set({ selectedProjectId: id }),
}));
