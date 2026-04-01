import { describe, it, expect } from "vitest";

describe("HybridTerminal — OPT-003 lazy load xterm.js", () => {
  it("should use React.lazy for TerminalView import", async () => {
    const sourceModule = await import("./HybridTerminal?raw");
    const source =
      typeof sourceModule === "string" ? sourceModule : sourceModule.default;

    expect(source).toMatch(/React\.lazy|lazy\(/);
  });

  it("should wrap lazy TerminalView in Suspense", async () => {
    const sourceModule = await import("./HybridTerminal?raw");
    const source =
      typeof sourceModule === "string" ? sourceModule : sourceModule.default;

    expect(source).toContain("Suspense");
  });

  it("should not eagerly import TerminalView at top level", async () => {
    const sourceModule = await import("./HybridTerminal?raw");
    const source =
      typeof sourceModule === "string" ? sourceModule : sourceModule.default;

    const eagerImport = /^import\s+.*TerminalView.*from/m;
    expect(source).not.toMatch(eagerImport);
  });
});
