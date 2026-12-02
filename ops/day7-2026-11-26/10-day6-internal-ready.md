# Day 6/7 internal readiness (no deploy)

## Scripts ready
- `ops/day6-2026-11-25/08-verify-diagnostic-live.ps1` — live robots/indexable check
- `ops/day6-2026-11-25/09-wrangler-deploy-list.ps1` — updated to accept `92a38cd` or `5c55ee1`
- Day 7 copies: `08-verify-diagnostic-live.ps1`, `09-wrangler-deploy-list.ps1` in this folder

## Routes file
- `seo/indexable-routes.txt` rewritten to **core keep** set (diagnostic + before-you-cut included; off-offer packs removed from this inventory file)

## Not done here (await workers / Rajiv)
- Production deploy of any new cleanup commit — **ask first**
- Middleware `indexableExact` / `sitemapEntries` mass prune — legacy-retire worker
- Static `sitemap.xml` prune of legacy locs — legacy-retire worker
- Buyer cleanup + PDF/sample HTML — parallel workers

## Live snapshot (pre-cleanup, 2026-11-25 evening)
- Diagnostic robots: `index,follow` (observed)
- Sitemap includes diagnostic URL (observed)
