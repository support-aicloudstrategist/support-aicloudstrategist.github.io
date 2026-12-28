import { cleanAccess, type Access } from "./_lib/access";
import { authorizeInternal, type InternalAuthEnv, sha256Hex, type InternalRole } from "./_lib/internal-auth";
import { firstPassword, hashPassword, randomToken } from "./_lib/password";

type UsersEnv = InternalAuthEnv & { AICS_IDENTITY_DB?: D1Database };
type StoredUser = { id: string; name: string; email: string; role: InternalRole; companies: string[]; access: Access | null; status: "active"; token_hash: string; login_id: string | null; password_hash: string | null; must_change: number; kind: string; created_at: string; expires_at: string; created_by: string };

const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
const clean = (value: unknown, max = 160) => String(value ?? "").trim().slice(0, max);
const publicUser = ({ token_hash: _tokenHash, password_hash: _passwordHash, ...user }: StoredUser) => user;
const fromRow = (row: any): StoredUser => ({ ...row, companies: JSON.parse(row.companies || "[]"), access: row.access ? JSON.parse(row.access) : null });
const validLogin = (value: string) => /^[a-z0-9][a-z0-9._-]{2,39}$/.test(value);

async function ownerContext(request: Request, env: UsersEnv) {
  const auth = await authorizeInternal(request, env);
  if (!auth.ok) return { response: json({ ok: false, code: auth.code, error: auth.error }, auth.status) };
  if (auth.identity.role !== "owner") return { response: json({ ok: false, code: "write_forbidden", error: "Owner access is required." }, 403) };
  if (!env.AICS_IDENTITY_DB) return { response: json({ ok: false, code: "storage_unavailable", error: "Internal identity database is not configured." }, 503) };
  return { identity: auth.identity, db: env.AICS_IDENTITY_DB };
}

export const onRequestGet: PagesFunction<UsersEnv> = async ({ request, env }) => {
  const ctx = await ownerContext(request, env);
  if ("response" in ctx) return ctx.response;
  const result = await ctx.db.prepare("SELECT * FROM internal_users WHERE status = 'active' ORDER BY created_at DESC LIMIT 200").all();
  const users = (result.results || []).map((row) => publicUser(fromRow(row)));
  return json({ ok: true, users });
};

