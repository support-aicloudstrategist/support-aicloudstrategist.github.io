#!/usr/bin/env node
/** INTERNAL: build Day 7 URL inventory markdown files. No deploy/outbound. */
import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../..");
const OUT = __dirname;

function norm(p) {
  if (!p || !String(p).trim()) return null;
  p = String(p).trim();
  const m = p.match(/^https?:\/\/[^/]+(\/.*)$/);
  if (m) p = m[1];
  if (p === "" || p === "/") return "/";
  if (!p.startsWith("/")) p = "/" + p;
  p = p.replace(/\/{2,}/g, "/");
  if (/\.[A-Za-z0-9]{1,8}$/.test(p)) return p === "/" ? "/" : p.replace(/\/$/, "");
  let bare = "/" + p.replace(/^\/+|\/+$/g, "");
  bare = bare.replace(/\/{2,}/g, "/");
  if (bare === "/privacy" || bare === "/terms") return bare;
  return bare + "/";
}

function bare(p) {
  return p === "/" ? "/" : p.replace(/\/$/, "");
}

function inSet(items, p) {
  const bp = bare(p);
  for (const x of items) if (bare(x) === bp) return true;
  return false;
}

function walkIndexHtml(dir, acc = []) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return acc;
  }
  for (const ent of entries) {
    if (ent.name === "node_modules" || ent.name === ".git" || ent.name === ".venv") continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkIndexHtml(full, acc);
    else if (ent.isFile() && ent.name === "index.html") acc.push(full);
  }
  return acc;
}

function disposition(p, { coreSet, keepAdj, disk, deletedPages, redirSources }) {
  const b = bare(p);
  if (b === "/analytics" || b === "/api/contact") return "private";
  if (b === "/40e44a58612d3ad782ec35d292fa20ce.txt") return "private";
  if (inSet(coreSet, p)) return "core";
  if (inSet(keepAdj, p)) return "keep";
  const retireHints = [
    "clinic", "healthcare", "healthtech", "ivf", "dpdp", "pdpa", "whatsapp", "missed-patient",
    "manual-work", "manual-data", "small-business-ai-automation", "saas-exit", "growthos",
    "uae-healthcare", "australia-nz", "singapore-clinic", "middle-east", "europe-health",
    "north-america-health", "ai-workflow", "ai-tool", "ai-automation-vs", "brand-trust",
    "publications/", "cloud-cost-owner-path", "ai-automation-agency", "policykart", "whatsapp-link",
    "industries", "growth-control", "lead-leakage", "coaching", "factory-website", "smb-website",
    "local-business", "client-desk", "ai-creative", "webinars/", "demos/clinic",
    "operations-automation", "website-lead-capture", "advisory", "products", "payments", "contact",
    "book", "audit", "guarantee", "free-business-review", "finops", "cloud-", "aws-cost",
    "azure-cost", "gcp-", "gpu-ai", "kubernetes", "llm-cost", "serverless", "container-cost",
    "reduce-", "cut-azure", "multi-cloud", "portfolio/", "company-details", "trust-data",
    "case-studies", "small-business-automation", "lead-follow", "italy-whatsapp", "global-b2b",
    "global-ai-agent", "global-enterprise", "europe-saas", "ai-cost-savings", "cloud-ai-economics",
    "local/", "hi/",
  ];
  for (const h of retireHints) if (p.includes(h) || b.includes(h)) return "retire";
  if (!inSet(disk, p) && !inSet(deletedPages, p) && inSet(redirSources, p)) return "redirect-only";
  return "keep";
}

function emitTable(lines, title, subset, cols) {
  lines.push(title, "");
  lines.push("| " + cols.join(" | ") + " |");
  lines.push(
    "|" +
      cols
        .map((c) => (c === "path" || c === "proposed_disposition" ? "---" : ":---:"))
        .join("|") +
      "|"
  );
  for (const r of [...subset].sort((a, b) => a.path.localeCompare(b.path))) {
    lines.push(
      "| " +
        cols.map((c) => (c === "path" ? "`" + r[c] + "`" : r[c])).join(" | ") +
        " |"
    );
  }
  lines.push("");
}

