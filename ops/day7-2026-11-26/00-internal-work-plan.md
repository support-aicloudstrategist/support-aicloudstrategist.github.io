# Internal-only work plan — Day 7 onward
**Starts:** Thursday 2026-11-26  
**Mode:** Internal workspace only — **no customer reach-out**  
**Hard rule:** No first-touch messages, intro asks, follow-ups, LinkedIn posts, emails, or any outbound contact until **all** items below are done (or explicitly waived by Rajiv). See `.cursor/rules/no-outbound-until-internal-complete.mdc`.

## Why this plan exists
Acquisition Days 1–6 finished workspace todos (13/13) and queued outreach, but site hygiene is unfinished:
- ~130+ / stash WIP still sitting (buyer cleanup, URL inventory, legacy HTML retire, denser branded PDF) — four idle workstreams never closed
- Diagnostic publish is in git (`5c55ee1` / PDF rebuild `92a38cd`); live robots look indexable, but deploy/PDF/sample-page parity still needs a clean pass
- Middleware allowlist, static `sitemap.xml`, and `seo/indexable-routes.txt` are **out of sync** with each other
- Sample deliverable page still has Day 3 P0–P2 gaps; PDF build leftover junk (`pdf-tools/`, `.bak`, prestrip debug) is uncommitted noise
- Stashes hold large legacy-delete / analytics WIP that must be reviewed carefully before apply

## Gate (internal complete)
Call internal work **done** only when:
1. Live diagnostic page + sample PDF verified (indexable, no blank pages, branded fonts OK)
2. Full URL inventory written and agreed keep/retire list applied
3. Legacy HTML retired (or explicitly kept) with redirects + middleware/sitemap/routes aligned
4. Core buyer pages cleaned (claim-safe, CTA = fit-review + sample where useful)
5. Deploy of the cleanup commit verified on production
6. Ops close note marks **INTERNAL COMPLETE — outbound unlocked** (outreach still needs Rajiv’s explicit send)

---

## Day 7 — Thu 2026-11-26 — Deploy truth + PDF hygiene
**Theme:** Know what’s live; stop shipping junk.

| # | Work | Output |
|---|------|--------|
| 1 | Run `08-verify-diagnostic-live.ps1`; update `09-wrangler-deploy-list.ps1` to check `92a38cd` (not only `5c55ee1`) | Pass/fail note in this folder |
| 2 | Confirm production serves latest PDF + sample page; note any Pages lag | `01-deploy-verify.md` |
| 3 | PDF QA: rebuild via `scripts/build_sample_diagnostic_pdf.mjs`; confirm **0 blank pages**, page count, bytes; prove Syne/Figtree embed (not ASCII-grep only) | `02-pdf-qa.md` |
| 4 | Delete/ignore local junk: `downloads/.prestrip-debug.pdf`, `*.mjs.bak`, decide keep/drop `scripts/pdf-tools/` + inspect scripts | Clean tree note |
| 5 | Close Day 7 — no outbound | `07-close-day.md` |

**Non-goals:** No stash pop; no mass deletes; no customer contact.

---

## Day 8 — Fri 2026-11-27 — Inventory all site URLs
**Theme:** One source of truth before deletes.

| # | Work | Output |
|---|------|--------|
| 1 | Inventory: disk `**/index.html` folders, live sitemap (middleware), static `sitemap.xml`, `indexableExact`, `seo/indexable-routes.txt`, `_redirects` | `ops/day8-*/01-url-inventory.csv` (or md table) |
| 2 | Tag each URL: **core / keep / retire / redirect-only / already-404** | Same file, `disposition` column |
| 3 | Diff middleware vs `seo/indexable-routes.txt` vs static sitemap (known drift: diagnostic + before-you-cut missing from routes file; many legacy still in middleware) | `02-route-drift.md` |
| 4 | Propose lean core set (buyer path) vs retire set — **no deletes yet** | `03-keep-retire-proposal.md` |
| 5 | Close Day 8 | `07-close-day.md` |

**Maps to idle worker:** *inventory all site URLs*

---

## Day 9 — Sat 2026-11-28 — Buyer cleanup on core pages
**Theme:** Conversion path only; claim-safe.

| # | Work | Output |
|---|------|--------|
| 1 | Define core buyer path pages (home, services, pricing, request-fit-review, diagnostic, sample, ownership / before-you-cut, about, data-handling as needed) | List in `01-core-pages.md` |
| 2 | Pass each: hero/brand, one CTA (fit-review), optional sample link, no % savings, no draft/noindex leftovers | Edits on those pages only |
| 3 | Hub `/resources/`: sample + diagnostic cards prominent; demote or unlink retire candidates | Hub edit |
| 4 | Review stash `stash@{2}` / buyer-cleanup WIP **without blind apply** — cherry-pick only safe core-page bits | Note what was taken vs left |
| 5 | Close Day 9 | `07-close-day.md` |

