# Day 7 URL inventory (INTERNAL)

- **Date:** 2026-11-26
- **Scope:** working tree at inventory time (no outbound / no deploy)
- **Sources:** `index.html` folders + `privacy`/`terms` files; `functions/_middleware.ts` (`indexableExact`, `sitemapEntries`); `sitemap.xml`; `seo/indexable-routes.txt`; `_redirects`; `llms.txt` (cross-check)
- **Note:** Many non-core resource/publication pages are already deleted in the working tree (git `D`) but remain inventory rows for cleanup/redirect decisions.

## Counts

| Metric | Count |
|---|---:|
| Total inventoried URLs (excl. IndexNow token) | 224 |
| On-disk page routes (`index.html` dirs + privacy/terms) | 28 |
| `indexableExact` | 27 |
| `sitemapEntries` | 26 |
| Static `sitemap.xml` locs | 26 |
| `seo/indexable-routes.txt` | 26 |
| Proposed **core** | 26 |
| Proposed **keep** | 1 |
| Proposed **retire** | 185 |
| Proposed **redirect-only** | 10 |
| Proposed **private** | 2 |

## Disposition legend

- **core** — must-keep Cloud/AI cost diagnostic offer surfaces
- **keep** — adjacent useful content (not mandatory core)
- **retire** — clinic/geo/WhatsApp/IVF/DPDP/agency/unrelated pubs/superseded duplicates
- **redirect-only** — no content page; legacy alias via `_redirects` / middleware map
- **private** — noindex / non-marketing (`/analytics/`, API, verification token)

## A. On-disk site pages

| path | on_disk | in_middleware_allowlist | in_sitemapEntries | in_static_sitemap | in_indexable_routes | proposed_disposition |
|---|:---:|:---:|:---:|:---:|:---:|---|
| `/` | Y | Y | Y | Y | Y | core |
| `/about/` | Y | Y | Y | Y | Y | core |
| `/analytics/` | Y | N | N | N | N | private |
| `/api/contact/` | Y | N | N | N | N | private |
| `/company/` | Y | Y | Y | Y | Y | core |
| `/data-handling/` | Y | Y | Y | Y | Y | core |
| `/how-we-work/` | Y | Y | Y | Y | Y | core |
| `/pricing/` | Y | Y | Y | Y | Y | core |
| `/privacy` | Y | Y | Y | Y | Y | core |
| `/request-fit-review/` | Y | Y | Y | Y | Y | core |
| `/resources/` | Y | Y | Y | Y | Y | core |
| `/resources/ai-agent-and-cloud-automation-cost-checklist/` | Y | Y | Y | Y | Y | core |
| `/resources/ai-cost-governance-diagnostic/` | Y | Y | Y | Y | Y | core |
| `/resources/cloud-ai-cost-governance-before-you-cut/` | Y | Y | Y | Y | Y | core |
| `/resources/gpu-and-llm-inference-cost-governance/` | Y | Y | Y | Y | Y | core |
| `/resources/how-to-read-a-cloud-bill/` | Y | Y | Y | Y | Y | core |
| `/resources/sample-diagnostic-deliverable/` | Y | Y | Y | Y | Y | core |
| `/resources/what-is-cloud-cost-ownership/` | Y | Y | Y | Y | Y | core |
| `/resources/why-fixed-fee-diagnostics-beat-savings-share/` | Y | Y | Y | Y | Y | core |
| `/scope-and-limits/` | Y | Y | Y | Y | Y | core |
| `/services/` | Y | Y | Y | Y | Y | core |
| `/terms` | Y | Y | Y | Y | Y | core |
| `/why/` | Y | Y | Y | Y | Y | core |
| `/why/engineering/` | Y | Y | Y | Y | Y | core |
| `/why/finance/` | Y | Y | Y | Y | Y | core |
| `/why/minimize-waste/` | Y | Y | Y | Y | Y | core |
| `/why/operations/` | Y | Y | Y | Y | Y | core |
| `/why/reduce-risk/` | Y | Y | Y | Y | Y | core |

## B. Deleted in working tree (still tracked / recently removed content)

