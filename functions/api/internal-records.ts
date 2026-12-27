import { canUse, MODULE_AREA } from "./_lib/access";
import { authorizeInternal, canAccessCompany, type InternalAuthEnv } from "./_lib/internal-auth";

type InternalRecordsEnv = InternalAuthEnv & { AICS_INTERNAL_OS?: KVNamespace; AICS_IDENTITY_DB?: D1Database };
const MODULES = new Set(["tasks", "crm", "history", "finance", "delivery", "evidence", "knowledge", "decisions", "audit"]);
const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const json = (body: unknown, status = 200, extra: Record<string, string> = {}) => new Response(JSON.stringify(body), { status, headers: { ...headers, ...extra } });
const clean = (value: unknown, max = 120) => String(value ?? "").trim().slice(0, max);
const validId = (value: unknown) => /^[a-zA-Z0-9_-]{1,100}$/.test(String(value || ""));
const actorName = (identity: { name?: string; role: string }) => identity.name || (identity.role === "owner" ? "Spare key" : "Viewer");
/** What really changed, in a form the page can turn into a sentence such as "Rajiv finished the task". */
function whatChanged(module: string, before: any, after: any): { did?: string; detail?: string } {
  if (!before) return {};
  if (module === "tasks" && Boolean(before.done) !== Boolean(after.done)) return { did: after.done ? "finished" : "reopened" };
  if (module === "finance" && before.status !== after.status && after.status === "paid") return { did: "paid" };
  if (module === "crm" && before.stage !== after.stage && after.stage) return { did: "stage", detail: clean(after.stage, 40) };
  if (module === "delivery" || module === "tasks") {
    if (module === "delivery" && before.state !== after.state && after.state) return { did: "state", detail: clean(after.state, 40) };
    const old = Array.isArray(before.steps) ? before.steps : [], steps = Array.isArray(after.steps) ? after.steps : [];
    if (steps.length > old.length) return { did: "step-new", detail: clean(steps[steps.length - 1]?.t, 120) };
    if (steps.length < old.length) return { did: "step-gone", detail: clean(old.find((step: any, i: number) => step?.t !== steps[i]?.t)?.t, 120) };
    if (old.length === steps.length) {
      const at = steps.findIndex((step: any, i: number) => Boolean(step?.done) !== Boolean(old[i]?.done));
      const moved = steps.findIndex((step: any, i: number) => (step?.who || "") !== (old[i]?.who || ""));
      if (at < 0 && moved > -1) return { did: "step-who", detail: clean(`${steps[moved].t}” to ${steps[moved].who || "anyone"}`, 160) };
      if (at > -1) return { did: steps[at].done ? "step" : "step-open", detail: clean(steps[at].t, 120) };
    }
  }
  if (Array.isArray(after.log) && after.log.length > (Array.isArray(before.log) ? before.log.length : 0)) return { did: "note" };
  if (before.owner !== after.owner && after.owner) return { did: "given", detail: clean(after.owner, 100) };
  return {};
}
const rowToRecord = (row: any) => ({ ...row, data: JSON.parse(row.data || "{}") });

async function enforceRateLimit(store: KVNamespace, subject: string, write: boolean, requestId: string) {
  const minute = Math.floor(Date.now() / 60000);
  const key = `internal:rate:v1:${subject}:${minute}:${write ? "write" : "read"}`;
  const current = Number(await store.get(key) || 0);
  const limit = write ? 40 : 180;
  if (current >= limit) return json({ ok: false, code: "rate_limited", error: "Too many internal requests. Try again shortly.", request_id: requestId }, 429, { "Retry-After": "60", "X-Request-Id": requestId });
  await store.put(key, String(current + 1), { expirationTtl: 120 });
  return null;
}

