# Day 2 keyword cluster (ownership + diagnostic)
Updated: 2026-12-02  
Source outline: `ops/day2-2026-11-23/05-seo-keyword-page-outline.md`  
Skill guide: `.agents/skills/seo-audit` (crawl/index first, then on-page + shipping checklist)

## Target keywords → canonical pages

| Priority | Keyword | Canonical URL | Status |
|----------|---------|---------------|--------|
| 1 | cloud cost ownership | `/resources/what-is-cloud-cost-ownership/` | Live indexable; on-page refreshed 2026-12-02 |
| 2 | AI cost governance diagnostic | `/resources/ai-cost-governance-diagnostic/` | Live indexable; FAQ/Breadcrumb schema + lead refresh 2026-12-02 |
| 3 | cloud cost governance before cuts | `/resources/cloud-ai-cost-governance-before-you-cut/` | Live; supporting |
| 4 | Kubernetes cost ownership | ownership page + diagnostic H2s | Supporting (no thin new URL) |
| 5 | GPU / LLM spend ownership | ownership FAQ + `/resources/gpu-and-llm-inference-cost-governance/` | Supporting |

## Shipping checklist (seo-audit rankings-push)

- [x] Unique title + meta + one H1 aligned to query  
- [x] Self-referencing canonical  
- [x] In XML sitemap + middleware `sitemapEntries` (local)  
- [x] In `seo/indexable-routes.txt` + `indexableExact`  
- [x] Structured data (TechArticle + FAQPage + BreadcrumbList)  
- [x] Server-rendered main content  
- [x] Indexable robots (no noindex)  
- [x] Conversion path → `/request-fit-review/`  
- [ ] **Production deploy** of local cleanup (live sitemap still ~75 locs with retired packs)  
- [ ] GSC “Request indexing” after deploy  

## Claim boundary
No % savings, ROI, or invented customer results. Synthetic sample labelled.