| path | on_disk | git_deleted | in_middleware_allowlist | in_sitemapEntries | in_static_sitemap | in_indexable_routes | proposed_disposition |
|---|:---:|:---:|:---:|:---:|:---:|:---:|---|
| `/publications/2026-07-10/cloud-trust-finops-operating-model.html` | N | Y | N | N | N | N | retire |
| `/publications/2026-07-12/cloud-spend-trust-dashboard.html` | N | Y | N | N | N | N | retire |
| `/publications/2026-07-13/cloud-cost-surprise-radar.html` | N | Y | N | N | N | N | retire |
| `/publications/2026-09-07/cloud-bill-owner-triage.html` | N | Y | N | N | N | N | retire |
| `/publications/2026-09-08/ai-agent-cost-spike-triage.html` | N | Y | N | N | N | N | retire |
| `/publications/2026-09-21/cloud-cost-alert-triage-board.html` | N | Y | N | N | N | N | retire |
| `/publications/2026-11-19/` | N | Y | N | N | N | N | retire |
| `/publications/2026-11-19/aws-bill-owner-action-path.html` | N | Y | N | N | N | N | retire |
| `/publications/2026-11-19/clinic-missed-calls-owner-callback-path.html` | N | Y | N | N | N | N | retire |
| `/publications/2026-11-20/` | N | Y | N | N | N | N | retire |
| `/publications/2026-11-20/ai-automation-small-business-owner-checklist.html` | N | Y | N | N | N | N | retire |
| `/publications/2026-11-20/cloud-cost-out-of-control-owner-path.html` | N | Y | N | N | N | N | retire |
| `/publications/2026-11-20/europe-healthtech-procurement-evidence-map.html` | N | Y | N | N | N | N | retire |
| `/publications/2026-11-20/manual-work-automation-readiness-map-live.html/` | N | Y | N | N | N | N | retire |
| `/publications/2026-11-20/manual-work-automation-readiness-map.html` | N | Y | N | N | N | N | retire |
| `/publications/2026-11-21/` | N | Y | N | N | N | N | retire |
| `/publications/2026-11-21/ai-tool-pilot-brief.html` | N | Y | N | N | N | N | retire |
| `/publications/2026-11-21/ai-workflow-auto-act-or-ask-first.html` | N | Y | N | N | N | N | retire |
| `/publications/2026-11-21/clinic-missed-call-owner-board.html` | N | Y | N | N | N | N | retire |
| `/publications/2026-11-23/` | N | Y | N | N | N | N | retire |
| `/publications/2026-11-23/ai-tool-access-review.html` | N | Y | N | N | N | N | retire |
| `/publications/2026-11-24/` | N | Y | N | N | N | N | retire |
| `/publications/2026-11-24/ai-output-verification-loop.html` | N | Y | N | N | N | N | retire |
| `/publications/2026-11-24/saas-exit-readiness-checks.html` | N | Y | N | N | N | N | retire |
| `/publications/2026-11-25/` | N | Y | N | N | N | N | retire |
| `/publications/2026-11-25/recurring-report-automation-handoff.html` | N | Y | N | N | N | N | retire |
| `/publications/2026-11-25/recurring-report-automation-handoff/` | N | Y | N | N | N | N | retire |
| `/resources/ai-automation-vs-msp-vs-in-house/` | N | Y | N | N | N | N | retire |
| `/resources/ai-tool-pilot-brief/` | N | Y | N | N | N | N | retire |
| `/resources/ai-workflow-auto-act-or-ask-first/` | N | Y | N | N | N | N | retire |
| `/resources/australia-nz-clinic-patient-growthos-readiness-checklist/` | N | Y | N | N | N | N | retire |
| `/resources/brand-trust-monitoring/` | N | Y | N | N | N | N | retire |
| `/resources/cloud-cost-owner-path/` | N | Y | N | N | N | N | retire |
| `/resources/customer-problem-search/aws-cloud-bill-too-high/` | N | Y | N | N | N | N | keep |
| `/resources/europe-healthtech-ai-trust-finops-readiness-map/` | N | Y | N | N | N | N | retire |
| `/resources/europe-healthtech-procurement-response-readiness-checklist/` | N | Y | N | N | N | N | retire |
| `/resources/global-whatsapp-lead-follow-up-vs-crm-automation-comparison/` | N | Y | N | N | N | N | retire |
| `/resources/global-whatsapp-lead-follow-up-vs-crm-automation-comparison/whatsapp-enquiries-not-converting-owner-checklist.html` | N | Y | N | N | N | N | retire |
| `/resources/india-healthcare-dpdp-patient-growthos-owner-path/` | N | Y | N | N | N | N | retire |
| `/resources/ivf-clinic-lead-leakage-owner-map/` | N | Y | N | N | N | N | retire |
| `/resources/manual-data-entry-owner-path/` | N | Y | N | N | N | N | retire |
| `/resources/manual-work-automation-owner-path/` | N | Y | N | N | N | N | retire |
| `/resources/middle-east-healthcare-growthos-cloud-trust-readiness-map/` | N | Y | N | N | N | N | retire |
| `/resources/middle-east-healthcare-vendor-evidence-checklist/` | N | Y | N | N | N | N | retire |
| `/resources/missed-patient-calls-owner-path/` | N | Y | N | N | N | N | retire |
| `/resources/north-america-healthtech-ai-trust-finops-submission-gate/` | N | Y | N | N | N | N | retire |
| `/resources/saas-exit-readiness-owner-path/` | N | Y | N | N | N | N | retire |
| `/resources/singapore-clinic-pdpa-cloud-trust-finops-intake/` | N | Y | N | N | N | N | retire |
| `/resources/small-business-ai-automation-owner-path/` | N | Y | N | N | N | N | retire |
| `/resources/uae-healthcare-ai-pilot-readiness-owner-path/` | N | Y | N | N | N | N | retire |
| `/resources/whatsapp-lead-follow-up-owner-path/` | N | Y | N | N | N | N | retire |

