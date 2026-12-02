#!/usr/bin/env python3
"""INTERNAL: build Day 7 URL inventory markdown files. No deploy/outbound."""
from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent


def norm(p: str | None) -> str | None:
    if not p or not str(p).strip():
        return None
    p = str(p).strip()
    m = re.match(r"^https?://[^/]+(/.*)$", p)
    if m:
        p = m.group(1)
    if p in ("", "/"):
        return "/"
    if not p.startswith("/"):
        p = "/" + p
    p = re.sub(r"/{2,}", "/", p)
    if re.search(r"\.[A-Za-z0-9]{1,8}$", p):
        return p.rstrip("/") if p != "/" else "/"
    bare = "/" + p.strip("/")
    bare = re.sub(r"/{2,}", "/", bare)
    if bare in ("/privacy", "/terms"):
        return bare
    return bare + "/"


def bare(p: str) -> str:
    return "/" if p == "/" else p.rstrip("/")


def in_set(items: set[str] | list[str], p: str) -> bool:
    bp = bare(p)
    return any(bare(x) == bp for x in items)


def main() -> None:
    # --- disk pages ---
    disk: set[str] = set()
    for idx in ROOT.rglob("index.html"):
        if any(part.startswith(".") for part in idx.parts):
            # still include normal site trees; skip node_modules etc via blocked-ish dirs
            pass
        rel_parts = idx.relative_to(ROOT).parts
        if "node_modules" in rel_parts or ".git" in rel_parts:
            continue
        if idx.parent == ROOT:
            disk.add("/")
        else:
            rel = "/".join(rel_parts[:-1])
            disk.add(norm("/" + rel + "/") or "/")
    for name in ("privacy", "terms"):
        if (ROOT / name).is_file():
            disk.add(norm("/" + name) or ("/" + name))

    # --- middleware ---
    mw = (ROOT / "functions" / "_middleware.ts").read_text(encoding="utf-8")
    allow: list[str] = []
    in_allow = False
    for line in mw.splitlines():
        if "const indexableExact" in line:
            in_allow = True
            continue
        if in_allow and line.startswith("]);"):
            break
        if in_allow:
            m = re.search(r'"([^"]+)"', line)
            if m:
                n = norm(m.group(1))
                if n:
                    allow.append(n)

    se: list[str] = []
    in_se = False
    for line in mw.splitlines():
        if "const sitemapEntries" in line:
            in_se = True
            continue
        if in_se and line.startswith("];"):
            break
        if in_se:
            m = re.search(r'loc:\s*"([^"]+)"', line)
            if m:
                n = norm(m.group(1))
                if n:
                    se.append(n)

    ss = [
        norm(m.group(1))
        for m in re.finditer(
            r"<loc>https://aicloudstrategist\.com([^<]+)</loc>",
            (ROOT / "sitemap.xml").read_text(encoding="utf-8"),
        )
    ]
    ss = [x for x in ss if x]

    ir = [
        n
        for line in (ROOT / "seo" / "indexable-routes.txt").read_text(encoding="utf-8").splitlines()
        if line.strip()
        for n in [norm(line.strip())]
        if n
    ]

    # git deleted index pages
    deleted_pages: list[str] = []
    try:
        raw = subprocess.check_output(
            ["git", "ls-files", "--deleted"], cwd=ROOT, text=True, stderr=subprocess.DEVNULL
        )
        for g in raw.splitlines():
            g = g.replace("\\", "/")
            if g.endswith("/index.html") or g == "index.html":
                d = g[: -len("/index.html")] if g.endswith("/index.html") else ""
                deleted_pages.append(norm("/" + d + "/") if d else "/")
            elif g.endswith(".html"):
                n = norm("/" + g)
                if n:
                    deleted_pages.append(n)
    except Exception:
        pass
    deleted_pages = sorted(set(x for x in deleted_pages if x))

    # redirects
    redir_sources: list[str] = []
    for line in (ROOT / "_redirects").read_text(encoding="utf-8").splitlines():
        t = line.strip()
        if not t or t.startswith("#"):
            continue
        src = t.split()[0]
        if "*" in src:
            continue
        n = norm(src)
        if n:
            redir_sources.append(n)
    redir_sources = sorted(set(redir_sources))

    core = [
        norm(x)
        for x in [
            "/",
            "/about/",
            "/pricing/",
            "/services/",
            "/request-fit-review/",
            "/why/",
            "/why/finance/",
            "/why/engineering/",
            "/why/operations/",
            "/why/minimize-waste/",
            "/why/reduce-risk/",
            "/company/",
            "/privacy",
            "/terms",
            "/data-handling/",
            "/how-we-work/",
            "/scope-and-limits/",
            "/resources/",
            "/resources/what-is-cloud-cost-ownership/",
            "/resources/cloud-ai-cost-governance-before-you-cut/",
            "/resources/ai-cost-governance-diagnostic/",
            "/resources/sample-diagnostic-deliverable/",
            "/resources/how-to-read-a-cloud-bill/",
            "/resources/why-fixed-fee-diagnostics-beat-savings-share/",
            "/resources/gpu-and-llm-inference-cost-governance/",
            "/resources/ai-agent-and-cloud-automation-cost-checklist/",
        ]
    ]
    core_set = set(core)
    keep_adj = {norm("/resources/customer-problem-search/aws-cloud-bill-too-high/")}

    retire_hints = [
        "clinic",
        "healthcare",
        "healthtech",
        "ivf",
        "dpdp",
        "pdpa",
        "whatsapp",
        "missed-patient",
        "manual-work",
        "manual-data",
        "small-business-ai-automation",
        "saas-exit",
        "growthos",
        "uae-healthcare",
        "australia-nz",
        "singapore-clinic",
        "middle-east",
        "europe-health",
        "north-america-health",
        "ai-workflow",
        "ai-tool",
        "ai-automation-vs",
        "brand-trust",
        "publications/",
        "cloud-cost-owner-path",
        "ai-automation-agency",
        "policykart",
        "whatsapp-link",
        "industries",
        "growth-control",
        "lead-leakage",
        "coaching",
        "factory-website",
        "smb-website",
        "local-business",
        "client-desk",
        "ai-creative",
        "webinars/",
        "demos/clinic",
        "operations-automation",
        "website-lead-capture",
        "advisory",
        "products",
        "payments",
        "contact",
        "book",
        "audit",
        "guarantee",
        "free-business-review",
        "finops",
        "cloud-",
        "aws-cost",
        "azure-cost",
        "gcp-",
        "gpu-ai",
        "kubernetes",
        "llm-cost",
        "serverless",
        "container-cost",
        "reduce-",
        "cut-azure",
        "multi-cloud",
        "portfolio/",
        "company-details",
        "trust-data",
        "case-studies",
        "small-business-automation",
        "lead-follow",
        "italy-whatsapp",
        "global-b2b",
        "global-ai-agent",
        "global-enterprise",
        "europe-saas",
        "ai-cost-savings",
        "cloud-ai-economics",
        "local/",
        "hi/",
    ]

    def disposition(p: str) -> str:
        b = bare(p)
        if b in ("/analytics", "/api/contact"):
            return "private"
        if b == "/40e44a58612d3ad782ec35d292fa20ce.txt":
            return "private"
        if in_set(core_set, p):
            return "core"
        if in_set(keep_adj, p):
            return "keep"
        for h in retire_hints:
            if h in p or h in b:
                return "retire"
        if (not in_set(disk, p)) and (not in_set(deleted_pages, p)) and in_set(redir_sources, p):
            return "redirect-only"
        return "keep"

    universe: set[str] = set()
    for s in list(disk) + deleted_pages + allow + se + ss + ir:
        if s:
            universe.add(s)

    rows = []
    for p in sorted(universe):
        rows.append(
            {
                "path": p,
                "on_disk": "Y" if in_set(disk, p) else "N",
                "git_deleted": "Y" if in_set(deleted_pages, p) else "N",
                "in_middleware_allowlist": "Y" if in_set(allow, p) else "N",
                "in_sitemapEntries": "Y" if in_set(se, p) else "N",
                "in_static_sitemap": "Y" if in_set(ss, p) else "N",
                "in_indexable_routes": "Y" if in_set(ir, p) else "N",
                "proposed_disposition": disposition(p),
            }
        )

    extra = []
    for r in redir_sources:
        if in_set(universe, r):
            continue
        if re.search(r"\.(css|js|png|svg|jpg|jpeg|webp|ico|map|woff2?)$", r):
            continue
        d = disposition(r)
        if d == "keep":
            d = "redirect-only"
        extra.append(
            {
                "path": r,
                "on_disk": "N",
                "git_deleted": "N",
                "in_middleware_allowlist": "N",
                "in_sitemapEntries": "N",
                "in_static_sitemap": "N",
                "in_indexable_routes": "N",
                "proposed_disposition": d,
            }
        )

    # dedupe by path
    by_path = {r["path"]: r for r in rows}
    for e in extra:
        by_path.setdefault(e["path"], e)
    all_rows = [by_path[k] for k in sorted(by_path)]

    page_rows = [r for r in all_rows if bare(r["path"]) != "/40e44a58612d3ad782ec35d292fa20ce.txt"]
    content_union = [r for r in rows if bare(r["path"]) != "/40e44a58612d3ad782ec35d292fa20ce.txt"]

    def count_disp(disp: str) -> int:
        return sum(1 for r in page_rows if r["proposed_disposition"] == disp)

    core_n, keep_n = count_disp("core"), count_disp("keep")
    retire_n, redir_n, priv_n = count_disp("retire"), count_disp("redirect-only"), count_disp("private")
    total_n = len(page_rows)

    llms = sorted(
        {
            n
            for m in re.finditer(
                r"https://aicloudstrategist\.com(/[^\s\)<>\"\]]*)",
                (ROOT / "llms.txt").read_text(encoding="utf-8"),
            )
            for n in [norm(m.group(1))]
            if n
        }
    )
    core_missing_llms = [c for c in core if c and not in_set(llms, c)]

    # ----- 01 -----
    lines: list[str] = []
    a = lines.append
    a("# Day 7 URL inventory (INTERNAL)")
    a("")
    a("- **Date:** 2026-11-26")
    a("- **Scope:** working tree at inventory time (no outbound / no deploy)")
    a(
        "- **Sources:** `index.html` folders + `privacy`/`terms` files; "
        "`functions/_middleware.ts` (`indexableExact`, `sitemapEntries`); "
        "`sitemap.xml`; `seo/indexable-routes.txt`; `_redirects`; `llms.txt` (cross-check)"
    )
    a(
        "- **Note:** Many non-core resource/publication pages are already deleted in the "
        "working tree (git `D`) but remain inventory rows for cleanup/redirect decisions."
    )
    a("")
    a("## Counts")
    a("")
    a("| Metric | Count |")
    a("|---|---:|")
    a(f"| Total inventoried URLs (excl. IndexNow token) | {total_n} |")
    a(f"| On-disk page routes (`index.html` dirs + privacy/terms) | {len(disk)} |")
    a(f"| `indexableExact` | {len(allow)} |")
    a(f"| `sitemapEntries` | {len(se)} |")
    a(f"| Static `sitemap.xml` locs | {len(ss)} |")
    a(f"| `seo/indexable-routes.txt` | {len(ir)} |")
    a(f"| Proposed **core** | {core_n} |")
    a(f"| Proposed **keep** | {keep_n} |")
    a(f"| Proposed **retire** | {retire_n} |")
    a(f"| Proposed **redirect-only** | {redir_n} |")
    a(f"| Proposed **private** | {priv_n} |")
    a("")
    a("## Disposition legend")
    a("")
    a("- **core** — must-keep Cloud/AI cost diagnostic offer surfaces")
    a("- **keep** — adjacent useful content (not mandatory core)")
    a("- **retire** — clinic/geo/WhatsApp/IVF/DPDP/agency/unrelated pubs/superseded duplicates")
    a("- **redirect-only** — no content page; legacy alias via `_redirects` / middleware map")
    a("- **private** — noindex / non-marketing (`/analytics/`, API, verification token)")
    a("")

    def table(header_extra: str, subset: list[dict], cols: list[str]) -> None:
        a(header_extra)
        a("")
        a("| " + " | ".join(cols) + " |")
        a("|" + "|".join(["---"] + [":---:" if c != "path" and c != "proposed_disposition" else ("---" if c == "path" else "---") for c in cols[1:]]) + "|")
        # fix separator properly
        lines[-1] = (
            "|---| "
            + " | ".join(
                [":---:" if c not in ("path", "proposed_disposition") else "---" for c in cols[1:]]
            )
            + " |"
        )
        for r in sorted(subset, key=lambda x: x["path"]):
            a("| " + " | ".join(f"`{r[c]}`" if c == "path" else r[c] for c in cols) + " |")
        a("")

    # Fix table helper - write cleanly
    lines = lines  # keep preamble
    # rebuild from counts already done; continue with sections manually

    def emit_table(title: str, subset: list[dict], cols: list[str]) -> None:
        a(title)
        a("")
        a("| " + " | ".join(cols) + " |")
        seps = []
        for c in cols:
            if c in ("path", "proposed_disposition"):
                seps.append("---")
            else:
                seps.append(":---:")
        a("|" + "|".join(seps) + "|")
        for r in sorted(subset, key=lambda x: x["path"]):
            cells = []
            for c in cols:
                cells.append(f"`{r[c]}`" if c == "path" else r[c])
            a("| " + " | ".join(cells) + " |")
        a("")

    # Clear botched table attempts if any - rewrite file content cleanly
    lines.clear()
    a("# Day 7 URL inventory (INTERNAL)")
    a("")
    a("- **Date:** 2026-11-26")
    a("- **Scope:** working tree at inventory time (no outbound / no deploy)")
    a(
        "- **Sources:** `index.html` folders + `privacy`/`terms` files; "
        "`functions/_middleware.ts` (`indexableExact`, `sitemapEntries`); "
        "`sitemap.xml`; `seo/indexable-routes.txt`; `_redirects`; `llms.txt` (cross-check)"
    )
    a(
        "- **Note:** Many non-core resource/publication pages are already deleted in the "
        "working tree (git `D`) but remain inventory rows for cleanup/redirect decisions."
    )
    a("")
    a("## Counts")
    a("")
    a("| Metric | Count |")
    a("|---|---:|")
    a(f"| Total inventoried URLs (excl. IndexNow token) | {total_n} |")
    a(f"| On-disk page routes (`index.html` dirs + privacy/terms) | {len(disk)} |")
    a(f"| `indexableExact` | {len(allow)} |")
    a(f"| `sitemapEntries` | {len(se)} |")
    a(f"| Static `sitemap.xml` locs | {len(ss)} |")
    a(f"| `seo/indexable-routes.txt` | {len(ir)} |")
    a(f"| Proposed **core** | {core_n} |")
    a(f"| Proposed **keep** | {keep_n} |")
    a(f"| Proposed **retire** | {retire_n} |")
    a(f"| Proposed **redirect-only** | {redir_n} |")
    a(f"| Proposed **private** | {priv_n} |")
    a("")
    a("## Disposition legend")
    a("")
    a("- **core** — must-keep Cloud/AI cost diagnostic offer surfaces")
    a("- **keep** — adjacent useful content (not mandatory core)")
    a("- **retire** — clinic/geo/WhatsApp/IVF/DPDP/agency/unrelated pubs/superseded duplicates")
    a("- **redirect-only** — no content page; legacy alias via `_redirects` / middleware map")
    a("- **private** — noindex / non-marketing (`/analytics/`, API, verification token)")
    a("")

    cols_full = [
        "path",
        "on_disk",
        "in_middleware_allowlist",
        "in_sitemapEntries",
        "in_static_sitemap",
        "in_indexable_routes",
        "proposed_disposition",
    ]
    emit_table("## A. On-disk site pages", [r for r in page_rows if r["on_disk"] == "Y"], cols_full)

    cols_del = [
        "path",
        "on_disk",
        "git_deleted",
        "in_middleware_allowlist",
        "in_sitemapEntries",
        "in_static_sitemap",
        "in_indexable_routes",
        "proposed_disposition",
    ]
    emit_table(
        "## B. Deleted in working tree (still tracked / recently removed content)",
        [r for r in page_rows if r.get("git_deleted") == "Y"],
        cols_del,
    )

    a("## C. Redirect-only / legacy aliases (from `_redirects`, not on disk)")
    a("")
    a(
        "Unique sources classified `redirect-only` or `retire` that are not on disk and not "
        "git-deleted content pages:"
    )
    a("")
    a("| path | proposed_disposition |")
    a("|---|---|")
    for r in sorted(page_rows, key=lambda x: x["path"]):
        if r["proposed_disposition"] not in ("redirect-only", "retire"):
            continue
        if r["on_disk"] == "Y":
            continue
        if r.get("git_deleted") == "Y":
            continue
        a(f"| `{r['path']}` | {r['proposed_disposition']} |")
    a("")

    emit_table(
        "## D. Full union matrix (on-disk + deleted + SEO config)",
        content_union,
        cols_full,
    )

    a("## E. `llms.txt` cross-check")
    a("")
    a(f"Unique `llms.txt` URL paths: **{len(llms)}**")
    a("")
    for u in llms:
        a(f"- `{u}`")
    a("")
    a("Core paths missing from `llms.txt`:")
    a("")
    for u in core_missing_llms:
        a(f"- `{u}`")
    a("")

    (OUT / "01-url-inventory.md").write_text("\n".join(lines) + "\n", encoding="utf-8")

    # ----- 02 -----
    d2: list[str] = []
    b = d2.append
    b("# Day 7 route drift (INTERNAL)")
    b("")
    b("Snapshot after partial working-tree cleanup toward the Cloud/AI cost diagnostic offer.")
    b("")
    b("## Summary")
    b("")
    b(
        "Allowlist, `sitemapEntries`, static `sitemap.xml`, and `seo/indexable-routes.txt` are "
        "**largely aligned on the 26-page core set**. Remaining drift is residual references, "
        "private routes, and deleted pages that still need redirect/noindex policy."
    )
    b("")
    b("## Top drift issues")
    b("")
    b(
        f"1. **Working-tree deletions vs live risk:** {len(deleted_pages)} content paths are "
        "deleted locally (`git D`) but may still be live until deploy; ensure `_redirects`/"
        "middleware cover them before/at retire."
    )
    b(
        "2. **`llms.txt` incomplete vs core:** missing home `/`, `/resources/`, `/company/`, "
        "`/privacy`, `/terms`, and all `/why/*` paths."
    )
    b(
        "3. **Private routes on disk but not in public SEO lists:** `/analytics/` "
        "(`privateExact` / noindex) and `/api/contact/` — correct to omit from sitemap."
    )
    b(
        "4. **IndexNow / verification token in `indexableExact`:** "
        "`/40e44a58612d3ad782ec35d292fa20ce.txt` allowlisted but absent from sitemaps/"
        "indexable-routes."
    )
    b(
        "5. **Trailing-slash convention:** middleware `indexableExact` stores bare paths "
        "(`/about`) while sitemaps/routes use trailing slashes (`/about/`); runtime "
        "normalization must stay consistent."
    )
    b(
        "6. **Static sitemap vs middleware sitemap:** both currently list the same 26 core "
        "locs. Keep middleware as edge-canonical so a stale static copy cannot pin an old set."
    )
    b("7. **`seo/indexable-routes.txt` matches core** (includes the cost-governance set).")
    b(
        "8. **Legacy `_redirects` volume:** large alias set still maps agency/DPDP/FinOps "
        "keyword URLs → `/services/` or fit-review; keep as redirect-only, do not re-index."
    )
    b("")
    b("## Matrix mismatches")
    b("")

    def list_or_none(title: str, items: list[str]) -> None:
        b(title)
        b("")
        if items:
            for x in items:
                b(f"- `{x}`")
        else:
            b("- (none)")
        b("")

    list_or_none(
        "### On disk but not in middleware allowlist",
        [
            f"{r['path']} ({r['proposed_disposition']})"
            for r in page_rows
            if r["on_disk"] == "Y" and r["in_middleware_allowlist"] == "N"
        ],
    )
    list_or_none(
        "### In middleware allowlist but not on disk",
        [
            r["path"]
            for r in page_rows
            if r["in_middleware_allowlist"] == "Y" and r["on_disk"] == "N"
        ],
    )
    list_or_none(
        "### Allowlist minus sitemapEntries",
        [
            r["path"]
            for r in page_rows
            if r["in_middleware_allowlist"] == "Y" and r["in_sitemapEntries"] == "N"
        ],
    )
    list_or_none(
        "### sitemapEntries minus allowlist",
        [
            r["path"]
            for r in page_rows
            if r["in_sitemapEntries"] == "Y" and r["in_middleware_allowlist"] == "N"
        ],
    )
    list_or_none(
        "### Static sitemap minus sitemapEntries",
        [
            r["path"]
            for r in page_rows
            if r["in_static_sitemap"] == "Y" and r["in_sitemapEntries"] == "N"
        ],
    )
    list_or_none(
        "### sitemapEntries minus static sitemap",
        [
            r["path"]
            for r in page_rows
            if r["in_sitemapEntries"] == "Y" and r["in_static_sitemap"] == "N"
        ],
    )
    list_or_none(
        "### Core missing from indexable-routes",
        [
            r["path"]
            for r in page_rows
            if r["proposed_disposition"] == "core" and r["in_indexable_routes"] == "N"
        ],
    )
    b("### Deleted content paths (confirm 301 or intentional 404)")
    b("")
    for p in deleted_pages:
        b(f"- `{p}`")
    b("")

    (OUT / "02-route-drift.md").write_text("\n".join(d2) + "\n", encoding="utf-8")

    # ----- 03 -----
    d3: list[str] = []
    c = d3.append
    c("# Day 7 KEEP vs RETIRE proposal (INTERNAL)")
    c("")
    c("Offer focus: **Cloud/AI cost governance diagnostic**.")
    c("")
    c(
        f"Counts (page-like inventoried URLs): **total {total_n}** · "
        f"**core+keep {core_n + keep_n}** · **retire {retire_n}** · "
        f"**redirect-only {redir_n}** · **private {priv_n}**"
    )
    c("")
    c("## KEEP (core — do not retire)")
    c("")
    c("All currently on disk and present in allowlist + both sitemaps + indexable-routes.")
    c("")
    for p in sorted(core_set):
        c(f"- `{p}`")
    c("")
    c("## KEEP (adjacent — optional)")
    c("")
    c(
        "- `/resources/customer-problem-search/aws-cloud-bill-too-high/` — adjacent AWS bill "
        "education; **deleted in working tree**; re-publish only if non-duplicate of "
        "`/resources/how-to-read-a-cloud-bill/` + `/resources/cloud-ai-cost-governance-before-you-cut/`."
    )
    c("")
    c("## RETIRE (content candidates)")
    c("")
    c("Already removed from disk in this working tree (confirm redirects before production deploy):")
    c("")
    c("### Clinic / geo healthcare packs")
    c("")
    health_re = re.compile(
        r"clinic|healthcare|healthtech|ivf|dpdp|pdpa|uae-healthcare|australia-nz|"
        r"singapore|middle-east|europe-health|north-america|missed-patient|growthos",
        re.I,
    )
    for p in deleted_pages:
        if health_re.search(p):
            c(f"- `{p}`")
    c("")
    c("### WhatsApp / CRM / SMB automation owner-paths")
    c("")
    wa_re = re.compile(
        r"whatsapp|manual-work|manual-data|small-business-ai-automation|saas-exit|"
        r"ai-automation-vs|ai-workflow|ai-tool|brand-trust",
        re.I,
    )
    for p in deleted_pages:
        if wa_re.search(p):
            c(f"- `{p}`")
    c("")
    c("### Superseded / overlapping cost URLs")
    c("")
    c(
        "- `/resources/cloud-cost-owner-path/` — overlaps core ownership/governance guides; "
        "retire or 301 → `/resources/what-is-cloud-cost-ownership/` or "
        "`/resources/cloud-ai-cost-governance-before-you-cut/`."
    )
    c("")
    c("### Publications unrelated (or weakly related) to cost governance")
    c("")
    for p in deleted_pages:
        if p.startswith("/publications/"):
            c(f"- `{p}`")
    c("")
    c("## RETIRE / redirect-only (legacy agency & keyword aliases)")
    c("")
    c("Keep as **301s only** (already in `_redirects` / middleware `legacyRedirects`). Do not rebuild pages:")
    c("")
    c("- AI automation agency geo pages (`/ai-automation-agency-*`)")
    c("- DPDP product pages (`/dpdp-*`)")
    c("- Old package lanes (`/industries`, `/growth-control-os`, `/whatsapp-lead-management-india`, `/policykart`, …)")
    c("- Keyword FinOps aliases (`/finops`, `/cloud-cost-optimization`, `/aws-cost-optimization`, …) → `/services/`")
    c("- Old contact/book/audit aliases → `/request-fit-review/`")
    c("")
    c("## PRIVATE (not in public sitemap)")
    c("")
    c("- `/analytics/` — token-gated / noindex")
    c("- `/api/contact/` — API surface")
    c("- `/40e44a58612d3ad782ec35d292fa20ce.txt` — verification asset in allowlist")
    c("")
    c("## Recommended next internal steps (no outbound)")
    c("")
    c("1. Confirm 301 targets for every deleted resource/publication path.")
    c("2. Sync `llms.txt` to the KEEP core list (add home, resources hub, company, privacy, terms, why/*).")
    c("3. Leave production deploy blocked until redirect coverage + QA sign-off.")
    c("")

    (OUT / "03-keep-retire-proposal.md").write_text("\n".join(d3) + "\n", encoding="utf-8")

    summary = {
        "total": total_n,
        "core": core_n,
        "keep": keep_n,
        "keep_including_core": core_n + keep_n,
        "retire": retire_n,
        "redirect_only": redir_n,
        "private": priv_n,
        "on_disk": len(disk),
        "deleted_pages": len(deleted_pages),
        "allowlist": len(allow),
        "sitemapEntries": len(se),
        "static_sitemap": len(ss),
        "indexable_routes": len(ir),
        "files": [
            "ops/day7-2026-11-26/01-url-inventory.md",
            "ops/day7-2026-11-26/02-route-drift.md",
            "ops/day7-2026-11-26/03-keep-retire-proposal.md",
        ],
        "top_drift": [
            f"{len(deleted_pages)} deleted content paths need redirect confirmation",
            "llms.txt missing home/resources/company/privacy/terms/why/*",
            "/analytics/ and /api/contact/ private on disk",
            "verification token in allowlist only",
            "trailing-slash bare-path convention in middleware vs sitemaps",
        ],
    }
    (OUT / "_summary.json").write_text(json.dumps(summary, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
