import { isLockedOut, recordFailure, sameSecret, TOO_MANY_TRIES } from "./login-guard";

import { cleanAccess, type Access } from "./access";

export type InternalRole = "owner" | "viewer";

export type InternalIdentity = {
  subject: string;
  role: InternalRole;
  companies: string[];
  name?: string;
  /** Missing for the owner key and for people added before areas existed. */
  access?: Access | null;
  login_id?: string;
  /** Where links for a new password go. */
  reset_email?: string;
  /** True for a helper program, so that its work is marked as such. */
  ai?: boolean;
  /** Hash of the signed-in session, so that logging out can end it. */
  session?: string;
};

export type InternalAuthEnv = {
  AICS_REPORT_TOKEN?: string;
  AICS_INTERNAL_OS?: KVNamespace;
  AICS_IDENTITY_DB?: D1Database;
};

export type InternalAuthResult =
  | { ok: true; identity: InternalIdentity }
  | { ok: false; status: number; code: string; error: string };

const PRODUCT_READER_SHA256 = "95c7ac6b1f2ed3024b6bb22333cb9cb1414c01c4d6c1179ff967d857068bacdf";

const normalizeToken = (value: unknown) => {
  let token = String(value ?? "").replace(/^\uFEFF/, "").trim().slice(0, 512);
  if ((token.startsWith('"') && token.endsWith('"')) || (token.startsWith("'") && token.endsWith("'"))) {
    token = token.slice(1, -1).trim();
  }
  return token.replace(/^Bearer\s+/i, "").trim();
};

const tokenFromRequest = (request: Request) =>
  normalizeToken(request.headers.get("Authorization") || request.headers.get("X-AICS-Report-Token") || "");

const sha256Hex = async (value: string) => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
};

export async function authorizeInternal(request: Request, env: InternalAuthEnv): Promise<InternalAuthResult> {
  const supplied = tokenFromRequest(request);
  const ownerToken = normalizeToken(env.AICS_REPORT_TOKEN);
  if (!supplied) {
    return { ok: false, status: 401, code: "missing_authorization", error: "Sign in is required." };
  }
  const hash = await sha256Hex(supplied);
  const db = env.AICS_IDENTITY_DB, now = new Date().toISOString();
  type Person = { id?: string; login_id?: string | null; reset_email?: string | null; kind?: string; name?: string; access?: string | null; role?: InternalRole; companies?: string; status?: string; expires_at?: string };
  // Asked at the same time, so that every page opens faster.
  const [locked, session] = await Promise.all([
    isLockedOut(request, env),
    db ? db.prepare("SELECT u.* FROM internal_sessions s JOIN internal_users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ? AND u.must_change = 0").bind(hash, now).first<Person>().catch(() => null) : null,
  ]);
  // While locked, even a right key is refused. Otherwise guessing would still work.
  if (locked) {
    return { ok: false, status: 429, code: "too_many_tries", error: TOO_MANY_TRIES };
  }
  if (ownerToken && (await sameSecret(supplied, ownerToken))) {
    return { ok: true, identity: { subject: "aics-owner", role: "owner", companies: ["aics", "dst"] } };
  }
  if (hash === PRODUCT_READER_SHA256) {
    return { ok: true, identity: { subject: "company-agents-reader", role: "viewer", companies: ["aics"] } };
  }
  if (db) {
    // Someone signed in with a password has a session. Older access keys are kept with the person.
    const access = session || await db.prepare("SELECT * FROM internal_users WHERE token_hash = ? LIMIT 1").bind(hash).first<Person>();
    const unexpired = Boolean(session) || Boolean(access?.expires_at && Date.parse(access.expires_at) > Date.now());
    let companies: string[] = [];
    try { companies = JSON.parse(access?.companies || "[]"); } catch { companies = []; }
    let areas: Access | null = null;
    // A damaged value must not open more than it should.
    if (access?.access) { try { areas = cleanAccess(JSON.parse(access.access)) || {}; } catch { areas = {}; } }
    if (access?.id && access.status === "active" && unexpired && (access.role === "owner" || access.role === "viewer") && Array.isArray(companies)) {
      return { ok: true, identity: { subject: `user:${access.id}`, role: access.role, companies: companies.map((company) => String(company).toLowerCase()), name: access.name, access: areas, login_id: access.login_id || undefined, reset_email: access.reset_email || undefined, ai: access.kind === "ai" || undefined, session: session ? hash : undefined } };
    }
  }
  if (!ownerToken) {
    return { ok: false, status: 503, code: "server_token_missing", error: "Internal authentication is not configured." };
  }
  await recordFailure(request, env);
  return { ok: false, status: 401, code: "invalid_token", error: "Access key does not match." };
}

export { sha256Hex };

export function canAccessCompany(identity: InternalIdentity, company: string) {
  return identity.companies.includes(String(company || "").trim().toLowerCase());
}
