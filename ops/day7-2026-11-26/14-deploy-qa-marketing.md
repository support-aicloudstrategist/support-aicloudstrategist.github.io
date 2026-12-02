# Deploy + QA + marketing setup (draft only) — 2026-12-02

## Fixed (SEO)
- `sitemap.xml` + middleware `sitemapEntries` lean **26** core locs (was ~75–100 on live/HEAD)
- `seo/indexable-routes.txt` matches the 26 (diagnostic + before-you-cut included)
- Retired clinic/WhatsApp/publications removed from indexable allowlist; 301s retained
- Day 2 pages on-page/schema refresh shipped with deploy

## Deploy
| Item | Value |
|------|--------|
| Cleanup commit | `18b99e24a556e0b3439072aa332212e9adeda6bc` |
| Follow-up (list script) | `07ac492` |
| Push | `main` → origin (`92a38cd` → `18b99e2` → `07ac492`) |
| Wrangler list | Production rows present; **top Production = `07ac492`**; `18b99e2` also Production (~1 min) |
| Live sitemap | **26** locs; `X-AICS-Sitemap: middleware-21`; retired pattern hits **0** |

`09-wrangler-deploy-list.ps1` lists only (does not deploy). Deploy happened via **git push** to the Cloudflare Pages–connected repo.

## Live QA

| Check | Result |
|-------|--------|
| `/` | 200 |
| `/services/` | 200 |
| `/pricing/` | 200 |
| `/request-fit-review/` | 200 |
| `/resources/what-is-cloud-cost-ownership/` | 200; index,follow; FAQPage present |
| `/resources/ai-cost-governance-diagnostic/` | 200; index,follow; FAQPage present |
| `/analytics/` | 200; `X-Robots-Tag: noindex,nofollow,noarchive`; no retired pack leak in HTML |
| `/sitemap.xml` | 200; 26 locs |
| OG image | 200 |
| Retired `/resources/whatsapp-lead-follow-up-owner-path/` | 200 → redirects to `/` |
| All 26 `indexable-routes` | **0 failures** |
| `/api/metrics` | **401** (expected without auth token — not a public content leak) |

## Marketing setup — DRAFT ONLY (no sends)

### Offer (copywriting)
- **Product:** Cloud & AI Cost Governance Diagnostic (fixed fee)
- **Promise:** Name who owns material cloud/AI spend and the next safe act/investigate/hold moves — before cuts or commits
- **Not claimed:** % savings, ROI, logos, completed client results
- **Primary CTA:** `/request-fit-review/` (free ~30-min fit check)
- **Proof asset:** `/resources/sample-diagnostic-deliverable/` (synthetic)

### Acquisition plan (project-management) — first paying customer

| Phase | When | Work | Status |
|-------|------|------|--------|
| P0 Internal gate | Done on deploy | Lean SEO live; core buyer path indexable | Done |
| P1 ICP list | Day 0–2 | Use Day 6 CRM (Swiggy→Acko + prior queues); resolve **named** buyers + work emails offline | Queued |
| P2 Message kit | Day 0 | Fit-review CTA + sample link; claim-safe openers (below) | Drafted |
| P3 Outbound | Only after Rajiv unlock | Send 5 first touches / day from queue; stop channel on reply | **Blocked — no send** |
| P4 Follow-up | Day+3 / +7 | Ownership angle → sample PDF → fit check | Draft only |
| P5 Close | Ongoing | Fit call → written fixed fee → NDA → evidence | — |

**Success metric:** 1 paid diagnostic scoped and fee accepted.

### Cold-email drafts (NOT SENT)

**Opener A — Platform / VP Eng**  
Subject: ownership before the next cut  

Hi {{FirstName}} — when shared platform or K8s spend grows faster than named owners, cut programs get political fast. We run a fixed-fee Cloud & AI Cost Diagnostic: owners + act/investigate/hold, no % savings promise. Fit check (no credentials): https://aicloudstrategist.com/request-fit-review/ — Rajiv

**Opener B — Finance / FinOps**  
Subject: bill clear, owners unclear?  

Hi {{FirstName}} — if the invoice is clear but product owners are not, cuts and commits both get risky. Fixed-fee diagnostic maps assigned / shared / unallocated before action. Sample (synthetic): https://aicloudstrategist.com/resources/sample-diagnostic-deliverable/ · Fit check: https://aicloudstrategist.com/request-fit-review/ — Rajiv, AICloudStrategist

**Follow-up (+3)**  
Short nudge: still unclear who owns shared/GPU lines? Offer sample pack + fit check only. No new claims.

### Rules
- No outbound until Rajiv unlocks (workspace rule)
- Verify emails before any send; secondary domain; no open tracking (cold-email skill)
- Do not invent first names or personal emails