function main() {
  const disk = new Set();
  for (const idx of walkIndexHtml(ROOT)) {
    const rel = path.relative(ROOT, path.dirname(idx)).split(path.sep).join("/");
    if (!rel || rel === ".") disk.add("/");
    else disk.add(norm("/" + rel + "/"));
  }
  for (const name of ["privacy", "terms"]) {
    if (fs.existsSync(path.join(ROOT, name)) && fs.statSync(path.join(ROOT, name)).isFile()) {
      disk.add(norm("/" + name));
    }
  }

  const mw = fs.readFileSync(path.join(ROOT, "functions/_middleware.ts"), "utf8");
  const allow = [];
  let inAllow = false;
  for (const line of mw.split(/\r?\n/)) {
    if (line.includes("const indexableExact")) {
      inAllow = true;
      continue;
    }
    if (inAllow && line.startsWith("]);")) break;
    if (inAllow) {
      const m = line.match(/"([^"]+)"/);
      if (m) {
        const n = norm(m[1]);
        if (n) allow.push(n);
      }
    }
  }
  const se = [];
  let inSe = false;
  for (const line of mw.split(/\r?\n/)) {
    if (line.includes("const sitemapEntries")) {
      inSe = true;
      continue;
    }
    if (inSe && line.startsWith("];")) break;
    if (inSe) {
      const m = line.match(/loc:\s*"([^"]+)"/);
      if (m) {
        const n = norm(m[1]);
        if (n) se.push(n);
      }
    }
  }

  const ss = [...fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8").matchAll(
    /<loc>https:\/\/aicloudstrategist\.com([^<]+)<\/loc>/g
  )]
    .map((m) => norm(m[1]))
    .filter(Boolean);

  const ir = fs
    .readFileSync(path.join(ROOT, "seo/indexable-routes.txt"), "utf8")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map(norm)
    .filter(Boolean);

  let deletedPages = [];
  try {
    const raw = execSync("git ls-files --deleted", { cwd: ROOT, encoding: "utf8" });
    for (const g0 of raw.split(/\r?\n/)) {
      const g = g0.replace(/\\/g, "/");
      if (!g) continue;
      if (g.endsWith("/index.html") || g === "index.html") {
        const d = g.endsWith("/index.html") ? g.slice(0, -"/index.html".length) : "";
        deletedPages.push(d ? norm("/" + d + "/") : "/");
      } else if (g.endsWith(".html")) {
        const n = norm("/" + g);
        if (n) deletedPages.push(n);
      }
    }
  } catch {
    /* ignore */
  }
  deletedPages = [...new Set(deletedPages.filter(Boolean))].sort();

  const redirSources = [
    ...new Set(
      fs
        .readFileSync(path.join(ROOT, "_redirects"), "utf8")
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith("#"))
        .map((l) => l.split(/\s+/)[0])
        .filter((src) => src && !src.includes("*"))
        .map(norm)
        .filter(Boolean)
    ),
  ].sort();

  const core = [
    "/", "/about/", "/pricing/", "/services/", "/request-fit-review/",
    "/why/", "/why/finance/", "/why/engineering/", "/why/operations/", "/why/minimize-waste/",
    "/why/reduce-risk/", "/company/", "/privacy", "/terms", "/data-handling/", "/how-we-work/",
    "/scope-and-limits/", "/resources/",
    "/resources/what-is-cloud-cost-ownership/",
    "/resources/cloud-ai-cost-governance-before-you-cut/",
    "/resources/ai-cost-governance-diagnostic/",
    "/resources/sample-diagnostic-deliverable/",
    "/resources/how-to-read-a-cloud-bill/",
    "/resources/why-fixed-fee-diagnostics-beat-savings-share/",
    "/resources/gpu-and-llm-inference-cost-governance/",
    "/resources/ai-agent-and-cloud-automation-cost-checklist/",
  ].map(norm);
  const coreSet = new Set(core);
  const keepAdj = new Set([norm("/resources/customer-problem-search/aws-cloud-bill-too-high/")]);

  const ctx = { coreSet, keepAdj, disk, deletedPages, redirSources };

  const universe = new Set([...disk, ...deletedPages, ...allow, ...se, ...ss, ...ir]);
  const rows = [...universe]
    .filter(Boolean)
    .sort()
    .map((p) => ({
      path: p,
      on_disk: inSet(disk, p) ? "Y" : "N",
      git_deleted: inSet(deletedPages, p) ? "Y" : "N",
      in_middleware_allowlist: inSet(allow, p) ? "Y" : "N",
      in_sitemapEntries: inSet(se, p) ? "Y" : "N",
      in_static_sitemap: inSet(ss, p) ? "Y" : "N",
      in_indexable_routes: inSet(ir, p) ? "Y" : "N",
      proposed_disposition: disposition(p, ctx),
    }));

  const byPath = Object.fromEntries(rows.map((r) => [r.path, r]));
  for (const r of redirSources) {
    if (byPath[r]) continue;
    if (/\.(css|js|png|svg|jpg|jpeg|webp|ico|map|woff2?)$/.test(r)) continue;
    let d = disposition(r, ctx);
    if (d === "keep") d = "redirect-only";
    byPath[r] = {
      path: r,
      on_disk: "N",
      git_deleted: "N",
      in_middleware_allowlist: "N",
      in_sitemapEntries: "N",
      in_static_sitemap: "N",
      in_indexable_routes: "N",
      proposed_disposition: d,
    };
  }
  const allRows = Object.keys(byPath)
    .sort()
    .map((k) => byPath[k]);
  const pageRows = allRows.filter((r) => bare(r.path) !== "/40e44a58612d3ad782ec35d292fa20ce.txt");
  const contentUnion = rows.filter((r) => bare(r.path) !== "/40e44a58612d3ad782ec35d292fa20ce.txt");

  const countDisp = (d) => pageRows.filter((r) => r.proposed_disposition === d).length;
  const coreN = countDisp("core");
  const keepN = countDisp("keep");
  const retireN = countDisp("retire");
  const redirN = countDisp("redirect-only");
  const privN = countDisp("private");
  const totalN = pageRows.length;

  const llms = [
    ...new Set(
      [...fs.readFileSync(path.join(ROOT, "llms.txt"), "utf8").matchAll(
        /https:\/\/aicloudstrategist\.com(\/[^\s)<>"\]]*)/g
      )]
        .map((m) => norm(m[1]))
        .filter(Boolean)
    ),
  ].sort();
  const coreMissingLlms = core.filter((c) => c && !inSet(llms, c));

  const colsFull = [
    "path", "on_disk", "in_middleware_allowlist", "in_sitemapEntries",
    "in_static_sitemap", "in_indexable_routes", "proposed_disposition",
  ];
  const colsDel = [
    "path", "on_disk", "git_deleted", "in_middleware_allowlist", "in_sitemapEntries",
    "in_static_sitemap", "in_indexable_routes", "proposed_disposition",
  ];

  const inv = [];
  inv.push("# Day 7 URL inventory (INTERNAL)", "");
  inv.push("- **Date:** 2026-11-26");
  inv.push("- **Scope:** working tree at inventory time (no outbound / no deploy)");
  inv.push(
    "- **Sources:** `index.html` folders + `privacy`/`terms` files; `functions/_middleware.ts` (`indexableExact`, `sitemapEntries`); `sitemap.xml`; `seo/indexable-routes.txt`; `_redirects`; `llms.txt` (cross-check)"
  );
  inv.push(
    "- **Note:** Many non-core resource/publication pages are already deleted in the working tree (git `D`) but remain inventory rows for cleanup/redirect decisions."
  );
  inv.push("", "## Counts", "");
  inv.push("| Metric | Count |", "|---|---:|");
  inv.push(`| Total inventoried URLs (excl. IndexNow token) | ${totalN} |`);
  inv.push(`| On-disk page routes (\`index.html\` dirs + privacy/terms) | ${disk.size} |`);
  inv.push(`| \`indexableExact\` | ${allow.length} |`);
  inv.push(`| \`sitemapEntries\` | ${se.length} |`);
  inv.push(`| Static \`sitemap.xml\` locs | ${ss.length} |`);
  inv.push(`| \`seo/indexable-routes.txt\` | ${ir.length} |`);
  inv.push(`| Proposed **core** | ${coreN} |`);
  inv.push(`| Proposed **keep** | ${keepN} |`);
  inv.push(`| Proposed **retire** | ${retireN} |`);
  inv.push(`| Proposed **redirect-only** | ${redirN} |`);
  inv.push(`| Proposed **private** | ${privN} |`);
  inv.push("", "## Disposition legend", "");
  inv.push("- **core** — must-keep Cloud/AI cost diagnostic offer surfaces");
  inv.push("- **keep** — adjacent useful content (not mandatory core)");
  inv.push("- **retire** — clinic/geo/WhatsApp/IVF/DPDP/agency/unrelated pubs/superseded duplicates");
  inv.push("- **redirect-only** — no content page; legacy alias via `_redirects` / middleware map");
  inv.push("- **private** — noindex / non-marketing (`/analytics/`, API, verification token)");
  inv.push("");

  emitTable(inv, "## A. On-disk site pages", pageRows.filter((r) => r.on_disk === "Y"), colsFull);
  emitTable(
    inv,
    "## B. Deleted in working tree (still tracked / recently removed content)",
    pageRows.filter((r) => r.git_deleted === "Y"),
    colsDel
  );

  inv.push("## C. Redirect-only / legacy aliases (from `_redirects`, not on disk)", "");
  inv.push(
    "Unique sources classified `redirect-only` or `retire` that are not on disk and not git-deleted content pages:"
  );
  inv.push("", "| path | proposed_disposition |", "|---|---|");
  for (const r of [...pageRows].sort((a, b) => a.path.localeCompare(b.path))) {
    if (!["redirect-only", "retire"].includes(r.proposed_disposition)) continue;
    if (r.on_disk === "Y" || r.git_deleted === "Y") continue;
    inv.push(`| \`${r.path}\` | ${r.proposed_disposition} |`);
  }
  inv.push("");
  emitTable(inv, "## D. Full union matrix (on-disk + deleted + SEO config)", contentUnion, colsFull);

  inv.push("## E. `llms.txt` cross-check", "");
  inv.push(`Unique \`llms.txt\` URL paths: **${llms.length}**`, "");
  for (const u of llms) inv.push(`- \`${u}\``);
  inv.push("", "Core paths missing from `llms.txt`:", "");
  for (const u of coreMissingLlms) inv.push(`- \`${u}\``);
  inv.push("");

  fs.writeFileSync(path.join(OUT, "01-url-inventory.md"), inv.join("\n"), "utf8");

  const d2 = [];
  d2.push("# Day 7 route drift (INTERNAL)", "");
  d2.push("Snapshot after partial working-tree cleanup toward the Cloud/AI cost diagnostic offer.", "");
  d2.push("## Summary", "");
  d2.push(
    "Allowlist, `sitemapEntries`, static `sitemap.xml`, and `seo/indexable-routes.txt` are **largely aligned on the 26-page core set**. Remaining drift is residual references, private routes, and deleted pages that still need redirect/noindex policy."
  );
  d2.push("", "## Top drift issues", "");
  d2.push(
    `1. **Working-tree deletions vs live risk:** ${deletedPages.length} content paths are deleted locally (\`git D\`) but may still be live until deploy; ensure \`_redirects\`/middleware cover them before/at retire.`
  );
  d2.push(
    "2. **`llms.txt` incomplete vs core:** missing home `/`, `/resources/`, `/company/`, `/privacy`, `/terms`, and all `/why/*` paths."
  );
  d2.push(
    "3. **Private routes on disk but not in public SEO lists:** `/analytics/` (`privateExact` / noindex) and `/api/contact/` — correct to omit from sitemap."
  );
  d2.push(
    "4. **IndexNow / verification token in `indexableExact`:** `/40e44a58612d3ad782ec35d292fa20ce.txt` allowlisted but absent from sitemaps/indexable-routes."
  );
  d2.push(
    "5. **Trailing-slash convention:** middleware `indexableExact` stores bare paths (`/about`) while sitemaps/routes use trailing slashes (`/about/`); runtime normalization must stay consistent."
  );
  d2.push(
    "6. **Static sitemap vs middleware sitemap:** both currently list the same 26 core locs. Keep middleware as edge-canonical so a stale static copy cannot pin an old set."
  );
  d2.push("7. **`seo/indexable-routes.txt` matches core** (includes the cost-governance set).");
  d2.push(
    "8. **Legacy `_redirects` volume:** large alias set still maps agency/DPDP/FinOps keyword URLs → `/services/` or fit-review; keep as redirect-only, do not re-index."
  );
  d2.push("", "## Matrix mismatches", "");

  const listOrNone = (title, items) => {
    d2.push(title, "");
    if (items.length) for (const x of items) d2.push(`- \`${x}\``);
    else d2.push("- (none)");
    d2.push("");
  };

  listOrNone(
    "### On disk but not in middleware allowlist",
    pageRows
      .filter((r) => r.on_disk === "Y" && r.in_middleware_allowlist === "N")
      .map((r) => `${r.path} (${r.proposed_disposition})`)
  );
  listOrNone(
    "### In middleware allowlist but not on disk",
    pageRows.filter((r) => r.in_middleware_allowlist === "Y" && r.on_disk === "N").map((r) => r.path)
  );
  listOrNone(
    "### Allowlist minus sitemapEntries",
    pageRows.filter((r) => r.in_middleware_allowlist === "Y" && r.in_sitemapEntries === "N").map((r) => r.path)
  );
  listOrNone(
    "### sitemapEntries minus allowlist",
    pageRows.filter((r) => r.in_sitemapEntries === "Y" && r.in_middleware_allowlist === "N").map((r) => r.path)
  );
  listOrNone(
    "### Static sitemap minus sitemapEntries",
    pageRows.filter((r) => r.in_static_sitemap === "Y" && r.in_sitemapEntries === "N").map((r) => r.path)
  );
  listOrNone(
    "### sitemapEntries minus static sitemap",
    pageRows.filter((r) => r.in_sitemapEntries === "Y" && r.in_static_sitemap === "N").map((r) => r.path)
  );
  listOrNone(
    "### Core missing from indexable-routes",
    pageRows
      .filter((r) => r.proposed_disposition === "core" && r.in_indexable_routes === "N")
      .map((r) => r.path)
  );
  d2.push("### Deleted content paths (confirm 301 or intentional 404)", "");
  for (const p of deletedPages) d2.push(`- \`${p}\``);
  d2.push("");
  fs.writeFileSync(path.join(OUT, "02-route-drift.md"), d2.join("\n"), "utf8");

  const d3 = [];
  d3.push("# Day 7 KEEP vs RETIRE proposal (INTERNAL)", "");
  d3.push("Offer focus: **Cloud/AI cost governance diagnostic**.", "");
  d3.push(
    `Counts (page-like inventoried URLs): **total ${totalN}** · **core+keep ${coreN + keepN}** · **retire ${retireN}** · **redirect-only ${redirN}** · **private ${privN}**`
  );
  d3.push("", "## KEEP (core — do not retire)", "");
  d3.push("All currently on disk and present in allowlist + both sitemaps + indexable-routes.", "");
  for (const p of [...coreSet].sort()) d3.push(`- \`${p}\``);
  d3.push("", "## KEEP (adjacent — optional)", "");
  d3.push(
    "- `/resources/customer-problem-search/aws-cloud-bill-too-high/` — adjacent AWS bill education; **deleted in working tree**; re-publish only if non-duplicate of `/resources/how-to-read-a-cloud-bill/` + `/resources/cloud-ai-cost-governance-before-you-cut/`."
  );
  d3.push("", "## RETIRE (content candidates)", "");
  d3.push(
    "Already removed from disk in this working tree (confirm redirects before production deploy):",
    ""
  );
  d3.push("### Clinic / geo healthcare packs", "");
  const healthRe =
    /clinic|healthcare|healthtech|ivf|dpdp|pdpa|uae-healthcare|australia-nz|singapore|middle-east|europe-health|north-america|missed-patient|growthos/i;
  for (const p of deletedPages) if (healthRe.test(p)) d3.push(`- \`${p}\``);
  d3.push("", "### WhatsApp / CRM / SMB automation owner-paths", "");
  const waRe =
    /whatsapp|manual-work|manual-data|small-business-ai-automation|saas-exit|ai-automation-vs|ai-workflow|ai-tool|brand-trust/i;
  for (const p of deletedPages) if (waRe.test(p)) d3.push(`- \`${p}\``);
  d3.push("", "### Superseded / overlapping cost URLs", "");
  d3.push(
    "- `/resources/cloud-cost-owner-path/` — overlaps core ownership/governance guides; retire or 301 → `/resources/what-is-cloud-cost-ownership/` or `/resources/cloud-ai-cost-governance-before-you-cut/`."
  );
  d3.push("", "### Publications unrelated (or weakly related) to cost governance", "");
  for (const p of deletedPages) if (p.startsWith("/publications/")) d3.push(`- \`${p}\``);
  d3.push("", "## RETIRE / redirect-only (legacy agency & keyword aliases)", "");
  d3.push(
    "Keep as **301s only** (already in `_redirects` / middleware `legacyRedirects`). Do not rebuild pages:",
    ""
  );
  d3.push("- AI automation agency geo pages (`/ai-automation-agency-*`)");
  d3.push("- DPDP product pages (`/dpdp-*`)");
  d3.push(
    "- Old package lanes (`/industries`, `/growth-control-os`, `/whatsapp-lead-management-india`, `/policykart`, …)"
  );
  d3.push(
    "- Keyword FinOps aliases (`/finops`, `/cloud-cost-optimization`, `/aws-cost-optimization`, …) → `/services/`"
  );
  d3.push("- Old contact/book/audit aliases → `/request-fit-review/`");
  d3.push("", "## PRIVATE (not in public sitemap)", "");
  d3.push("- `/analytics/` — token-gated / noindex");
  d3.push("- `/api/contact/` — API surface");
  d3.push("- `/40e44a58612d3ad782ec35d292fa20ce.txt` — verification asset in allowlist");
  d3.push("", "## Recommended next internal steps (no outbound)", "");
  d3.push("1. Confirm 301 targets for every deleted resource/publication path.");
  d3.push(
    "2. Sync `llms.txt` to the KEEP core list (add home, resources hub, company, privacy, terms, why/*)."
  );
  d3.push("3. Leave production deploy blocked until redirect coverage + QA sign-off.");
  d3.push("");
  fs.writeFileSync(path.join(OUT, "03-keep-retire-proposal.md"), d3.join("\n"), "utf8");

  const summary = {
    total: totalN,
    core: coreN,
    keep: keepN,
    keep_including_core: coreN + keepN,
    retire: retireN,
    redirect_only: redirN,
    private: privN,
    on_disk: disk.size,
    deleted_pages: deletedPages.length,
    allowlist: allow.length,
    sitemapEntries: se.length,
    static_sitemap: ss.length,
    indexable_routes: ir.length,
    files: [
      "ops/day7-2026-11-26/01-url-inventory.md",
      "ops/day7-2026-11-26/02-route-drift.md",
      "ops/day7-2026-11-26/03-keep-retire-proposal.md",
    ],
    top_drift: [
      `${deletedPages.length} deleted content paths need redirect confirmation`,
      "llms.txt missing home/resources/company/privacy/terms/why/*",
      "/analytics/ and /api/contact/ private on disk",
      "verification token in allowlist only",
      "trailing-slash bare-path convention in middleware vs sitemaps",
    ],
  };
  fs.writeFileSync(path.join(OUT, "_summary.json"), JSON.stringify(summary, null, 2) + "\n", "utf8");
  console.log(JSON.stringify(summary, null, 2));
}

main();
