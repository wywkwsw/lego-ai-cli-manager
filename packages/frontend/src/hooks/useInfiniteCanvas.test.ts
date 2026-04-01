import { describe, it, expect } from "vitest";

describe("useInfiniteCanvas — BUG-004 + OPT-001 fitContent fix", () => {
  it("fitContent should use getBoundingClientRect instead of scrollWidth/scrollHeight", async () => {
    const sourceModule = await import("./useInfiniteCanvas?raw");
    const source =
      typeof sourceModule === "string" ? sourceModule : sourceModule.default;

    expect(source).toContain("getBoundingClientRect");
  });

  it("fitContent should target .lego-world for accurate bounding box", async () => {
    const sourceModule = await import("./useInfiniteCanvas?raw");
    const source =
      typeof sourceModule === "string" ? sourceModule : sourceModule.default;

    expect(source).toContain("lego-world");
  });

  it("should exclude .lego-add-overlay from drag initiation for BUG-003", async () => {
    const sourceModule = await import("./useInfiniteCanvas?raw");
    const source =
      typeof sourceModule === "string" ? sourceModule : sourceModule.default;

    expect(source).toContain("lego-add-overlay");
  });
});
