import { authorizeInternal, sha256Hex, type InternalAuthEnv } from "./_lib/internal-auth";
import { logPerson } from "./_lib/person-log";
import { isLockedOut, recordFailure } from "./_lib/login-guard";
import { checkPassword, hashPassword, passwordProblem, randomToken } from "./_lib/password";
import { canSend, sendMail, testBase, type SendEnv } from "./_lib/send-mail";

type ResetEnv = InternalAuthEnv & SendEnv;
type User = { id: string; name: string; login_id: string; password_hash: string; reset_email: string | null };

const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
const no = (code: string, error: string, status = 400) => json({ ok: false, code, error }, status);
const LINK_MS = 30 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const MAX_PER_HOUR = 5;
const LOCKED = "Too many wrong tries. Please wait 15 minutes.";

const read = async (request: Request): Promise<any> => { try { return (await request.json()) || {}; } catch { return {}; } };

/** The address is fixed, so nobody can make our email point to another website. */
const page = (request: Request, env: ResetEnv) => `${testBase(env) ? new URL(request.url).origin : "https://aicloudstrategist.com"}/analytics/`;

/** Makes a one-time link, or gives null when this person asked too often. */
async function makeLink(request: Request, env: ResetEnv, db: D1Database, user: string, purpose: "password" | "email", value: string | null = null) {
  const now = Date.now(), token = randomToken();
  await db.prepare("DELETE FROM internal_links WHERE created_at < ?").bind(new Date(now - HOUR_MS).toISOString()).run();
  const recent = await db.prepare("SELECT COUNT(*) AS n FROM internal_links WHERE user_id = ? AND purpose = ?").bind(user, purpose).first<{ n: number }>();
  if ((recent?.n || 0) >= MAX_PER_HOUR) return null;
  await db.prepare("INSERT INTO internal_links (token_hash, user_id, purpose, value, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?)").bind(await sha256Hex(token), user, purpose, value, new Date(now).toISOString(), new Date(now + LINK_MS).toISOString()).run();
  // After the # the browser keeps it to itself: it does not reach any server log.
  return `${page(request, env)}#${purpose === "password" ? "reset" : "confirm"}=${token}`;
}

/** Forgot or change a password. The answer is always the same, so it does not tell which login IDs exist. */
export const onRequestPost: PagesFunction<ResetEnv> = async ({ request, env, waitUntil }) => {
  const db = env.AICS_IDENTITY_DB;
  if (!db || !canSend(env)) return no("not_set", "Emails cannot be sent right now. Ask the other owner to make a new password under Settings.", 503);
  const loginId = String((await read(request)).login_id ?? "").trim().toLowerCase().slice(0, 40);
  if (!loginId) return no("missing", "Write your login ID.");
  if (await isLockedOut(request, env)) return no("too_many_tries", LOCKED, 429);
  waitUntil((async () => {
    const user = await db.prepare("SELECT id, name, login_id, reset_email FROM internal_users WHERE login_id = ? AND status = 'active'").bind(loginId).first<User>();
    if (!user?.reset_email) return;
    const link = await makeLink(request, env, db, user.id, "password");
    if (link) await sendMail(env, user.reset_email, "Choose a new password for the company office", `Hello ${user.name},\n\nOpen this link to choose a new password:\n${link}\n\nThe link works once, for 30 minutes.\n\nIf you did not ask for this, do nothing. Your password stays the same.\n\nAICloudStrategist`);
  })().catch((error) => console.error("password link could not be sent", error)));
  return json({ ok: true });
};

