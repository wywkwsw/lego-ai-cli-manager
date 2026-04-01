import type { Project, CliToolInfo, Session } from "@ai-cli-manager/shared";

const BASE_URL = "/api";

const inflightRequests = new Map<string, Promise<unknown>>();

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!res.ok) {
    let detail = text;
    try {
      const err = JSON.parse(text) as { message?: string; error?: string };
      detail = err.message ?? err.error ?? text;
    } catch {
      /* use raw text */
    }
    throw new Error(detail || res.statusText || `HTTP ${res.status}`);
  }
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}

async function request<T>(
  path: string,
  init?: RequestInit & { json?: unknown },
): Promise<T> {
  const method = init?.method?.toUpperCase() ?? "GET";
  const dedupeKey = method === "GET" ? `GET:${path}` : null;

  if (dedupeKey) {
    const inflight = inflightRequests.get(dedupeKey);
    if (inflight) return inflight as Promise<T>;
  }

  const headers = new Headers(init?.headers);
  if (init?.json !== undefined) {
    headers.set("Content-Type", "application/json");
  }
  const body =
    init?.json !== undefined ? JSON.stringify(init.json) : init?.body;

  const promise = fetch(`${BASE_URL}${path}`, {
    ...init,
    headers,
    body,
  }).then((res) => parseJson<T>(res));

  if (dedupeKey) {
    inflightRequests.set(dedupeKey, promise);
    promise.finally(() => inflightRequests.delete(dedupeKey));
  }

  return promise;
}

export const api = {
  async getProjects(): Promise<Project[]> {
    return request<Project[]>("/projects");
  },

  async addProject(data: {
    name: string;
    path: string;
    color?: string;
    defaultCli?: string;
  }): Promise<Project> {
    return request<Project>("/projects", { method: "POST", json: data });
  },

  async updateProject(id: string, data: Partial<Project>): Promise<Project> {
    return request<Project>(`/projects/${encodeURIComponent(id)}`, {
      method: "PUT",
      json: data,
    });
  },

  async deleteProject(id: string): Promise<void> {
    await request<unknown>(`/projects/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },

  async getSessions(): Promise<Session[]> {
    return request<Session[]>("/sessions");
  },

  async getCliTools(): Promise<CliToolInfo[]> {
    return request<CliToolInfo[]>("/cli-tools");
  },

  async pickFolder(): Promise<string | null> {
    const res = await fetch(`${BASE_URL}/pick-folder`, { method: "POST" });
    if (res.status === 204) return null;
    const data = (await res.json()) as { path: string };
    return data.path ?? null;
  },
};
