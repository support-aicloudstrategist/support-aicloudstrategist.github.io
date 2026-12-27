import notes from "./_lib/change-notes.json";
import past from "./_lib/past-changes.json";
import { authorizeInternal, canAccessCompany, type InternalAuthEnv } from "./_lib/internal-auth";

type Env = InternalAuthEnv & { GITHUB_TOKEN?: string };
type Raw = { id: string; what: string; at: string; signed: string[]; parts?: string[]; repo?: string; draft?: string };

const REPO = "support-aicloudstrategist/support-aicloudstrategist.github.io";
const CACHE = "internal:website-changes:v3";
const WORK = "internal:work-log:v1";
const FRESH_S = 45;
const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
const clean = (value: unknown, max: number) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);

// Everything up to 27 December 2026, from all company repositories, read once: [id, time, who, is it an AI, what, repository].
const PAST = past as unknown as [string, string, string, number, string, string][];

// One publish often holds many changes. These lists name them, for publishes that did not list them themselves.
const NOTES = notes as Record<string, string[]>;
/** Lines such as "- Made the menu larger" under the title of a publish. */
const partsOf = (message: string) => message.split("\n").slice(1).map((line) => /^\s*[-*] +(.+)$/.exec(line)?.[1] || "").filter(Boolean).map((line) => clean(line, 200)).slice(0, 40);

// AI helpers sign their website changes, either as the author or in a "Co-Authored-By" line.
const HELPERS: [RegExp, string][] = [[/\bclaude\b/i, "Claude"], [/\bcursor/i, "Cursor"], [/\bhermes\b/i, "Hermes"], [/\bcodex\b/i, "Codex"], [/chat ?gpt|openai/i, "ChatGPT"], [/\bcopilot\b/i, "Copilot"], [/\bgemini\b/i, "Gemini"], [/\bdevin\b/i, "Devin"], [/openclaw/i, "OpenClaw"], [/paperclip/i, "Paperclip"]];
// Names of the shared company account. They do not say who sat behind it, so neither do we.
const COMPANY = /^(ai ?cloud ?strategist( ops| deploy)?|support-aicloudstrategist|aics deploy)$/i;
const LOOKS_AI = /\b(ai|bot|agent|gpt|llm)\b|\[bot\]/i;

function whoMade(signed: string[], added: string[]) {
  const names = signed.map((text) => text.replace(/<[^>]*>/g, "").trim()).filter(Boolean);
  // Helpers added under Settings come first, so a new AI is known by the name it was given there.
  for (const name of names) {
    const own = added.find((helper) => name.toLowerCase().includes(helper.toLowerCase()));
    if (own) return { who: own, ai: true };
  }
  for (const text of signed) {
    const helper = HELPERS.find(([pattern]) => pattern.test(text));
    if (helper) return { who: helper[1], ai: true };
  }
  // Anyone we do not know yet still appears, under the name they signed with.
  const other = names.find((name) => !COMPANY.test(name));
  return other ? { who: other.slice(0, 60), ai: LOOKS_AI.test(other) } : { who: "Company account", ai: false };
}

