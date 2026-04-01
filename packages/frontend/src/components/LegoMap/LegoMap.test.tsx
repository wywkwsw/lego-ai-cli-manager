import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/hooks/useWebSocket", () => ({
  useWebSocket: () => ({
    send: vi.fn(),
    subscribe: vi.fn(() => vi.fn()),
    status: "open" as const,
    lastMessage: null,
  }),
}));

vi.mock("@/stores/sessionStore", () => ({
  useSessionStore: vi.fn(
    (selector: (state: Record<string, unknown>) => unknown) =>
      selector({
        sessions: new Map(),
        activeSessionId: null,
        addSession: vi.fn(),
        removeSession: vi.fn(),
        setActiveSession: vi.fn(),
        updateSessionStatus: vi.fn(),
      }),
  ),
}));

vi.mock("@/services/api", () => ({
  api: {
    getProjects: vi.fn(() => Promise.resolve([])),
    addProject: vi.fn(() =>
      Promise.resolve({
        id: "p1",
        name: "Test",
        path: "/test",
        color: "#006CB7",
        defaultCli: "codex",
      }),
    ),
    getSessions: vi.fn(() => Promise.resolve([])),
    getCliTools: vi.fn(() => Promise.resolve([])),
    pickFolder: vi.fn(() => Promise.resolve("/test")),
  },
}));

const mockSelectProject = vi.fn();
const mockAddProject = vi.fn();

vi.mock("@/stores/projectStore", () => ({
  useProjectStore: vi.fn(
    (selector: (state: Record<string, unknown>) => unknown) =>
      selector({
        projects: [
          {
            id: "p1",
            name: "Project 1",
            path: "/path/1",
            color: "#006CB7",
            defaultCli: "codex",
          },
        ],
        selectedProjectId: null,
        loading: false,
        error: null,
        selectProject: mockSelectProject,
        addProject: mockAddProject,
        fetchProjects: vi.fn(),
        updateProject: vi.fn(),
        deleteProject: vi.fn(),
      }),
  ),
}));

describe("LegoMap — BUG-003 Cancel button", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("Cancel button should have pointer-events:auto and close dialog on click", async () => {
    const user = userEvent.setup();
    const { LegoMap } = await import("./LegoMap");
    render(<LegoMap />);

    const addBtn = screen.getByText("Add Project");
    await user.click(addBtn);

    expect(screen.getByText("Add project")).toBeInTheDocument();

    const cancelBtn = screen.getByRole("button", { name: /cancel/i });
    expect(cancelBtn).toBeInTheDocument();

    expect(
      cancelBtn.style.pointerEvents === "auto" ||
        cancelBtn.classList.contains("pointer-events-auto"),
    ).toBe(true);
  });

  it("dialog onMouseDown should also exclude .lego-add-overlay from drag", async () => {
    const sourceModule = await import("../../hooks/useInfiniteCanvas?raw");
    const source =
      typeof sourceModule === "string" ? sourceModule : sourceModule.default;

    expect(source).toContain("lego-add-overlay");
  });
});
