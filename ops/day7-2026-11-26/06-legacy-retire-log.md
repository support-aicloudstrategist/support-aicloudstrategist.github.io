# Day 7 — Legacy HTML retire log

Date: 2026-11-26  
Scope: INTERNAL ONLY. No outbound. No production deploy. No git commit/push.  
Goal: Delete/retire HTML off the current Cloud/AI cost diagnostic offer.

## Summary

| Metric | Count |
| --- | ---: |
| Folders deleted from disk | 35 |
| New `_redirects` 301 rules (Day7 block) | 49 |
| Existing `_redirects` retargeted | 2 (`/resources/ai-tool-pilot-brief` → `/resources/`) |
| Middleware `legacyRedirects` exact entries added | 31 |
| Middleware `legacyPrefixRedirects` entries added | 24 |
| Files updated (route/sitemap/hub/llms) | 6 |
| Keep-list paths missing after retire | 0 |

## Paths deleted (disk)

### Resources (23)

1. `resources/whatsapp-lead-follow-up-owner-path/`
2. `resources/uae-healthcare-ai-pilot-readiness-owner-path/`
3. `resources/small-business-ai-automation-owner-path/`
4. `resources/singapore-clinic-pdpa-cloud-trust-finops-intake/`
5. `resources/saas-exit-readiness-owner-path/`
6. `resources/north-america-healthtech-ai-trust-finops-submission-gate/`
7. `resources/missed-patient-calls-owner-path/`
8. `resources/middle-east-healthcare-vendor-evidence-checklist/`
9. `resources/middle-east-healthcare-growthos-cloud-trust-readiness-map/`
10. `resources/manual-work-automation-owner-path/`
11. `resources/manual-data-entry-owner-path/`
12. `resources/ivf-clinic-lead-leakage-owner-map/`
13. `resources/india-healthcare-dpdp-patient-growthos-owner-path/`
14. `resources/global-whatsapp-lead-follow-up-vs-crm-automation-comparison/`
15. `resources/europe-healthtech-procurement-response-readiness-checklist/`
16. `resources/europe-healthtech-ai-trust-finops-readiness-map/`
17. `resources/brand-trust-monitoring/`
18. `resources/australia-nz-clinic-patient-growthos-readiness-checklist/`
19. `resources/ai-workflow-auto-act-or-ask-first/`
20. `resources/ai-tool-pilot-brief/`
21. `resources/ai-automation-vs-msp-vs-in-house/`
22. `resources/cloud-cost-owner-path/` (superseded by core cost-governance guides)
23. `resources/customer-problem-search/` (incl. `aws-cloud-bill-too-high/`)

### Publications (12 date folders — not cost-governance core)

24. `publications/2026-07-10/`
25. `publications/2026-07-12/`
26. `publications/2026-07-13/`
27. `publications/2026-09-07/`
28. `publications/2026-09-08/`
29. `publications/2026-09-21/`
30. `publications/2026-11-19/`
31. `publications/2026-11-20/`
32. `publications/2026-11-21/`
33. `publications/2026-11-23/`
34. `publications/2026-11-24/`
35. `publications/2026-11-25/`

Empty `publications/` directory left on disk (no dated packs remain).

## Kept (verified present)

- `/`, `about/`, `pricing/`, `services/`, `request-fit-review/`
- `why/*`, `company/`, `privacy`, `terms`, `data-handling/`, `how-we-work/`, `scope-and-limits/`
- `resources/index.html` hub
- `resources/what-is-cloud-cost-ownership/`
- `resources/cloud-ai-cost-governance-before-you-cut/`
- `resources/ai-cost-governance-diagnostic/`
- `resources/sample-diagnostic-deliverable/`
- `resources/how-to-read-a-cloud-bill/`
- `resources/why-fixed-fee-diagnostics-beat-savings-share/`
- `resources/gpu-and-llm-inference-cost-governance/`
- `resources/ai-agent-and-cloud-automation-cost-checklist/`
- `assets/`, `css/`, `js/`, `functions/`, `downloads/` sample PDF, `analytics/`

## Route / sitemap fixes

### `functions/_middleware.ts`

- Removed all retired paths from `indexableExact` (clinic/geo/WhatsApp/automation/publications).
- Removed all retired paths from `sitemapEntries`; hub lastmod set to `2026-11-26`.
- Added `legacyRedirects` + `legacyPrefixRedirects` for retired important paths (see destinations below).

### `sitemap.xml`

- Rewrote to core keep set only (26 URLs). Removed clinic/geo/WhatsApp/automation/publications locs.

### `seo/indexable-routes.txt`

- No edit required — already listed only the cost-governance keep set.

### `_redirects`

- Retargeted `/resources/ai-tool-pilot-brief[/]` from hub hash to `/resources/`.
- Added Day7 block: 49 rules covering retired resource roots (slash variants) + `/publications` and `/publications/*`.

### `resources/index.html`

- Replaced legacy clinic/geo/WhatsApp/automation/publication cards with eight core cost-governance cards.
- Removed clinic missed-call FAQ JSON-LD.

### `llms.txt` / `llms-full.txt`

- Removed retired URL listings; kept diagnostic offer + core resource URLs only.

## Redirect destinations (important old paths)

| Old path | 301 destination | Rationale |
| --- | --- | --- |
| `/resources/cloud-cost-owner-path/` | `/resources/ai-cost-governance-diagnostic/` | Cost-ish → diagnostic |
| `/resources/customer-problem-search/aws-cloud-bill-too-high/` | `/resources/how-to-read-a-cloud-bill/` | Cost-ish → bill guide |
| `/resources/customer-problem-search/` | `/resources/` | Cost-ish hub |
| `/resources/ai-tool-pilot-brief/` | `/resources/` | Near-offer adjacent |
| `/resources/ai-workflow-auto-act-or-ask-first/` | `/resources/` | Near-offer adjacent |
| `/resources/ai-automation-vs-msp-vs-in-house/` | `/resources/` | Near-offer adjacent |
| Clinic / geo healthcare / WhatsApp / SMB automation / SaaS exit / brand-trust | `/` | Off current offer |
| `/publications/` and dated packs | `/resources/` | Publications retired; send to hub |

## Skipped (and why)

| Candidate | Why skipped |
| --- | --- |
| `aesthetic-clinics*`, remaining `ai-automation-agency*` HTML, `growth-control-os` pages, `webinars/`, `demos/` HTML | Not present as folders/pages on disk; already covered by prior `_redirects` / middleware aliases |
| `tests/`, `scripts/` referencing retired packs | Out of scope for HTML retire; not public routes |
| `assets/ai-creative-studio/`, `assets/dpdp-sprint/` | Assets tree explicitly KEEP; not HTML offer pages |
| `seo/indexable-routes.txt` rewrite | Already core-only; left unchanged |
| Git commit / push / production deploy / outbound | Explicitly forbidden by task |
| Blind `git stash pop` | Avoided; fresh deletes from current tree |

## Files updated

1. `functions/_middleware.ts`
2. `sitemap.xml`
3. `_redirects`
4. `resources/index.html`
5. `llms.txt`
6. `llms-full.txt`
7. `ops/day7-2026-11-26/06-legacy-retire-log.md` (this file)
