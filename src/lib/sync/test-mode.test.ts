import { describe, expect, it } from "vitest";
import { TEST_OWNER, testModeDecision, type TestModeEnv } from "./test-mode";

const env = (over: Partial<TestModeEnv> = {}): TestModeEnv => ({
  dev: true, native: false, hostname: "localhost", search: "?test=1", flagged: false, owner: null, ...over,
});

describe("testModeDecision", () => {
  it("starts on localhost in dev with ?test=1 and remembers it for the tab", () => {
    expect(testModeDecision(env())).toEqual({ on: true, flag: "set" });
    expect(testModeDecision(env({ search: "", flagged: true }))).toEqual({ on: true });
    expect(testModeDecision(env({ hostname: "127.0.0.1" })).on).toBe(true);
  });

  it("never starts in a build, in the native app or on a real domain", () => {
    expect(testModeDecision(env({ dev: false }))).toEqual({ on: false });
    expect(testModeDecision(env({ native: true }))).toEqual({ on: false });
    expect(testModeDecision(env({ hostname: "aiextracker.vercel.app" }))).toEqual({ on: false });
    expect(testModeDecision(env({ hostname: "192.168.1.5" }))).toEqual({ on: false });
  });

  it("stays off unless asked, and ?test=0 ends it", () => {
    expect(testModeDecision(env({ search: "" }))).toEqual({ on: false });
    expect(testModeDecision(env({ search: "?test=0", flagged: true }))).toEqual({ on: false, flag: "clear" });
  });

  it("refuses a browser that holds a real account's data, but reuses its own", () => {
    const d = testModeDecision(env({ owner: "real-user-id" }));
    expect(d.on).toBe(false);
    expect(d.refused).toMatch(/signed-in account/);
    expect(testModeDecision(env({ owner: TEST_OWNER, flagged: true, search: "" }))).toEqual({ on: true });
  });
});
