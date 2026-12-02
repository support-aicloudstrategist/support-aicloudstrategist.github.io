# Day 7 route drift (INTERNAL)

Snapshot after partial working-tree cleanup toward the Cloud/AI cost diagnostic offer.

## Summary

Allowlist, `sitemapEntries`, static `sitemap.xml`, and `seo/indexable-routes.txt` are **largely aligned on the 26-page core set**. Remaining drift is residual references, private routes, and deleted pages that still need redirect/noindex policy.

## Top drift issues

1. **Working-tree deletions vs live risk:** 51 content paths are deleted locally (`git D`) but may still be live until deploy; ensure `_redirects`/middleware cover them before/at retire.
2. **`llms.txt` incomplete vs core:** missing home `/`, `/resources/`, `/company/`, `/privacy`, `/terms`, and all `/why/*` paths.
3. **Private routes on disk but not in public SEO lists:** `/analytics/` (`privateExact` / noindex) and `/api/contact/` — correct to omit from sitemap.
4. **IndexNow / verification token in `indexableExact`:** `/40e44a58612d3ad782ec35d292fa20ce.txt` allowlisted but absent from sitemaps/indexable-routes.
5. **Trailing-slash convention:** middleware `indexableExact` stores bare paths (`/about`) while sitemaps/routes use trailing slashes (`/about/`); runtime normalization must stay consistent.
6. **Static sitemap vs middleware sitemap:** both currently list the same 26 core locs. Keep middleware as edge-canonical so a stale static copy cannot pin an old set.
7. **`seo/indexable-routes.txt` matches core** (includes the cost-governance set).
8. **Legacy `_redirects` volume:** large alias set still maps agency/DPDP/FinOps keyword URLs → `/services/` or fit-review; keep as redirect-only, do not re-index.

## Matrix mismatches

### On disk but not in middleware allowlist

- `/analytics/ (private)`
- `/api/contact/ (private)`

### In middleware allowlist but not on disk

- (none)

### Allowlist minus sitemapEntries

- (none)

### sitemapEntries minus allowlist

- (none)

### Static sitemap minus sitemapEntries

- (none)

### sitemapEntries minus static sitemap

- (none)

### Core missing from indexable-routes

- (none)

### Deleted content paths (confirm 301 or intentional 404)

- `/publications/2026-07-10/cloud-trust-finops-operating-model.html`
- `/publications/2026-07-12/cloud-spend-trust-dashboard.html`
- `/publications/2026-07-13/cloud-cost-surprise-radar.html`
- `/publications/2026-09-07/cloud-bill-owner-triage.html`
- `/publications/2026-09-08/ai-agent-cost-spike-triage.html`
- `/publications/2026-09-21/cloud-cost-alert-triage-board.html`
- `/publications/2026-11-19/`
- `/publications/2026-11-19/aws-bill-owner-action-path.html`
- `/publications/2026-11-19/clinic-missed-calls-owner-callback-path.html`
- `/publications/2026-11-20/`
- `/publications/2026-11-20/ai-automation-small-business-owner-checklist.html`
- `/publications/2026-11-20/cloud-cost-out-of-control-owner-path.html`
- `/publications/2026-11-20/europe-healthtech-procurement-evidence-map.html`
- `/publications/2026-11-20/manual-work-automation-readiness-map-live.html/`
- `/publications/2026-11-20/manual-work-automation-readiness-map.html`
- `/publications/2026-11-21/`
- `/publications/2026-11-21/ai-tool-pilot-brief.html`
- `/publications/2026-11-21/ai-workflow-auto-act-or-ask-first.html`
- `/publications/2026-11-21/clinic-missed-call-owner-board.html`
- `/publications/2026-11-23/`
- `/publications/2026-11-23/ai-tool-access-review.html`
- `/publications/2026-11-24/`
- `/publications/2026-11-24/ai-output-verification-loop.html`
- `/publications/2026-11-24/saas-exit-readiness-checks.html`
- `/publications/2026-11-25/`
- `/publications/2026-11-25/recurring-report-automation-handoff.html`
- `/publications/2026-11-25/recurring-report-automation-handoff/`
- `/resources/ai-automation-vs-msp-vs-in-house/`
- `/resources/ai-tool-pilot-brief/`
- `/resources/ai-workflow-auto-act-or-ask-first/`
- `/resources/australia-nz-clinic-patient-growthos-readiness-checklist/`
- `/resources/brand-trust-monitoring/`
- `/resources/cloud-cost-owner-path/`
- `/resources/customer-problem-search/aws-cloud-bill-too-high/`
- `/resources/europe-healthtech-ai-trust-finops-readiness-map/`
- `/resources/europe-healthtech-procurement-response-readiness-checklist/`
- `/resources/global-whatsapp-lead-follow-up-vs-crm-automation-comparison/`
- `/resources/global-whatsapp-lead-follow-up-vs-crm-automation-comparison/whatsapp-enquiries-not-converting-owner-checklist.html`
- `/resources/india-healthcare-dpdp-patient-growthos-owner-path/`
- `/resources/ivf-clinic-lead-leakage-owner-map/`
- `/resources/manual-data-entry-owner-path/`
- `/resources/manual-work-automation-owner-path/`
- `/resources/middle-east-healthcare-growthos-cloud-trust-readiness-map/`
- `/resources/middle-east-healthcare-vendor-evidence-checklist/`
- `/resources/missed-patient-calls-owner-path/`
- `/resources/north-america-healthtech-ai-trust-finops-submission-gate/`
- `/resources/saas-exit-readiness-owner-path/`
- `/resources/singapore-clinic-pdpa-cloud-trust-finops-intake/`
- `/resources/small-business-ai-automation-owner-path/`
- `/resources/uae-healthcare-ai-pilot-readiness-owner-path/`
- `/resources/whatsapp-lead-follow-up-owner-path/`
