/**
 * Local test mode: open the app signed in as a fake user with sample data and no sync, so screens can be checked
 * in a browser without Google sign-in (Google refuses automated browsers). Open `http://localhost:8080/?test=1`;
 * the flag sticks for the tab (sessionStorage), `?test=0` ends it.
 *
 * It can only run in the dev server (`import.meta.env.DEV` is false in every build, so the APK and Vercel drop it),
 * in a browser (not the native app), on localhost. It refuses a browser that holds a real account's data, and it
 * marks the data it creates as owned by TEST_OWNER, so a later real sign-in in the same browser resets it instead
 * of uploading it.
 */
export const TEST_OWNER = "local-test";
export const TEST_FLAG = "extrack:test-mode";

export interface TestModeEnv {
  dev: boolean;
  native: boolean;
  hostname: string;
  search: string;
  /** The tab's sessionStorage flag from an earlier `?test=1`. */
  flagged: boolean;
  /** `extrack:owner:v1`: whose data this browser holds. */
  owner: string | null;
}

export interface TestModeDecision {
  on: boolean;
  /** What to do with the tab's flag. */
  flag?: "set" | "clear";
  /** Why test mode was asked for but not started. */
  refused?: string;
}

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export function testModeDecision(env: TestModeEnv): TestModeDecision {
  if (!env.dev || env.native || !LOCAL_HOSTS.has(env.hostname)) return { on: false };
  const q = new URLSearchParams(env.search).get("test");
  if (q === "0") return { on: false, flag: "clear" };
  const asked = q === "1" || env.flagged;
  if (!asked) return { on: false };
  if (env.owner && env.owner !== TEST_OWNER) {
    return { on: false, refused: "This browser holds a signed-in account's data. Use another browser profile or port for test mode." };
  }
  return q === "1" && !env.flagged ? { on: true, flag: "set" } : { on: true };
}