## C. Redirect-only / legacy aliases (from `_redirects`, not on disk)

Unique sources classified `redirect-only` or `retire` that are not on disk and not git-deleted content pages:

| path | proposed_disposition |
|---|---|
| `/about.html` | redirect-only |
| `/advisory.html` | retire |
| `/advisory/` | retire |
| `/ai-automation-agency-australia/` | retire |
| `/ai-automation-agency-benelux/` | retire |
| `/ai-automation-agency-brazil/` | retire |
| `/ai-automation-agency-colombia/` | retire |
| `/ai-automation-agency-europe/` | retire |
| `/ai-automation-agency-germany/` | retire |
| `/ai-automation-agency-india/` | retire |
| `/ai-automation-agency-italy/` | retire |
| `/ai-automation-agency-mexico/` | retire |
| `/ai-automation-agency-nordics/` | retire |
| `/ai-automation-agency-singapore/` | retire |
| `/ai-automation-agency-south-africa/` | retire |
| `/ai-automation-agency-spain/` | retire |
| `/ai-automation-agency-uk/` | retire |
| `/ai-automation-agency/` | retire |
| `/ai-cloud-cost-efficiency/` | retire |
| `/ai-cloud-cost-review/` | retire |
| `/ai-creative-studio/` | retire |
| `/ai-infrastructure-cost/` | redirect-only |
| `/audit.html` | retire |
| `/audit/` | retire |
| `/aws-cost-optimization/` | retire |
| `/azure-cost-optimization/` | retire |
| `/book.html` | retire |
| `/book/` | retire |
| `/case-studies/` | retire |
| `/client-desk.html` | retire |
| `/client-desk/` | retire |
| `/cloud-ai-cost-governance-diagnostic/` | retire |
| `/cloud-anomaly-detection/` | retire |
| `/cloud-bill-shock/` | retire |
| `/cloud-chargeback/` | retire |
| `/cloud-cost-allocation/` | retire |
| `/cloud-cost-audit/` | retire |
| `/cloud-cost-governance/` | retire |
| `/cloud-cost-monitoring/` | retire |
| `/cloud-cost-optimization/` | retire |
| `/cloud-cost/` | retire |
| `/cloud-financial-management/` | retire |
| `/cloud-overspending/` | retire |
| `/cloud-rightsizing/` | retire |
| `/cloud-showback/` | retire |
| `/cloud-spend-analysis/` | retire |
| `/cloud-tagging-strategy/` | retire |
| `/cloud-tco/` | retire |
| `/cloud-trust-finops/` | retire |
| `/cloud-waste-reduction/` | retire |
| `/company-details/` | retire |
| `/contact-old.html` | retire |
| `/contact.html` | retire |
| `/contact/` | retire |
| `/container-cost-optimization/` | retire |
| `/cut-azure-spend/` | retire |
| `/demos/clinic-growthos-dashboard/` | retire |
| `/dpdp-breach-readiness-checklist.html` | retire |
| `/dpdp-breach-readiness-checklist/` | retire |
| `/dpdp-compliance-checklist-india.html` | retire |
| `/dpdp-compliance-checklist-india/` | retire |
| `/dpdp-compliance-consultant-india.html` | retire |
| `/dpdp-compliance-consultant-india/` | retire |
| `/dpdp-compliance-for-d2c-brands.html` | retire |
| `/dpdp-compliance-for-d2c-brands/` | retire |
| `/dpdp-compliance-for-saas-india.html` | retire |
| `/dpdp-compliance-for-saas-india/` | retire |
| `/dpdp-consent-flow-checklist.html` | retire |
| `/dpdp-consent-flow-checklist/` | retire |
| `/dpdp-readiness-assessment.html` | retire |
| `/dpdp-readiness-assessment/` | retire |
| `/dpdp-vendor-register-template.html` | retire |
| `/dpdp-vendor-register-template/` | retire |
| `/dpdp-website-compliance-sprint.html` | retire |
| `/dpdp-website-compliance-sprint/` | retire |
| `/factory-website-development-india.html` | retire |
| `/factory-website-development-india/` | retire |
| `/finops-consulting/` | retire |
| `/finops/` | retire |
| `/free-business-review.html` | retire |
| `/free-business-review/` | retire |
| `/gcp-cost-optimization/` | retire |
| `/gcp-cost-savings/` | retire |
| `/gpu-ai-cost-optimization/` | retire |
| `/growth-control-os/` | retire |
| `/guarantee.html` | retire |
| `/guarantee/` | retire |
| `/healthcare-enquiry-leakage-scorecard/` | retire |
| `/index.html` | redirect-only |
| `/industries.html` | retire |
| `/industries/` | retire |
| `/kubernetes-cost-optimization/` | retire |
| `/lead-follow-up-checklist-india.html` | retire |
| `/lead-follow-up-checklist-india/` | retire |
| `/lead-leakage-calculator.html` | retire |
| `/lead-leakage-calculator/` | retire |
| `/llm-cost-optimization/` | retire |
| `/local-business-website-india.html` | retire |
| `/local-business-website-india/` | retire |
| `/local.html` | redirect-only |
| `/local/` | retire |
| `/multi-cloud-cost-management/` | retire |
| `/operations-automation-sprint.html` | retire |
| `/operations-automation-sprint/` | retire |
| `/payments.html` | retire |
| `/payments/` | retire |
| `/policykart.html` | retire |
| `/policykart/` | retire |
| `/portfolio/cloud-ai-economics-sample/` | retire |
| `/pricing.html` | redirect-only |
| `/privacy.html` | redirect-only |
| `/products.html` | retire |
| `/products/` | retire |
| `/publications/` | retire |
| `/reduce-aws-bill/` | retire |
| `/reduce-cloud-spend/` | retire |
| `/resources.html` | redirect-only |
| `/resources/ai-cost-savings-claim-boundary-worksheet/` | retire |
| `/resources/cloud-ai-economics-decision-pack/` | retire |
| `/resources/customer-problem-search/` | redirect-only |
| `/resources/dpdp-compliance-checklist-dental-clinics-india/` | retire |
| `/resources/europe-saas-ai-finops-vs-cloud-cost-tools-comparison/` | retire |
| `/resources/global-ai-agent-cost-overrun-owner-evidence-checklist/` | retire |
| `/resources/global-b2b-saas-trial-to-paid-conversion-follow-up-evidence-checklist/` | retire |
| `/resources/global-enterprise-ai-cost-anomaly-approval-runbook/` | retire |
| `/resources/india-coaching-centre-admission-follow-up-checklist/` | retire |
| `/resources/italy-whatsapp-crm-ai-automation-diagnostic-package/` | retire |
| `/resources/kubernetes-namespace-cost-owner-dashboard-demo/` | retire |
| `/serverless-cost-optimization/` | retire |
| `/services/cloud-ai-economics/` | retire |
| `/services/cloud-finops/` | retire |
| `/services/production-ai-readiness/` | redirect-only |
| `/small-business-automation-india.html` | retire |
| `/small-business-automation-india/` | retire |
| `/smb-website-checklist-india.html` | retire |
| `/smb-website-checklist-india/` | retire |
| `/terms.html` | redirect-only |
| `/trust-data-handling/` | retire |
| `/webinars/dpdp-for-clinics-2026/` | retire |
| `/website-lead-capture-sprint.html` | retire |
| `/website-lead-capture-sprint/` | retire |
| `/whatsapp-lead-management-india.html` | retire |
| `/whatsapp-lead-management-india/` | retire |
| `/whatsapp-link-generator.html` | retire |
| `/whatsapp-link-generator/` | retire |

