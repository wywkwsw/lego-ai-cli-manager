import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

describe("api — BUG-005 request deduplication", () => {
  let api: typeof import("./api").api;

  beforeEach(async () => {
    vi.resetModules();
    let callCount = 0;
    globalThis.fetch = vi.fn(() => {
      callCount++;
      return Promise.resolve(
        new Response(
          JSON.stringify([{ id: `proj-${callCount}`, name: "test" }]),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        ),
      );
    }) as unknown as typeof fetch;

    const mod = await import("./api");
    api = mod.api;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should deduplicate concurrent identical GET requests", async () => {
    const [r1, r2] = await Promise.all([api.getProjects(), api.getProjects()]);

    expect(fetch).toHaveBeenCalledTimes(1);
    expect(r1).toEqual(r2);
  });

  it("should allow sequential requests after first resolves", async () => {
    await api.getProjects();
    await api.getProjects();

    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("should not deduplicate different endpoints", async () => {
    globalThis.fetch = vi.fn((url: string | URL | Request) => {
      const urlStr = typeof url === "string" ? url : url.toString();
      if (urlStr.includes("sessions")) {
        return Promise.resolve(
          new Response(JSON.stringify([]), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }),
        );
      }
      return Promise.resolve(
        new Response(JSON.stringify([]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );
    }) as unknown as typeof fetch;

    await Promise.all([api.getProjects(), api.getSessions()]);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
