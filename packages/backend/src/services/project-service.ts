import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

import { nanoid } from 'nanoid';

import type { Project } from '@ai-cli-manager/shared';

const CONFIG_DIR = path.join(os.homedir(), '.ai-cli-manager');
const PROJECTS_FILE = path.join(CONFIG_DIR, 'projects.json');

function ensureConfigDir(): void {
  if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
  }
}

function readProjectsFile(): Project[] {
  ensureConfigDir();
  if (!fs.existsSync(PROJECTS_FILE)) {
    fs.writeFileSync(PROJECTS_FILE, '[]', 'utf8');
    return [];
  }
  const raw = fs.readFileSync(PROJECTS_FILE, 'utf8');
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed as Project[];
  } catch {
    return [];
  }
}

export function loadProjects(): Project[] {
  return readProjectsFile();
}

export function saveProjects(projects: Project[]): void {
  ensureConfigDir();
  fs.writeFileSync(PROJECTS_FILE, JSON.stringify(projects, null, 2), 'utf8');
}

export function getProjects(): Project[] {
  return loadProjects();
}

export function getProject(id: string): Project | undefined {
  return loadProjects().find((p) => p.id === id);
}

export function addProject(data: Omit<Project, 'id' | 'createdAt'>): Project {
  const projects = loadProjects();
  const project: Project = {
    ...data,
    id: nanoid(),
    createdAt: new Date().toISOString()
  };
  projects.push(project);
  saveProjects(projects);
  return project;
}

export function updateProject(id: string, data: Partial<Project>): Project | null {
  const projects = loadProjects();
  const index = projects.findIndex((p) => p.id === id);
  if (index === -1) {
    return null;
  }
  const updated = { ...projects[index], ...data, id: projects[index].id };
  projects[index] = updated;
  saveProjects(projects);
  return updated;
}

export function deleteProject(id: string): boolean {
  const projects = loadProjects();
  const next = projects.filter((p) => p.id !== id);
  if (next.length === projects.length) {
    return false;
  }
  saveProjects(next);
  return true;
}
