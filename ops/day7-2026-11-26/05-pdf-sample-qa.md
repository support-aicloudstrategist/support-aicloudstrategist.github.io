# Day 7 — Sample diagnostic PDF + HTML QA
**Date:** 2026-11-26  
**Mode:** Internal only — no outbound, no production deploy, no git commit/push  
**Script:** `scripts/build_sample_diagnostic_pdf.mjs` (Figtree + Syne from `assets/fonts/`)

## PDF rebuild

| Field | Result |
|-------|--------|
| Primary path | `downloads/sample-cloud-ai-cost-governance-diagnostic.pdf` |
| Secondary path | `resources/sample-diagnostic-deliverable/sample-cloud-ai-cost-governance-diagnostic.pdf` |
| Bytes | **39,400** (both copies; hashes match) |
| Page count | **4** |
| Empty / blank pages | **0** |
| Auto page-breaks added | 0 |
| Skipped empty breaks | 0 |
| Fonts embedded | Figtree + Syne present; `/FontFile2` present |

### Body-content check (pdfjs-dist text extraction)

Header/footer noise stripped (brand, “Synthetic data…”, page X of Y, CIN, fit-review URL). Empty threshold: body &lt; 40 chars.

| Page | Body chars | Empty? | Preview (truncated) |
|------|------------|--------|-------------------|
| 1 | 3265 | no | CLOUD & AI COST GOVERNANCE DIAGNOSTIC / SynthoSaaS / USD 186,400… |
| 2 | 3944 | no | Evidence register rows / stakeholder tables… |
| 3 | 3447 | no | Risk matrix / Act–Investigate–Hold register… |
| 4 | 326 | no | Fit-check CTA + synthetic disclaimer… |

Page 4 is short (CTA / boundaries only) but has real body text — not a blank page.

## HTML updates (`resources/sample-diagnostic-deliverable/index.html`)

Closed Day 3 P1–P2 gaps still open on the sample page:

1. **How to read this sample** strip — synthetic, fixed-fee shape, not promised, next = fit check  
2. **Act / Investigate / Hold decision table** — 5-row excerpt (A2, A3, I1, I3, H2) aligned with PDF register IDs  
3. **Evidence boundary** section — never-on-form vs after-fit/NDA exports; links `/data-handling/`  
4. **GCP / single-cloud note** — structure applies without multi-cloud claim; meta scope relabeled “Single-estate diagnostic sample”  
5. **Dates aligned** — `dateModified` + Last reviewed → **2026-11-26**  
6. **Related reading** — `/resources/ai-cost-governance-diagnostic/` + `/resources/cloud-ai-cost-governance-before-you-cut/`  
7. **Parity touch** — MoM copy set to **~12%** to match PDF (was 14% on HTML)

## Junk cleanup

| Item | Action |
|------|--------|
| `downloads/.prestrip-debug.pdf` | Deleted |
| `scripts/build_sample_diagnostic_pdf.mjs.bak` | Deleted |
| `scripts/pdf-tools/node_modules/` | Left on disk for local builds; **added to `.gitignore`** (do not commit) |
| `scripts/pdf-tools/package.json` (+ lock) | Kept — required by build script |

## Remaining gaps (not closed this pass)

- **Day 3 P0:** Resources hub “Sample diagnostic pack” card visibility; outreach CTA wiring (blocked until internal complete + outbound auth)  
- **Spend-table shape:** HTML “service family” breakdown still differs from PDF cost-pool ownership table (shares/labels); shared headline figures (USD 186,400 / Aug 2026 / SynthoSaaS / 61% assigned) match  
- **P2 sitemap:** middleware vs static `sitemap.xml` sync not re-audited here  
- **P3:** Sample-specific OG / PDF preview thumbnail still generic  
- **Deploy:** PDF + HTML changes are workspace-only — not live until an approved deploy  
- **Page 4 density:** optional future densify (still has body; not blank)

## Explicit non-claims (unchanged)

No verified savings %, ROI, client logos, or implication that the sample is a completed paid engagement.
