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
  }),
}));

describe("useTerminal — BUG-001 fix verification", () => {
  it("should defer initial fit() via requestAnimationFrame", async () => {
    const sourceModule = await import("./useTerminal?raw");
    const source =
      typeof sourceModule === "string" ? sourceModule : sourceModule.default;

    expect(source).toContain("requestAnimationFrame");
    const syncFitPattern = /fitAddonRef\.current = fit;\s*\n\s*fit\.fit\(\)/;
    expect(source).not.toMatch(syncFitPattern);
  });

  it("should guard ResizeObserver against zero-dimension containers", async () => {
    const sourceModule = await import("./useTerminal?raw");
    const source =
      typeof sourceModule === "string" ? sourceModule : sourceModule.default;

    expect(source).toContain("clientWidth");
    expect(source).toContain("clientHeight");
  });

  it("should debounce ResizeObserver callback", async () => {
    const sourceModule = await import("./useTerminal?raw");
    const source =
      typeof sourceModule === "string" ? sourceModule : sourceModule.default;

    expect(source).toMatch(/setTimeout/);
    expect(source).toMatch(/clearTimeout/);
    expect(source).toMatch(/resizeTimeout/);
  });

  it("should render and attach terminal to container ref", async () => {
    const { useTerminal } = await import("./useTerminal");
    const { renderHook } = await import("@testing-library/react");

    const { result } = renderHook(() => useTerminal("session-abc"));

    expect(result.current.terminalRef).toBeDefined();
    expect(result.current.fitTerminal).toBeInstanceOf(Function);
  });
});