export const onRequestPost: PagesFunction<UsersEnv> = async ({ request, env }) => {
  const ctx = await ownerContext(request, env);
  if ("response" in ctx) return ctx.response;
  let body: any;
  try { body = await request.json(); } catch { return json({ ok: false, code: "invalid_json", error: "Valid JSON is required." }, 400); }
  const name = clean(String(body?.name ?? "").replace(/,/g, " "), 100); // A comma separates people who share work.
  const loginId = clean(body?.login_id, 40).toLowerCase();
  const email = clean(body?.email, 160).toLowerCase();
  const ai = body?.kind === "ai";
  const role: InternalRole = !ai && body?.role === "owner" ? "owner" : "viewer";
  const companies = Array.from(new Set((Array.isArray(body?.companies) ? body.companies : ["aics"]).map((company: unknown) => clean(company, 40).toLowerCase()).filter((company: string) => ["aics", "dst"].includes(company)))) as string[];
  const access = role === "owner" ? null : cleanAccess(body?.access);
  if (!ai && access && !Object.keys(access).length) return json({ ok: false, code: "invalid_user", error: "Choose at least one part this person can see." }, 400);
  if (!ai && !validLogin(loginId)) return json({ ok: false, code: "invalid_user", error: "The login ID needs at least 3 small letters or numbers, without spaces." }, 400);
  if (!name || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) || !companies.length) return json({ ok: false, code: "invalid_user", error: "Name, a correct email and at least one company are required." }, 400);
  const password = firstPassword();
  // An AI helper uses a key. For a person nobody holds this value: they sign in with the password instead.
  const key = ai ? randomToken() : "";
  const tokenHash = ai ? await sha256Hex(key) : `login:${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  const expiresAt = ai ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString() : now;
  const user: StoredUser = { id: crypto.randomUUID(), name, email: ai ? `ai:${name.toLowerCase()}` : email || loginId, role, companies, access, status: "active", token_hash: tokenHash, login_id: ai ? null : loginId, password_hash: ai ? null : await hashPassword(password), must_change: ai ? 0 : 1, kind: ai ? "ai" : "person", created_at: now, expires_at: expiresAt, created_by: ctx.identity.subject };
  try {
    // Someone who was removed earlier can be added again with the same email.
    await ctx.db.batch([
      ctx.db.prepare("DELETE FROM internal_users WHERE (email = ? OR login_id = ?) AND status = 'revoked'").bind(user.email, user.login_id),
      ctx.db.prepare("INSERT INTO internal_users (id, name, email, role, companies, access, status, token_hash, created_at, expires_at, created_by, login_id, password_hash, must_change, kind) VALUES (?, ?, ?, ?, ?, ?, 'active', ?, ?, ?, ?, ?, ?, ?, ?)").bind(user.id, name, user.email, role, JSON.stringify(companies), access ? JSON.stringify(access) : null, tokenHash, now, expiresAt, ctx.identity.subject, user.login_id, user.password_hash, user.must_change, user.kind),
    ]);
  } catch (error) {
    if (String(error).toLowerCase().includes("unique")) return json({ ok: false, code: "duplicate_user", error: "This name, login ID or email is already in use." }, 409);
    throw error;
  }
  return json({ ok: true, user: publicUser(user), ...(ai ? { access_key: key } : { first_password: password }) }, 201);
};

/** A new first password for someone who forgot theirs. It ends their open sessions. */
export const onRequestPatch: PagesFunction<UsersEnv> = async ({ request, env }) => {
  const ctx = await ownerContext(request, env);
  if ("response" in ctx) return ctx.response;
  const id = clean(new URL(request.url).searchParams.get("id"), 100);
  const user = await ctx.db.prepare("SELECT id, login_id FROM internal_users WHERE id = ? AND status = 'active' AND login_id IS NOT NULL").bind(id).first<{ id: string; login_id: string }>();
  if (!user) return json({ ok: false, code: "not_found", error: "This person was not found." }, 404);
  const password = firstPassword();
  await ctx.db.batch([
    ctx.db.prepare("UPDATE internal_users SET password_hash = ?, must_change = 1 WHERE id = ?").bind(await hashPassword(password), id),
    ctx.db.prepare("DELETE FROM internal_sessions WHERE user_id = ?").bind(id),
    ctx.db.prepare("DELETE FROM internal_links WHERE user_id = ?").bind(id),
  ]);
  return json({ ok: true, login_id: user.login_id, first_password: password });
};

export const onRequestDelete: PagesFunction<UsersEnv> = async ({ request, env }) => {
  const ctx = await ownerContext(request, env);
  if ("response" in ctx) return ctx.response;
  const id = clean(new URL(request.url).searchParams.get("id"), 100);
  if (!id) return json({ ok: false, code: "missing_id", error: "User id is required." }, 400);
  if (ctx.identity.subject === `user:${id}`) return json({ ok: false, code: "own_login", error: "You cannot remove your own login." }, 409);
  const user = await ctx.db.prepare("SELECT id FROM internal_users WHERE id = ? AND status = 'active'").bind(id).first();
  if (!user) return json({ ok: false, code: "not_found", error: "User was not found." }, 404);
  await ctx.db.batch([
    ctx.db.prepare("UPDATE internal_users SET status = 'revoked', token_hash = ?, password_hash = NULL WHERE id = ?").bind(`revoked:${crypto.randomUUID()}`, id),
    ctx.db.prepare("DELETE FROM internal_sessions WHERE user_id = ?").bind(id),
    ctx.db.prepare("DELETE FROM internal_links WHERE user_id = ?").bind(id),
  ]);
  return json({ ok: true, revoked: id });
};
