import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";

vi.mock("@xterm/xterm", () => {
  class MockTerminal {
    loadAddon = vi.fn();
    open = vi.fn();
    onData = vi.fn(() => ({ dispose: vi.fn() }));
    write = vi.fn();
    dispose = vi.fn();
  }
  return { Terminal: MockTerminal };
});

vi.mock("@xterm/addon-fit", () => {
  class MockFitAddon {
    fit = vi.fn();
    proposeDimensions = vi.fn(() => ({ cols: 80, rows: 24 }));
  }
  return { FitAddon: MockFitAddon };
});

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
        sessions: new Map([
          [
            "test-session",
            {
              id: "test-session",
              cliTool: "codex",
              status: "running",
              projectId: "p1",
            },
          ],
        ]),
        activeSessionId: "test-session",
        addSession: vi.fn(),
        removeSession: vi.fn(),
        setActiveSession: vi.fn(),
        updateSessionStatus: vi.fn(),
      }),
  ),
}));

describe("TerminalView — BUG-002 headless mode", () => {
  it("should accept headless prop and hide its own header/close button", async () => {
    const { TerminalView } = await import("./TerminalView");
    const { container } = render(
      <TerminalView sessionId="test-session" onClose={vi.fn()} headless />,
    );

    expect(screen.queryByText(/Close/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Session/)).not.toBeInTheDocument();
    expect(
      container.querySelector('[class*="border-b"]'),
    ).not.toBeInTheDocument();
  });

  it("should show header when headless is false or not provided", async () => {
    const { TerminalView } = await import("./TerminalView");
    render(<TerminalView sessionId="test-session" onClose={vi.fn()} />);

    expect(screen.getByText("Close")).toBeInTheDocument();
  });
});