async function context(request: Request, env: InternalRecordsEnv) {
  const requestId = crypto.randomUUID();
  const auth = await authorizeInternal(request, env);
  if (!auth.ok) return { response: json({ ok: false, code: auth.code, error: auth.error, request_id: requestId }, auth.status, { "X-Request-Id": requestId }) };
  const url = new URL(request.url);
  const company = clean(url.searchParams.get("company") || "aics", 40).toLowerCase();
  const module = clean(url.searchParams.get("module"), 40).toLowerCase();
  if (!canAccessCompany(auth.identity, company)) return { response: json({ ok: false, code: "company_forbidden", error: "Company access is not allowed.", request_id: requestId }, 403) };
  const every = module === "all" && request.method === "GET";
  if (!every && !MODULES.has(module)) return { response: json({ ok: false, code: "invalid_module", error: "A supported module is required.", request_id: requestId }, 400) };
  // The change history names every record, so only people who see everything may read it.
  const mayView = (name: string) => name === "audit" ? auth.identity.role === "owner" || !auth.identity.access : canUse(auth.identity, MODULE_AREA[name], "view");
  if (!every && !mayView(module)) return { response: json({ ok: false, code: "area_forbidden", error: "You do not have access to this part.", request_id: requestId }, 403) };
  if (!env.AICS_IDENTITY_DB || !env.AICS_INTERNAL_OS) return { response: json({ ok: false, code: "storage_unavailable", error: "Transactional internal storage is not configured.", request_id: requestId }, 503) };
  return { auth: auth.identity, company, module, lists: every ? [...MODULES].filter(mayView) : null, db: env.AICS_IDENTITY_DB, rateStore: env.AICS_INTERNAL_OS, url, requestId };
}

export const onRequestGet: PagesFunction<InternalRecordsEnv> = async ({ request, env }) => {
  const ctx = await context(request, env);
  if ("response" in ctx) return ctx.response;
  const limited = await enforceRateLimit(ctx.rateStore, ctx.auth.subject, false, ctx.requestId);
  if (limited) return limited;
  const id = clean(ctx.url.searchParams.get("id"), 100);
  if (id) {
    if (!validId(id)) return json({ ok: false, code: "invalid_id", error: "Record id is invalid." }, 400);
    const row = await ctx.db.prepare("SELECT * FROM internal_records WHERE company = ? AND module = ? AND id = ?").bind(ctx.company, ctx.module, id).first();
    return row ? json({ ok: true, record: rowToRecord(row), request_id: ctx.requestId }) : json({ ok: false, code: "not_found", error: "Record was not found.", request_id: ctx.requestId }, 404);
  }
  const limit = Math.min(500, Math.max(1, Number(ctx.url.searchParams.get("limit") || 100)));
  if (ctx.lists) {
    // The page needs every list at once. One request is much quicker than nine.
    const found = ctx.lists.length ? await ctx.db.batch(ctx.lists.map((name) => ctx.db.prepare("SELECT * FROM internal_records WHERE company = ? AND module = ? ORDER BY updated_at DESC LIMIT 500").bind(ctx.company, name))) : [];
    return json({ ok: true, company: ctx.company, lists: Object.fromEntries(ctx.lists.map((name, i) => [name, (found[i].results || []).map(rowToRecord)])), request_id: ctx.requestId });
  }
  const result = await ctx.db.prepare("SELECT * FROM internal_records WHERE company = ? AND module = ? ORDER BY updated_at DESC LIMIT ?").bind(ctx.company, ctx.module, limit).all();
  return json({ ok: true, company: ctx.company, module: ctx.module, records: (result.results || []).map(rowToRecord), cursor: null, request_id: ctx.requestId });
};