/** A link from an email was opened: choose the new password, or confirm the address. */
export const onRequestPut: PagesFunction<ResetEnv> = async ({ request, env, waitUntil }) => {
  const db = env.AICS_IDENTITY_DB;
  if (!db) return no("storage_unavailable", "Please try again later.", 503);
  if (await isLockedOut(request, env)) return no("too_many_tries", LOCKED, 429);
  const body = await read(request), hash = await sha256Hex(String(body.token ?? "").slice(0, 100));
  const link = await db.prepare("SELECT l.purpose, l.value, u.id, u.name, u.login_id, u.reset_email FROM internal_links l JOIN internal_users u ON u.id = l.user_id WHERE l.token_hash = ? AND l.expires_at > ? AND u.status = 'active'").bind(hash, new Date().toISOString()).first<User & { purpose: string; value: string | null }>();
  if (!link) {
    await recordFailure(request, env);
    return no("old_link", "This link is old or was already used. Please ask for a new one.", 410);
  }
  if (link.purpose === "email") {
    await db.batch([
      db.prepare("UPDATE internal_users SET reset_email = ? WHERE id = ?").bind(link.value, link.id),
      // Links sent to the earlier address stop working too.
      db.prepare("DELETE FROM internal_links WHERE user_id = ?").bind(link.id),
    ]);
    if (link.reset_email && link.reset_email !== link.value && canSend(env)) waitUntil(sendMail(env, link.reset_email, "Your email for the company office was changed", `Hello ${link.name},\n\nLinks for a new password now go to another address, not this one.\n\nIf this was not you, change your password now and tell the other owner.\n\nAICloudStrategist`).catch((error) => console.error("notice could not be sent", error)));
    waitUntil(logPerson(db, link, "email"));
    return json({ ok: true, purpose: "email", email: link.value });
  }
  if (body.new_password === undefined) return json({ ok: true, purpose: "password", login_id: link.login_id });
  const next = String(body.new_password).slice(0, 200), problem = passwordProblem(next, link.login_id);
  if (problem) return no("weak_password", problem);
  // Whoever removes the link first may use it, so it can never work twice.
  const used = await db.prepare("DELETE FROM internal_links WHERE token_hash = ?").bind(hash).run();
  if (!used.meta.changes) return no("old_link", "This link is old or was already used. Please ask for a new one.", 410);
  const token = randomToken(), now = Date.now();
  await db.batch([
    db.prepare("UPDATE internal_users SET password_hash = ?, must_change = 0 WHERE id = ?").bind(await hashPassword(next), link.id),
    db.prepare("DELETE FROM internal_sessions WHERE user_id = ?").bind(link.id),
    db.prepare("DELETE FROM internal_links WHERE user_id = ?").bind(link.id),
    db.prepare("INSERT INTO internal_sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)").bind(await sha256Hex(token), link.id, new Date(now).toISOString(), new Date(now + 7 * 24 * HOUR_MS).toISOString()),
  ]);
  waitUntil(logPerson(db, link, "password"));
  if (link.reset_email && canSend(env)) waitUntil(sendMail(env, link.reset_email, "Your password was changed", `Hello ${link.name},\n\nYour password for the company office was just changed. Every other device was logged out.\n\nIf this was not you, tell the other owner at once.\n\nAICloudStrategist`).catch((error) => console.error("notice could not be sent", error)));
  return json({ ok: true, purpose: "password", token });
};

/** Someone who is logged in sets the address for these links. It asks for the password again and is saved only once confirmed. */
export const onRequestPatch: PagesFunction<ResetEnv> = async ({ request, env }) => {
  const auth = await authorizeInternal(request, env);
  if (!auth.ok) return no(auth.code, auth.error, auth.status);
  const db = env.AICS_IDENTITY_DB;
  if (!db || !auth.identity.session) return no("no_login", "Log in with your login ID and password first.", 403);
  if (!canSend(env)) return no("not_set", "Emails cannot be sent right now. Please try again later.", 503);
  const body = await read(request), email = String(body.email ?? "").trim().toLowerCase().slice(0, 200);
  if (!/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/.test(email)) return no("bad_email", "Write a correct email address.");
  const user = await db.prepare("SELECT id, name, password_hash FROM internal_users WHERE id = ?").bind(auth.identity.subject.slice(5)).first<User>();
  if (!user || !(await checkPassword(String(body.password ?? "").slice(0, 200), user.password_hash))) {
    await recordFailure(request, env);
    return no("wrong_login", "Your password is not right.", 403);
  }
  const link = await makeLink(request, env, db, user.id, "email", email);
  if (!link) return no("too_many", "Too many emails were sent. Please try again in an hour.", 429);
  try {
    await sendMail(env, email, "Confirm your email for the company office", `Hello ${user.name},\n\nOpen this link to confirm this address:\n${link}\n\nAfter that, links for a new password come here. The link works once, for 30 minutes.\n\nIf you did not ask for this, do nothing.\n\nAICloudStrategist`);
  } catch (error) {
    console.error("confirm email could not be sent", error);
    return no("not_sent", "The email could not be sent. Please try again later.", 502);
  }
  return json({ ok: true });
};
