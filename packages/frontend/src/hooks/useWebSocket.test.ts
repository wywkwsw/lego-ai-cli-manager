import { describe, it, expect } from "vitest";

describe("useWebSocket — BUG-006 fix verification", () => {
  it('should initialize clientStatus as "connecting" instead of "closed"', async () => {
    const sourceModule = await import("./useWebSocket?raw");
    const source =
      typeof sourceModule === "string" ? sourceModule : sourceModule.default;

    const initPattern =
      /let clientStatus:\s*WsConnectionStatus\s*=\s*'connecting'/;
    expect(source).toMatch(initPattern);
  });

  it('should not initialize clientStatus as "closed"', async () => {
    const sourceModule = await import("./useWebSocket?raw");
    const source =
      typeof sourceModule === "string" ? sourceModule : sourceModule.default;

    const badPattern = /let clientStatus:\s*WsConnectionStatus\s*=\s*'closed'/;
    expect(source).not.toMatch(badPattern);
  });
});