## D. Full union matrix (on-disk + deleted + SEO config)

| path | on_disk | in_middleware_allowlist | in_sitemapEntries | in_static_sitemap | in_indexable_routes | proposed_disposition |
|---|:---:|:---:|:---:|:---:|:---:|---|
| `/` | Y | Y | Y | Y | Y | core |
| `/about/` | Y | Y | Y | Y | Y | core |
| `/analytics/` | Y | N | N | N | N | private |
| `/api/contact/` | Y | N | N | N | N | private |
| `/company/` | Y | Y | Y | Y | Y | core |
| `/data-handling/` | Y | Y | Y | Y | Y | core |
| `/how-we-work/` | Y | Y | Y | Y | Y | core |
| `/pricing/` | Y | Y | Y | Y | Y | core |
| `/privacy` | Y | Y | Y | Y | Y | core |
| `/publications/2026-07-10/cloud-trust-finops-operating-model.html` | N | N | N | N | N | retire |
| `/publications/2026-07-12/cloud-spend-trust-dashboard.html` | N | N | N | N | N | retire |
| `/publications/2026-07-13/cloud-cost-surprise-radar.html` | N | N | N | N | N | retire |
| `/publications/2026-09-07/cloud-bill-owner-triage.html` | N | N | N | N | N | retire |
| `/publications/2026-09-08/ai-agent-cost-spike-triage.html` | N | N | N | N | N | retire |
| `/publications/2026-09-21/cloud-cost-alert-triage-board.html` | N | N | N | N | N | retire |
| `/publications/2026-11-19/` | N | N | N | N | N | retire |
| `/publications/2026-11-19/aws-bill-owner-action-path.html` | N | N | N | N | N | retire |
| `/publications/2026-11-19/clinic-missed-calls-owner-callback-path.html` | N | N | N | N | N | retire |
| `/publications/2026-11-20/` | N | N | N | N | N | retire |
| `/publications/2026-11-20/ai-automation-small-business-owner-checklist.html` | N | N | N | N | N | retire |
| `/publications/2026-11-20/cloud-cost-out-of-control-owner-path.html` | N | N | N | N | N | retire |
| `/publications/2026-11-20/europe-healthtech-procurement-evidence-map.html` | N | N | N | N | N | retire |
| `/publications/2026-11-20/manual-work-automation-readiness-map-live.html/` | N | N | N | N | N | retire |
| `/publications/2026-11-20/manual-work-automation-readiness-map.html` | N | N | N | N | N | retire |
| `/publications/2026-11-21/` | N | N | N | N | N | retire |
| `/publications/2026-11-21/ai-tool-pilot-brief.html` | N | N | N | N | N | retire |
| `/publications/2026-11-21/ai-workflow-auto-act-or-ask-first.html` | N | N | N | N | N | retire |
| `/publications/2026-11-21/clinic-missed-call-owner-board.html` | N | N | N | N | N | retire |
| `/publications/2026-11-23/` | N | N | N | N | N | retire |
| `/publications/2026-11-23/ai-tool-access-review.html` | N | N | N | N | N | retire |
| `/publications/2026-11-24/` | N | N | N | N | N | retire |
| `/publications/2026-11-24/ai-output-verification-loop.html` | N | N | N | N | N | retire |
| `/publications/2026-11-24/saas-exit-readiness-checks.html` | N | N | N | N | N | retire |
| `/publications/2026-11-25/` | N | N | N | N | N | retire |
| `/publications/2026-11-25/recurring-report-automation-handoff.html` | N | N | N | N | N | retire |
| `/publications/2026-11-25/recurring-report-automation-handoff/` | N | N | N | N | N | retire |
| `/request-fit-review/` | Y | Y | Y | Y | Y | core |
| `/resources/` | Y | Y | Y | Y | Y | core |
| `/resources/ai-agent-and-cloud-automation-cost-checklist/` | Y | Y | Y | Y | Y | core |
| `/resources/ai-automation-vs-msp-vs-in-house/` | N | N | N | N | N | retire |
| `/resources/ai-cost-governance-diagnostic/` | Y | Y | Y | Y | Y | core |
| `/resources/ai-tool-pilot-brief/` | N | N | N | N | N | retire |
| `/resources/ai-workflow-auto-act-or-ask-first/` | N | N | N | N | N | retire |
| `/resources/australia-nz-clinic-patient-growthos-readiness-checklist/` | N | N | N | N | N | retire |
| `/resources/brand-trust-monitoring/` | N | N | N | N | N | retire |
| `/resources/cloud-ai-cost-governance-before-you-cut/` | Y | Y | Y | Y | Y | core |
| `/resources/cloud-cost-owner-path/` | N | N | N | N | N | retire |
| `/resources/customer-problem-search/aws-cloud-bill-too-high/` | N | N | N | N | N | keep |
| `/resources/europe-healthtech-ai-trust-finops-readiness-map/` | N | N | N | N | N | retire |
| `/resources/europe-healthtech-procurement-response-readiness-checklist/` | N | N | N | N | N | retire |
| `/resources/global-whatsapp-lead-follow-up-vs-crm-automation-comparison/` | N | N | N | N | N | retire |
| `/resources/global-whatsapp-lead-follow-up-vs-crm-automation-comparison/whatsapp-enquiries-not-converting-owner-checklist.html` | N | N | N | N | N | retire |
| `/resources/gpu-and-llm-inference-cost-governance/` | Y | Y | Y | Y | Y | core |
| `/resources/how-to-read-a-cloud-bill/` | Y | Y | Y | Y | Y | core |
| `/resources/india-healthcare-dpdp-patient-growthos-owner-path/` | N | N | N | N | N | retire |
| `/resources/ivf-clinic-lead-leakage-owner-map/` | N | N | N | N | N | retire |
| `/resources/manual-data-entry-owner-path/` | N | N | N | N | N | retire |
| `/resources/manual-work-automation-owner-path/` | N | N | N | N | N | retire |
| `/resources/middle-east-healthcare-growthos-cloud-trust-readiness-map/` | N | N | N | N | N | retire |
| `/resources/middle-east-healthcare-vendor-evidence-checklist/` | N | N | N | N | N | retire |
| `/resources/missed-patient-calls-owner-path/` | N | N | N | N | N | retire |
| `/resources/north-america-healthtech-ai-trust-finops-submission-gate/` | N | N | N | N | N | retire |
| `/resources/saas-exit-readiness-owner-path/` | N | N | N | N | N | retire |
| `/resources/sample-diagnostic-deliverable/` | Y | Y | Y | Y | Y | core |
| `/resources/singapore-clinic-pdpa-cloud-trust-finops-intake/` | N | N | N | N | N | retire |
| `/resources/small-business-ai-automation-owner-path/` | N | N | N | N | N | retire |
| `/resources/uae-healthcare-ai-pilot-readiness-owner-path/` | N | N | N | N | N | retire |
| `/resources/what-is-cloud-cost-ownership/` | Y | Y | Y | Y | Y | core |
| `/resources/whatsapp-lead-follow-up-owner-path/` | N | N | N | N | N | retire |
| `/resources/why-fixed-fee-diagnostics-beat-savings-share/` | Y | Y | Y | Y | Y | core |
| `/scope-and-limits/` | Y | Y | Y | Y | Y | core |
| `/services/` | Y | Y | Y | Y | Y | core |
| `/terms` | Y | Y | Y | Y | Y | core |
| `/why/` | Y | Y | Y | Y | Y | core |
| `/why/engineering/` | Y | Y | Y | Y | Y | core |
| `/why/finance/` | Y | Y | Y | Y | Y | core |
| `/why/minimize-waste/` | Y | Y | Y | Y | Y | core |
| `/why/operations/` | Y | Y | Y | Y | Y | core |
| `/why/reduce-risk/` | Y | Y | Y | Y | Y | core |

## E. `llms.txt` cross-check

Unique `llms.txt` URL paths: **15**

- `/about/`
- `/data-handling/`
- `/how-we-work/`
- `/pricing/`
- `/request-fit-review/`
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

Core paths missing from `llms.txt`:

- `/`
- `/why/`
- `/why/finance/`
- `/why/engineering/`
- `/why/operations/`
- `/why/minimize-waste/`
- `/why/reduce-risk/`
- `/company/`
- `/privacy`
- `/terms`
- `/resources/`
