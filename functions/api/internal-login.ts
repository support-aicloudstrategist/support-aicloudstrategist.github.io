import { authorizeInternal, sha256Hex, type InternalAuthEnv } from "./_lib/internal-auth";
import { isLockedOut, recordFailure } from "./_lib/login-guard";
import { checkPassword, hashPassword, randomToken } from "./_lib/password";

const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

/** Sign in. With new_password it also changes the password, which a first sign-in has to do. */
export const onRequestPost: PagesFunction<InternalAuthEnv> = async ({ request, env }) => {
  const db = env.AICS_IDENTITY_DB;
  if (!db) return json({ ok: false, code: "storage_unavailable", error: "Sign in is not set up yet." }, 503);
  let body: any;
  try { body = await request.json(); } catch { return json({ ok: false, code: "invalid_json", error: "Please try again." }, 400); }
  const loginId = String(body?.login_id ?? "").trim().toLowerCase().slice(0, 40);
  const password = String(body?.password ?? "").slice(0, 200);
  const next = body?.new_password === undefined ? null : String(body.new_password).slice(0, 200);
  if (!loginId || !password) return json({ ok: false, code: "missing", error: "Write your login ID and password." }, 400);
  if (await isLockedOut(request, env)) return json({ ok: false, code: "too_many_tries", error: "Too many wrong tries. Please wait 15 minutes." }, 429);

  const user = await db.prepare("SELECT id, name, password_hash, must_change FROM internal_users WHERE login_id = ? AND status = 'active'").bind(loginId).first<{ id: string; name: string; password_hash: string; must_change: number }>();
  if (!(await checkPassword(password, user?.password_hash)) || !user) {
    await recordFailure(request, env);
    return json({ ok: false, code: "wrong_login", error: "The login ID or password is not right." }, 401);
  }
  if (next === null && user.must_change) return json({ ok: false, code: "choose_password", error: "Choose your own password." }, 409);
  if (next !== null) {
    if (next.length < 10) return json({ ok: false, code: "weak_password", error: "Use at least 10 letters or numbers." }, 400);
    if (next === password) return json({ ok: false, code: "weak_password", error: "The new password must be different." }, 400);
    if (next.toLowerCase().includes(loginId) || new Set(next).size < 5) return json({ ok: false, code: "weak_password", error: "This is too easy to guess. Do not use your name or the same letter again and again." }, 400);
  }

  const token = randomToken();
  const now = new Date();
  const statements = [db.prepare("DELETE FROM internal_sessions WHERE expires_at < ?").bind(now.toISOString())];
  if (next !== null) {
    statements.push(
      db.prepare("UPDATE internal_users SET password_hash = ?, must_change = 0 WHERE id = ?").bind(await hashPassword(next), user.id),
      // A new password signs this person out everywhere else.
      db.prepare("DELETE FROM internal_sessions WHERE user_id = ?").bind(user.id),
    );
  }
  statements.push(db.prepare("INSERT INTO internal_sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)").bind(await sha256Hex(token), user.id, now.toISOString(), new Date(now.getTime() + SESSION_MS).toISOString()));
  await db.batch(statements);
  return json({ ok: true, token, name: user.name });
};

/** Log out. */
export const onRequestDelete: PagesFunction<InternalAuthEnv> = async ({ request, env }) => {
  const auth = await authorizeInternal(request, env);
  if (auth.ok && auth.identity.session && env.AICS_IDENTITY_DB) await env.AICS_IDENTITY_DB.prepare("DELETE FROM internal_sessions WHERE token_hash = ?").bind(auth.identity.session).run();
  return json({ ok: true });
};
