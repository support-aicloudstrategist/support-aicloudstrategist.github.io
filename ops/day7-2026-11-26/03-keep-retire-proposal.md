# Day 7 KEEP vs RETIRE proposal (INTERNAL)

Offer focus: **Cloud/AI cost governance diagnostic**.

Counts (page-like inventoried URLs): **total 224** · **core+keep 27** · **retire 185** · **redirect-only 10** · **private 2**

## KEEP (core — do not retire)

All currently on disk and present in allowlist + both sitemaps + indexable-routes.

- `/`
- `/about/`
- `/company/`
- `/data-handling/`
- `/how-we-work/`
- `/pricing/`
- `/privacy`
- `/request-fit-review/`
- `/resources/`
- `/resources/ai-agent-and-cloud-automation-cost-checklist/`
- `/resources/ai-cost-governance-diagnostic/`
- `/resources/cloud-ai-cost-governance-before-you-cut/`
- `/resources/gpu-and-llm-inference-cost-governance/`
- `/resources/how-to-read-a-cloud-bill/`
- `/resources/sample-diagnostic-deliverable/`
- `/resources/what-is-cloud-cost-ownership/`
- `/resources/why-fixed-fee-diagnostics-beat-savings-share/`
- `/scope-and-limits/`
- `/services/`
- `/terms`
- `/why/`
- `/why/engineering/`
- `/why/finance/`
- `/why/minimize-waste/`
- `/why/operations/`
- `/why/reduce-risk/`

## KEEP (adjacent — optional)

- `/resources/customer-problem-search/aws-cloud-bill-too-high/` — adjacent AWS bill education; **deleted in working tree**; re-publish only if non-duplicate of `/resources/how-to-read-a-cloud-bill/` + `/resources/cloud-ai-cost-governance-before-you-cut/`.

## RETIRE (content candidates)

Already removed from disk in this working tree (confirm redirects before production deploy):

### Clinic / geo healthcare packs

- `/publications/2026-11-19/clinic-missed-calls-owner-callback-path.html`
- `/publications/2026-11-20/europe-healthtech-procurement-evidence-map.html`
- `/publications/2026-11-21/clinic-missed-call-owner-board.html`
- `/resources/australia-nz-clinic-patient-growthos-readiness-checklist/`
- `/resources/europe-healthtech-ai-trust-finops-readiness-map/`
- `/resources/europe-healthtech-procurement-response-readiness-checklist/`
- `/resources/india-healthcare-dpdp-patient-growthos-owner-path/`
- `/resources/ivf-clinic-lead-leakage-owner-map/`
- `/resources/middle-east-healthcare-growthos-cloud-trust-readiness-map/`
- `/resources/middle-east-healthcare-vendor-evidence-checklist/`
- `/resources/missed-patient-calls-owner-path/`
- `/resources/north-america-healthtech-ai-trust-finops-submission-gate/`
- `/resources/singapore-clinic-pdpa-cloud-trust-finops-intake/`
- `/resources/uae-healthcare-ai-pilot-readiness-owner-path/`

### WhatsApp / CRM / SMB automation owner-paths

- `/publications/2026-11-20/manual-work-automation-readiness-map-live.html/`
- `/publications/2026-11-20/manual-work-automation-readiness-map.html`
- `/publications/2026-11-21/ai-tool-pilot-brief.html`
- `/publications/2026-11-21/ai-workflow-auto-act-or-ask-first.html`
- `/publications/2026-11-23/ai-tool-access-review.html`
- `/publications/2026-11-24/saas-exit-readiness-checks.html`
- `/resources/ai-automation-vs-msp-vs-in-house/`
- `/resources/ai-tool-pilot-brief/`
- `/resources/ai-workflow-auto-act-or-ask-first/`
- `/resources/brand-trust-monitoring/`
- `/resources/global-whatsapp-lead-follow-up-vs-crm-automation-comparison/`
- `/resources/global-whatsapp-lead-follow-up-vs-crm-automation-comparison/whatsapp-enquiries-not-converting-owner-checklist.html`
- `/resources/manual-data-entry-owner-path/`
- `/resources/manual-work-automation-owner-path/`
- `/resources/saas-exit-readiness-owner-path/`
- `/resources/small-business-ai-automation-owner-path/`
- `/resources/whatsapp-lead-follow-up-owner-path/`

### Superseded / overlapping cost URLs

- `/resources/cloud-cost-owner-path/` — overlaps core ownership/governance guides; retire or 301 → `/resources/what-is-cloud-cost-ownership/` or `/resources/cloud-ai-cost-governance-before-you-cut/`.

### Publications unrelated (or weakly related) to cost governance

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

## RETIRE / redirect-only (legacy agency & keyword aliases)

Keep as **301s only** (already in `_redirects` / middleware `legacyRedirects`). Do not rebuild pages:

- AI automation agency geo pages (`/ai-automation-agency-*`)
- DPDP product pages (`/dpdp-*`)
- Old package lanes (`/industries`, `/growth-control-os`, `/whatsapp-lead-management-india`, `/policykart`, …)
- Keyword FinOps aliases (`/finops`, `/cloud-cost-optimization`, `/aws-cost-optimization`, …) → `/services/`
- Old contact/book/audit aliases → `/request-fit-review/`

## PRIVATE (not in public sitemap)

- `/analytics/` — token-gated / noindex
- `/api/contact/` — API surface
- `/40e44a58612d3ad782ec35d292fa20ce.txt` — verification asset in allowlist

## Recommended next internal steps (no outbound)

1. Confirm 301 targets for every deleted resource/publication path.
2. Sync `llms.txt` to the KEEP core list (add home, resources hub, company, privacy, terms, why/*).
3. Leave production deploy blocked until redirect coverage + QA sign-off.
