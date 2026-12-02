# SEO restart — seo-audit skill + Day 2 cluster (2026-12-02)

## Skill prescribed (seo-audit priority order)
1. **Crawlability & indexation** — sitemap only canonical indexable URLs; no noindex on money pages; robots allow  
2. **Technical foundations** — middleware allowlist, redirects for retired URLs  
3. **On-page** — title/H1/keyword in first sentences, FAQ schema, internal links  
4. **Content quality** — claim-safe, one job per page  
5. **Authority** — later (not this pass)

From `references/rankings-push.md` shipping checklist: schema, sitemap, canonical, indexable, ≥3 internal links, CTA path.

## Live findings (pre-deploy)
| Issue | Detail |
|-------|--------|
| Bloated live sitemap | ~**75** locs; **~34** retired clinic/WhatsApp/publications still listed |
| Retired still 200 + indexable | e.g. WhatsApp owner-path, UAE healthcare still `index,follow` on live |
| Core Day 2 pages OK on live | diagnostic + ownership + before-you-cut + sample: 200, `index,follow` |
| Local already lean | static sitemap **26** core locs; cleanup not deployed |
| `seo/indexable-routes.txt` | local +diagnostic +before-you-cut (small uncommitted delta vs older HEAD) |

## Done this pass (workspace only — **no deploy**)
| Item | Where |
|------|--------|
| FAQPage + BreadcrumbList + keywords + dateModified | `resources/ai-cost-governance-diagnostic/index.html` |
| Lead + FAQ fee/time copy (Day 2 outline) | same |
| Hero keyword lead + dateModified + Breadcrumb + early diagnostic link | `resources/what-is-cloud-cost-ownership/index.html` |
| lastmod 2026-12-02 | `sitemap.xml`, `functions/_middleware.ts` sitemapEntries |
| Keyword cluster map | `seo/day2-keyword-cluster.md` |
| Outline still canonical | `ops/day2-2026-11-23/05-seo-keyword-page-outline.md` |

## Still open
1. **Commit + production deploy** so live sitemap drops retired URLs and HTML schema updates ship  
2. After deploy: run `08-verify-diagnostic-live.ps1` + spot-check retired → 301  
3. GSC request indexing for the two Day 2 URLs  
4. Optional: `seo-audit` full technical pass + CWV (not blocking Day 2 cluster)
