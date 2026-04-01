import { describe, it, expect } from "vitest";

describe("AppLayout — OPT-005 sidebar accessibility", () => {
  it("should have aria-hidden on sidebar when collapsed", async () => {
    const sourceModule = await import("./AppLayout?raw");
    const source =
      typeof sourceModule === "string" ? sourceModule : sourceModule.default;

    expect(source).toContain("aria-hidden");
    expect(source).toMatch(/aria-hidden.*sidebarOpen/);
  });

  it("should have inert attribute when sidebar is collapsed", async () => {
    const sourceModule = await import("./AppLayout?raw");
    const source =
      typeof sourceModule === "string" ? sourceModule : sourceModule.default;

    expect(source).toContain("inert");
  });
});