**Maps to idle worker:** *buyer cleanup core pages*  
**Non-goals:** No mass legacy folder deletes today.

---

## Day 10 — Sun 2026-11-29 — Delete / retire legacy HTML
**Theme:** Execute Day 8 retire list safely.

| # | Work | Output |
|---|------|--------|
| 1 | From approved retire list: remove legacy HTML folders (publications off-offer, clinic/geo packs, superseded URLs) | Git deletions |
| 2 | Keep **301 redirects** in `_redirects` and/or middleware `legacyRedirects` for high-traffic/old links | Redirect map |
| 3 | Strip retired paths from `indexableExact`, `sitemapEntries`, static `sitemap.xml`, `seo/indexable-routes.txt`, `llms.txt` / `llms-full.txt` | Sync commit |
| 4 | Spot-check: retired URL → 301 or 404 as intended; core URLs still 200 | `01-retire-verify.md` |
| 5 | Close Day 10 | `07-close-day.md` |

**Maps to idle worker:** *delete retire legacy HTML*  
**Caution:** `stash@{0}` (~162 files) looks like this workstream — review vs current `main` before applying; prefer fresh deletes from Day 8 inventory over blind stash pop.

---

## Day 11 — Mon 2026-11-30 — Sample page + branded PDF finish
**Theme:** Proof asset conversion-ready.

| # | Work | Output |
|---|------|--------|
| 1 | Close Day 3 sample gaps P0–P1: hub visibility, “how to read” strip, decision-register table, evidence boundary, GCP/single-cloud note | Sample page HTML |
| 2 | PDF ↔ HTML parity (figures, SynthoSaaS, dates); denser branded layout already rebuilt — keep **no blank pages** | Rebuild + QA |
| 3 | Align JSON-LD `dateModified` / last reviewed; related links to diagnostic + before-you-cut | Schema/meta |
| 4 | Optional: sample-specific OG/preview asset (P3 — only if time) | Asset or skip note |
| 5 | Close Day 11 | `07-close-day.md` |

**Maps to idle worker:** *rebuild denser branded PDF* (finish + page parity)

---

## Day 12 — Tue 2026-12-01 — Middleware / sitemap sync + production deploy
**Theme:** Ship the internal cleanup.

| # | Work | Output |
|---|------|--------|
| 1 | Final sync: middleware ↔ static sitemap ↔ `seo/indexable-routes.txt` ↔ hub links | Single consistency pass |
| 2 | Commit + push cleanup (Rajiv approval for deploy if still required by standing rule) | Commit hash |
| 3 | Wrangler Pages deploy / confirm production SHA; run verify scripts | `01-prod-verify.md` |
| 4 | Live checklist: diagnostic indexable, sample PDF download, pricing geo headers still OK, retired URLs behave | Checklist |
| 5 | Close Day 12 | `07-close-day.md` |

---

## Day 13 — Wed 2026-12-02 — Buffer + INTERNAL COMPLETE gate
**Theme:** Catch residual; unlock outreach only after sign-off.

| # | Work | Output |
|---|------|--------|
| 1 | Fix anything failed on Day 12 verify | Patches |
| 2 | Drop remaining debug tooling from repo or document local-only | Hygiene |
| 3 | Write `INTERNAL-COMPLETE.md` in this ops tree: what’s done, what’s waived, outbound still requires Rajiv send | Gate file |
| 4 | **Do not** start customer contact automatically — wait for Rajiv | — |
| 5 | Close Day 13 | `07-close-day.md` |

---

## Explicit exclusions (every day)
- First-touch / follow-up / intro ask **sends**
- LinkedIn publish or scheduling
- Inventing buyer emails
- Blind `git stash pop` of 100+ file WIP without inventory
- Claiming savings % or client logos on any page

## Useful existing artifacts
- `ops/day6-2026-11-25/06-diagnostic-publish-prep.md`
- `ops/day6-2026-11-25/08-verify-diagnostic-live.ps1`
- `ops/day6-2026-11-25/09-wrangler-deploy-list.ps1`
- `ops/day3-2026-11-24/05-sample-deliverable-gaps.md`
- `scripts/build_sample_diagnostic_pdf.mjs`
- Stashes: `stash@{0}` legacy/publications wipe (~162), `stash@{1}` analytics, `stash@{2}` small buyer/analytics touch (~13)

## Sequencing summary
| Day | Date | Focus |
|-----|------|--------|
| 7 | Thu 26 Nov | Deploy + PDF hygiene |
| 8 | Fri 27 Nov | Full URL inventory |
| 9 | Sat 28 Nov | Buyer cleanup (core only) |
| 10 | Sun 29 Nov | Retire legacy HTML |
| 11 | Mon 30 Nov | Sample page + PDF finish |
| 12 | Tue 1 Dec | Sync routes + deploy verify |
| 13 | Wed 2 Dec | Buffer + internal-complete gate |