export const onRequestPost: PagesFunction<InternalRecordsEnv> = async ({ request, env }) => {
  const ctx = await context(request, env);
  if ("response" in ctx) return ctx.response;
  if (ctx.module === "audit") return json({ ok: false, code: "audit_immutable", error: "Audit records cannot be created directly." }, 403);
  if (!canUse(ctx.auth, MODULE_AREA[ctx.module], "edit")) return json({ ok: false, code: "write_forbidden", error: "You can see this part but not change it." }, 403);
  const limited = await enforceRateLimit(ctx.rateStore, ctx.auth.subject, true, ctx.requestId);
  if (limited) return limited;
  let payload: any;
  try { payload = await request.json(); } catch { return json({ ok: false, code: "invalid_json", error: "Valid JSON is required." }, 400); }
  const id = clean(payload?.id || crypto.randomUUID(), 100);
  if (!validId(id)) return json({ ok: false, code: "invalid_id", error: "Record id is invalid." }, 400);
  const data = payload?.data;
  if (!data || typeof data !== "object" || Array.isArray(data)) return json({ ok: false, code: "invalid_data", error: "Record data must be an object." }, 400);
  const encoded = JSON.stringify(data);
  if (encoded.length > 20000) return json({ ok: false, code: "record_too_large", error: "Record exceeds the 20 KB limit." }, 413);
  const existing: any = await ctx.db.prepare("SELECT data, created_at, version FROM internal_records WHERE company = ? AND module = ? AND id = ?").bind(ctx.company, ctx.module, id).first();
  if (existing && Number(payload?.expected_version) !== Number(existing.version)) return json({ ok: false, code: "edit_conflict", error: "This record changed in another session. Reload before saving." }, 409);
  const now = new Date().toISOString();
  const version = existing ? Number(existing.version) + 1 : 1;
  const auditId = `${Date.now()}-${crypto.randomUUID()}`;
  let before: any = null;
  try { before = existing ? JSON.parse(existing.data) : null; } catch { before = null; }
  const change = whatChanged(ctx.module, before, data);
  const recordStatement = existing
    ? ctx.db.prepare("UPDATE internal_records SET data = ?, updated_at = ?, updated_by = ?, version = version + 1 WHERE company = ? AND module = ? AND id = ? AND version = ?").bind(encoded, now, ctx.auth.subject, ctx.company, ctx.module, id, existing.version)
    : ctx.db.prepare("INSERT INTO internal_records (company, module, id, data, created_at, updated_at, updated_by, version) VALUES (?, ?, ?, ?, ?, ?, ?, 1) ON CONFLICT(company, module, id) DO NOTHING").bind(ctx.company, ctx.module, id, encoded, now, now, ctx.auth.subject);
  const auditStatement = ctx.db.prepare("INSERT INTO internal_records (company, module, id, data, created_at, updated_at, updated_by, version) SELECT ?, 'audit', ?, ?, ?, ?, ?, 1 WHERE EXISTS (SELECT 1 FROM internal_records WHERE company = ? AND module = ? AND id = ? AND version = ? AND updated_at = ? AND updated_by = ?)").bind(ctx.company, auditId, JSON.stringify({ action: existing ? "update" : "create", target_module: ctx.module, target_id: id, title: clean(data.title, 120), ...change, actor: ctx.auth.subject, actor_name: actorName(ctx.auth), ...(ctx.auth.ai ? { ai: true } : {}), request_id: ctx.requestId }), now, now, ctx.auth.subject, ctx.company, ctx.module, id, version, now, ctx.auth.subject);
  const results = await ctx.db.batch([recordStatement, auditStatement]);
  if (Number(results[0]?.meta?.changes || 0) !== 1) return json({ ok: false, code: "edit_conflict", error: "This record changed in another session. Reload before saving." }, 409);
  return json({ ok: true, record: { id, company: ctx.company, module: ctx.module, data, created_at: existing?.created_at || now, updated_at: now, updated_by: ctx.auth.subject, version }, change, request_id: ctx.requestId }, existing ? 200 : 201);
};

export const onRequestDelete: PagesFunction<InternalRecordsEnv> = async ({ request, env }) => {
  const ctx = await context(request, env);
  if ("response" in ctx) return ctx.response;
  if (ctx.auth.role !== "owner") return json({ ok: false, code: "write_forbidden", error: "Owner access is required." }, 403);
  if (ctx.module === "audit") return json({ ok: false, code: "audit_immutable", error: "Audit records cannot be deleted." }, 403);
  const limited = await enforceRateLimit(ctx.rateStore, ctx.auth.subject, true, ctx.requestId);
  if (limited) return limited;
  const id = clean(ctx.url.searchParams.get("id"), 100);
  if (!validId(id)) return json({ ok: false, code: "invalid_id", error: "Record id is required." }, 400);
  const now = new Date().toISOString();
  const auditId = `${Date.now()}-${crypto.randomUUID()}`;
  const gone = await ctx.db.prepare("SELECT data FROM internal_records WHERE company = ? AND module = ? AND id = ?").bind(ctx.company, ctx.module, id).first<{ data: string }>();
  if (!gone) return json({ ok: false, code: "not_found", error: "Record was not found.", request_id: ctx.requestId }, 404);
  await ctx.db.batch([
    ctx.db.prepare("DELETE FROM internal_records WHERE company = ? AND module = ? AND id = ?").bind(ctx.company, ctx.module, id),
    ctx.db.prepare("INSERT INTO internal_records (company, module, id, data, created_at, updated_at, updated_by, version) VALUES (?, 'audit', ?, ?, ?, ?, ?, 1)").bind(ctx.company, auditId, JSON.stringify({ action: "delete", target_module: ctx.module, target_id: id, title: clean(JSON.parse(gone.data || "{}").title, 120), actor: ctx.auth.subject, actor_name: actorName(ctx.auth), ...(ctx.auth.ai ? { ai: true } : {}), request_id: ctx.requestId }), now, now, ctx.auth.subject),
  ]);
  return json({ ok: true, deleted: id, request_id: ctx.requestId });
};
