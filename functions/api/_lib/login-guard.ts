// Stops one caller from trying access keys again and again.
const MAX_FAILURES = 10;
const WINDOW_MS = 15 * 60 * 1000;

export type GuardEnv = { AICS_REPORT_TOKEN?: string; AICS_IDENTITY_DB?: D1Database };

export const TOO_MANY_TRIES = "Too many wrong access keys. Try again in 15 minutes.";

const hash = async (value: string) => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
};

/** Compares two secrets by their hashes, so the time taken says nothing about them. */
export const sameSecret = async (a: string, b: string) => (await hash(a)) === (await hash(b));

async function callerKey(request: Request, env: GuardEnv) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  // One IPv6 customer usually holds a whole /64, so that part identifies the caller.
  const network = ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip;
  return hash(`login-guard:${env.AICS_REPORT_TOKEN || ""}:${network}`);
}

export async function isLockedOut(request: Request, env: GuardEnv) {
  if (!env.AICS_IDENTITY_DB) return false;
  try {
    const row = await env.AICS_IDENTITY_DB
      .prepare("SELECT failures, window_started FROM login_failures WHERE caller = ?")
      .bind(await callerKey(request, env))
      .first<{ failures: number; window_started: number }>();
    return Boolean(row && row.failures >= MAX_FAILURES && Date.now() - row.window_started < WINDOW_MS);
  } catch (error) {
    console.error("login guard read failed", error);
    return false;
  }
}

export async function recordFailure(request: Request, env: GuardEnv) {
  if (!env.AICS_IDENTITY_DB) return;
  const now = Date.now();
  try {
    await env.AICS_IDENTITY_DB.batch([
      env.AICS_IDENTITY_DB.prepare("DELETE FROM login_failures WHERE window_started < ?").bind(now - WINDOW_MS),
      env.AICS_IDENTITY_DB
        .prepare("INSERT INTO login_failures (caller, failures, window_started) VALUES (?, 1, ?) ON CONFLICT(caller) DO UPDATE SET failures = failures + 1")
        .bind(await callerKey(request, env), now),
    ]);
  } catch (error) {
    console.error("login guard write failed", error);
  }
}