async function readPage(env: Env, page: number): Promise<Raw[]> {
  const response = await fetch(`https://api.github.com/repos/${REPO}/commits?per_page=100&page=${page}`, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": "office-dashboard", ...(env.GITHUB_TOKEN ? { Authorization: `Bearer ${env.GITHUB_TOKEN}` } : {}) },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`status ${response.status}`);
  return ((await response.json()) as any[]).map((row) => {
    const message = String(row?.commit?.message || "");
    return { id: String(row.sha), what: clean(message.split("\n")[0], 200), parts: partsOf(message), at: String(row?.commit?.author?.date || ""), signed: [...Array.from(message.matchAll(/^co-authored-by:\s*(.+)$/gim), (match) => match[1].trim()), String(row?.commit?.author?.name || "")] };
  });
}

/** GitHub limits how often it may be asked. This feed has no such limit but holds only the newest 20 changes. */
async function readFeed(repo = "", branch = ""): Promise<Raw[]> {
  const response = await fetch(`https://github.com/${repo ? `${REPO.split("/")[0]}/${repo}` : REPO}/commits/${(branch || "main").split("/").map(encodeURIComponent).join("/")}.atom`, { headers: { "User-Agent": "office-dashboard" }, signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`feed status ${response.status}`);
  const plain = (text = "") => text.replace(/<[^>]*>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
  return (await response.text()).split("<entry>").slice(1).map((entry) => {
    const pick = (tag: string) => new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`).exec(entry)?.[1] || "";
    const message = plain(plain(pick("content")));
    return { id: pick("id").split("/").pop() || "", what: clean(message.split("\n").find((line) => line.trim()) || pick("title"), 200), parts: partsOf(message.trim()), at: pick("updated"), signed: [...Array.from(message.matchAll(/^\s*co-authored-by:\s*(.+)$/gim), (match) => match[1].trim()), plain(pick("name"))], ...(repo ? { repo } : {}) };
  }).filter((row) => row.id && row.at);
}

/** Every branch of a code folder with its newest change. An AI often works on its own branch first. This list has no limit either. */
async function branches(repo: string): Promise<[string, string][]> {
  const response = await fetch(`https://github.com/${REPO.split("/")[0]}/${repo}.git/info/refs?service=git-upload-pack`, { headers: { "User-Agent": "git/2.45.0" }, signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`branches status ${response.status}`);
  return Array.from((await response.text()).matchAll(/([0-9a-f]{40}) refs\/heads\/([^\n\0]+)/g), (match) => [match[2], match[1]] as [string, string]);
}

/** The names of all code folders of the company, so a new one is found by itself. */
async function folders(env: Env): Promise<string[]> {
  const response = await fetch(`https://api.github.com/users/${REPO.split("/")[0]}/repos?per_page=100&sort=pushed`, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": "office-dashboard", ...(env.GITHUB_TOKEN ? { Authorization: `Bearer ${env.GITHUB_TOKEN}` } : {}) },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`folders status ${response.status}`);
  return ((await response.json()) as any[]).map((row) => String(row.name));
}

/** Changes in the website and in every other code folder, newer than the kept past. Each one is saved, so it stays even when GitHub no longer lists it. */
async function newChanges(env: Env): Promise<{ items: Raw[]; problem?: string }> {
  const store = env.AICS_INTERNAL_OS;
  const saved = await store?.get<{ at: number; items: Raw[]; repos?: string[] }>(CACHE, "json").catch(() => null);
  // This short note says that GitHub was asked a moment ago. It costs no storage write.
  const asked = new Request("https://office.internal/website-changes-asked"), notes = (caches as unknown as { default: Cache }).default;
  if (saved && await notes.match(asked).catch(() => null)) return { items: saved.items };
  try {
    const known = new Set([...PAST.map((row) => row[0]), ...(saved?.items || []).map((row) => row.id.slice(0, 12))]);
    const main = REPO.split("/")[1], seen = await folders(env).catch(() => [] as string[]);
    const repos = Array.from(new Set([...seen, ...PAST.map((row) => row[5]).filter(Boolean), ...(saved?.repos || [])])).filter((name) => name !== main).slice(0, 35);
    // Only a branch whose newest change we have not seen is read, at most 15 at a time. The rest follow on the next look.
    const others = Promise.all([main, ...repos].map(async (name) => (await branches(name).catch(() => [])).filter(([branch, head]) => !(name === main && branch === "main") && !known.has(head.slice(0, 12))).map(([branch]) => [name, branch] as const)))
      .then((lists) => Promise.all(lists.flat().slice(0, 15).map(([name, branch]) => readFeed(name, branch).then((rows) => rows.map((row) => ({ ...row, repo: name === main ? "" : name, draft: branch }))).catch(() => [] as Raw[]))));
    let latest: Raw[], full = true;
    try { latest = await readPage(env, 1); } catch { latest = await readFeed(); full = false; }
    for (let page = 2; full && page <= 10 && !latest.some((row) => known.has(row.id.slice(0, 12))); page += 1) latest.push(...await readPage(env, page));
    const fresh = [...latest, ...(await others).flat()].filter((row) => { const id = row.id.slice(0, 12); return !known.has(id) && known.add(id); });
    const items = [...fresh, ...(saved?.items || [])].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
    if (fresh.length || !saved || repos.length > (saved.repos || []).length) await store?.put(CACHE, JSON.stringify({ at: Date.now(), items, repos })).catch(() => {});
    await notes.put(asked, new Response("1", { headers: { "Cache-Control": `max-age=${FRESH_S}` } })).catch(() => {});
    return { items };
  } catch (error) {
    console.error("website changes could not be read", error);
    return { items: saved?.items || [], problem: "The newest website changes could not be loaded just now." };
  }
}

/** Changes made to the website itself. Changes inside the dashboard come from its own history. */
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const auth = await authorizeInternal(request, env);
  if (!auth.ok) return json({ ok: false, code: auth.code, error: auth.error }, auth.status);
  const company = clean(new URL(request.url).searchParams.get("company") || "aics", 40).toLowerCase();
  if (!canAccessCompany(auth.identity, company)) return json({ ok: false, code: "company_forbidden", error: "Company access is not allowed." }, 403);
  if (auth.identity.role !== "owner") return json({ ok: false, code: "area_forbidden", error: "Only owners see everything that happened." }, 403);
  if (company !== "aics") return json({ ok: true, items: [], who: [], total: 0 });
  const helpers = await env.AICS_IDENTITY_DB?.prepare("SELECT name FROM internal_users WHERE kind = 'ai'").all<{ name: string }>().catch(() => null);
  const added = (helpers?.results || []).map((row) => row.name).filter((name) => name.length > 1);
  const { items, problem } = await newChanges(env);
  const owner = REPO.split("/")[0];
  // Work done on a separate branch shows once: when the same change reaches the main line, only that one stays.
  const main = new Set([...items.filter((row) => !row.draft).map((row) => `${row.repo || ""}|${row.what.slice(0, 60).toLowerCase()}`), ...PAST.map((row) => `${row[5]}|${row[4].slice(0, 60).toLowerCase()}`)]);
  const published: { id: string; parts?: string[]; who: string; ai: boolean; what: string; at: string; repo: string; link: string; where?: string }[] = [
    ...items.filter((row) => !row.draft || !main.has(`${row.repo || ""}|${row.what.slice(0, 60).toLowerCase()}`)).map((row) => ({ id: row.id, parts: row.parts, ...whoMade(row.signed, added), what: row.what, at: row.at, repo: row.repo || "", ...(row.draft ? { where: `${row.repo ? `Code: ${row.repo}` : "Website"}, on a separate branch` } : {}), link: `https://github.com/${owner}/${row.repo || REPO.split("/")[1]}/commit/${row.id}` })),
    ...PAST.map(([id, at, name, ai, what, repo]) => ({ id, parts: undefined as string[] | undefined, who: name, ai: Boolean(ai), what, at, repo, link: `https://github.com/${owner}/${repo || REPO.split("/")[1]}/commit/${id}` })),
  ];
  // Work an AI did outside the code, or left unpublished on a computer. It is kept in private storage, never in the code.
  const work = (await env.AICS_INTERNAL_OS?.get<{ at: string; who: string; what: string; where: string }[]>(WORK, "json").catch(() => null)) || [];
  published.push(...work.map((row, index) => ({ id: `work-${index}`, parts: undefined as string[] | undefined, who: row.who, ai: true, what: row.what, at: row.at, repo: "", link: "", where: row.where })));
  published.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const all = published.flatMap(({ parts, ...row }) => {
    const list = NOTES[row.id.slice(0, 12)] || parts || [];
    return list.length ? list.map((what) => ({ ...row, what })) : [row];
  });
  const who = new Map<string, { who: string; ai: boolean; count: number; last: string }>();
  for (const row of all) {
    const one = who.get(row.who);
    if (one) one.count += 1; else who.set(row.who, { who: row.who, ai: row.ai, count: 1, last: row.at });
  }
  const wanted = new URL(request.url).searchParams.get("all") === "1" ? all : all.slice(0, 200);
  return json({ ok: true, items: wanted, who: Array.from(who.values()), total: all.length, problem });
};

/** A person or an AI helper writes down work done somewhere else, such as in the mailbox or on LinkedIn. */
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const auth = await authorizeInternal(request, env);
  if (!auth.ok) return json({ ok: false, code: auth.code, error: auth.error }, auth.status);
  const company = clean(new URL(request.url).searchParams.get("company") || "aics", 40).toLowerCase();
  if (!canAccessCompany(auth.identity, company)) return json({ ok: false, code: "company_forbidden", error: "Company access is not allowed." }, 403);
  // The built-in reader key may only read.
  if (auth.identity.subject === "company-agents-reader") return json({ ok: false, code: "write_forbidden", error: "This key can only read." }, 403);
  if (!env.AICS_IDENTITY_DB || !env.AICS_INTERNAL_OS) return json({ ok: false, code: "storage_unavailable", error: "Storage is not set up." }, 503);
  let body: any;
  try { body = await request.json(); } catch { return json({ ok: false, code: "invalid_json", error: "Valid JSON is required." }, 400); }
  const what = clean(body?.what, 300), where = clean(body?.where, 60), link = clean(body?.link, 300);
  if (!what) return json({ ok: false, code: "invalid_data", error: "Write what was done." }, 400);
  if (link && !/^https:\/\//i.test(link)) return json({ ok: false, code: "invalid_data", error: "The link must start with https://" }, 400);
  const minute = `internal:rate:activity:${auth.identity.subject}:${Math.floor(Date.now() / 60000)}`;
  const used = Number(await env.AICS_INTERNAL_OS.get(minute) || 0);
  if (used >= 30) return json({ ok: false, code: "rate_limited", error: "Too many entries. Try again in a minute." }, 429);
  await env.AICS_INTERNAL_OS.put(minute, String(used + 1), { expirationTtl: 120 });
  // The time is ours, never the sender's, so nobody can write into the past.
  const now = new Date().toISOString(), id = `${Date.now()}-${crypto.randomUUID()}`;
  const data = { action: "log", what, where, link, actor: auth.identity.subject, actor_name: auth.identity.name || "Spare key", ...(auth.identity.ai ? { ai: true } : {}) };
  await env.AICS_IDENTITY_DB.prepare("INSERT INTO internal_records (company, module, id, data, created_at, updated_at, updated_by, version) VALUES (?, 'audit', ?, ?, ?, ?, ?, 1)").bind(company, id, JSON.stringify(data), now, now, auth.identity.subject).run();
  return json({ ok: true, record: { id, data, created_at: now } }, 201);
};
