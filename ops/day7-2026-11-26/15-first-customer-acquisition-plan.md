# First paying customer — expanded acquisition plan
**Offer:** Cloud & AI Cost Governance Diagnostic (fixed fee)  
**Date:** 2026-12-02 · **Status refresh:** 2026-12-02 (multi-skill pass)  
**Mode:** DRAFT ONLY — no emails sent, no outbound, no LinkedIn posts  
**Skills used:** `copywriting`, `cold-email`, `seo-audit`, `project-management`, `cro` (audit `12-cro-audit.md`)  
**Parent note:** `14-deploy-qa-marketing.md`

---

## 0. Completion status (site → first fee)

| Area | Status | Notes |
|------|--------|-------|
| Lean sitemap / indexation (26 URLs) | **Done (live)** | robots allow; sitemap = lean set |
| Day 2 SEO on-page (ownership + diagnostic) | **Done (live)** | Prior deploy |
| CRO / CTA hierarchy on home, services, pricing, fit-review | **Done locally · not live** | Needs commit + push to production |
| Sample page CTA declutter (§4.4) | **Done locally · not live** | Sticky scroll CTA still open |
| CTA string consistency across lean core | **Done locally · not live** | “Book a free fit check” |
| `.agents/product-marketing.md` | **Done** | CTA language synced |
| Cold-email sequences | **Draft polished · not sent** | §3 below |
| Named buyers + verified emails | **Blocked on Rajiv** | |
| Outbound send | **Blocked** | Internal unlock required |
| **Site ~100% complete?** | **~90% local / ~75% live** | Live missing CRO copy pass; sticky CTA + Rajiv unlock remain |

**Before site is 100% complete:** (1) deploy CRO/copy local changes, (2) re-verify live titles/H1/CTA after deploy, (3) optional sticky fit-check on long sample page, (4) Rajiv sign-off that no further page edits are required.

---

## 1. Goal & success metric

| Item | Definition |
|------|------------|
| Goal | First **paying** diagnostic (written fee accepted + kickoff) |
| Leading indicators | Fit-review form submits → booked calls → scoped proposals |
| Lagging | Invoice / payment for single-estate (or complex) band |
| Non-goals | Fake logos, % savings claims, inventing buyer emails, workspace sends |

---

## 2. Offer positioning (copywriting)

**Diagnosis:** Situation B — site already has a clear ownership-before-cuts angle; deepen it, don’t replace it.

| Element | Locked line |
|---------|-------------|
| Who | CTOs, VP Eng / Platform, FinOps, finance partners at Series A–C SaaS & AI-forward product companies (India-first, intl OK) |
| Problem | Bill is clear; **owners** of shared / K8s / GPU spend are not — so cuts and commits get risky |
| Offer | Fixed-fee diagnostic → ownership map + act / investigate / hold + 30-day plan |
| Differentiator | Fixed fee after scope; **no savings-share**; no production credentials on the public form |
| Proof (claim-safe) | Synthetic sample pack + published fee bands + process transparency |
| Primary CTA | Book a free 30-min fit check → `/request-fit-review/` |
| Secondary | Sample diagnostic deliverable / PDF |

Declined without evidence: customer logos, “X% saved”, “trusted by N teams”.

**Copywriting pass applied (2026-12-02):** CTA consistency; trust line “no savings-percent claims”; fit-review title/H1/OG/schema aligned to “Book a free 30-min fit check”; NDA/pilot moved into FAQ; form submit “Send my fit-check request”; Cal demoted under submit.

---

## 3. Outreach sequence drafts (cold-email — NOT SENT)

Cadence (skill): Day 0 → +3 → +7 → +14 → +21 breakup. Tue–Thu, prospect local morning. Cap 5 emails. Stop all channels on any reply.

Placeholders only: `{{FirstName}}`, `{{Company}}`, `{{Signal}}` (must be researched offline by Rajiv before send).

### 3.1 Sequence — VP Eng / Head of Platform

**E0 — Day 0**  
Subject: ownership before the next cut  

{{FirstName}} — at {{Company}}, {{Signal}}. When shared platform or Kubernetes lines grow faster than named owners, the next cut program usually stalls in politics.  

A fixed-fee diagnostic maps assigned / shared / unallocated, then act / investigate / hold—before anyone starts cutting.  

Worth a 30-min fit check (no credentials)? https://aicloudstrategist.com/request-fit-review/  
— Rajiv

**E1 — Day +3**  
Subject: re: ownership before the next cut  

{{FirstName}} — one concrete artifact if useful: a synthetic sample of the ownership → decisions → 30-day pack  
https://aicloudstrategist.com/resources/sample-diagnostic-deliverable/  

Same fit-check link if the timing’s better. — Rajiv

**E2 — Day +7**  
Subject: GPU / shared lines  

If GPU or shared-platform lines are the fuzzy part of {{Company}}’s bill, that’s usually where ownership breaks first. Short scope note:  
https://aicloudstrategist.com/resources/ai-cost-governance-diagnostic/  

Worth exploring on a fit check? — Rajiv

**E3 — Day +14**  
Subject: written fee, not a %  

Single-estate work is a written fixed fee after scope (bands on https://aicloudstrategist.com/pricing/). Still not savings-share.  

Honest fit / no-fit call if useful: https://aicloudstrategist.com/request-fit-review/ — Rajiv

**E4 — Day +21 breakup**  
Subject: closing the loop  

{{FirstName}} — I’ll assume now isn’t right. If ownership before cuts becomes urgent later, the sample pack is here:  
https://aicloudstrategist.com/resources/sample-diagnostic-deliverable/  

No need to reply. Good luck with the next cost cycle. — Rajiv

### 3.2 Sequence — FinOps / Finance partner

**E0**  
Subject: bill clear, owners unclear?  

{{FirstName}} — {{Signal}}. If finance sees a clean total but product owners are fuzzy on shared / AI spend, both cuts and commits get risky.  

Fixed-fee diagnostic → ownership map + act / investigate / hold. Synthetic sample: https://aicloudstrategist.com/resources/sample-diagnostic-deliverable/  

Worth a fit check? https://aicloudstrategist.com/request-fit-review/  
— Rajiv

**E1 (+3)**  
Subject: re: bill clear, owners unclear?  

One shared artifact eng and finance can both use: the ownership map before the next commit or cut. Same fit-check link if useful. — Rajiv

**E2 (+7)**  
Subject: before you lock a commitment  

Commitment discounts without owners lock in rate savings on spend nobody governs. Short note:  
https://aicloudstrategist.com/resources/cloud-ai-cost-governance-before-you-cut/  

Happy to do a fit check if that timing is live. — Rajiv

**E3 (+14)** / **E4 (+21)** — mirror Platform sequence (pricing honesty → breakup), swap sample/diagnostic links as needed.

### 3.3 Send rules (when Rajiv unlocks)
- Secondary sending domain; verify addresses first; turn **off** open tracking  
- 5 first touches / day max from CRM queue (Day 6: Swiggy, Zepto, Nykaa, Groww, Acko + prior)  
- Never invent `{{FirstName}}` or personal email  
- Workspace does **not** send

**Cold-email polish applied:** peer voice, interest CTAs (“Worth…?”), shorter bodies, cut “We run a…” vendor openers, kept claim-safe fee language.

---

## 4. Landing-page copy improvements (from CRO audit)

**Status:** §4.1–4.3 + most of §4.4 **implemented in workspace** (2026-12-02). Not yet on production until deploy. Spec retained for audit trail.

### 4.1 Homepage `/` — **local done**
| Change | Recommended copy / behavior | Status |
|--------|-----------------------------|--------|
| Hero lead (short) | “Fixed-fee ownership map and 30-day plan—no production access required.” | Done |
| Primary CTA | **Book a free 30-min fit check** | Done |
| Secondary CTA | Sample diagnostic deliverable | Done |
| Mid-page | Fit-check primary over Sample | Done |
| Trust near CTA | “Synthetic sample · fixed fee after scope · no savings-percent claims” | Done |
| Mobile | Push cost-filter viz below first CTA fold | Open (CSS/layout) |

### 4.2 Pricing `/pricing/` — **local done**
| Change | Status |
|--------|--------|
| Currency toggle above grid | Done |
| Fit-review card “Start here” | Done |
| Paid CTAs “Discuss this band in a fit check” | Done |
| Hero CTA aligned | Done |

### 4.3 Fit-review form `/request-fit-review/` — **local done**
| Change | Status |
|--------|--------|
| Eyebrow “Three required fields”; need optional | Done |
| Submit “Send my fit-check request” | Done |
| Cal.com under submit | Done |
| NDA/pilot → FAQ below | Done |
| Title/H1/OG/schema match CTA | Done |

### 4.4 Sample page — **local mostly done**
| Change | Status |
|--------|--------|
| Hero: Fit check primary + PDF secondary; scope = text link | Done |
| Conversion box: drop competing Cal button | Done |
| Sticky fit-check while scrolling | **Still open** |

### 4.5 Product marketing context — **done**
`.agents/product-marketing.md` exists; CTA language updated.

---

## 5. Week-by-week project plan (owners) · STATUS

**Owners**
- **Rajiv** — unlocks outbound, resolves buyer names/emails, sends, fit calls, fee acceptance  
- **Agent (workspace)** — drafts, site edits when asked, CRM/ops files, no customer sends  
- **Both** — weekly 15-min review of replies / fit pipeline  

### Week 1 — Foundation (site + list) · starting 2026-12-02
| # | Task | Owner | Status | Done when / remaining |
|---|------|-------|--------|------------------------|
| 1.1 | Approve plan + unlock rules for outbound (or keep blocked) | Rajiv | **Open** | Written yes/no |
| 1.2 | Implement CRO quick wins §4.1–4.4 | Agent | **Local done · deploy open** | Live after push |
| 1.3 | Draft `.agents/product-marketing.md` | Agent | **Done** | File exists |
| 1.4 | Resolve 10 named buyers (name + work email) | Rajiv | **Open** | Sheet/CRM rows |
| 1.5 | Verify emails; secondary domain; disable open tracking | Rajiv | **Open** | Ready checklist |
| 1.6 | Deploy CRO/copy + live SEO recheck | Agent (on ask) | **Open** | Titles/H1/CTA match local |

### Week 2 — Soft launch outbound (only if unlocked)
| # | Task | Owner | Status |
|---|------|-------|--------|
| 2.1 | Personalize `{{Signal}}` for 10 accounts | Rajiv (+ Agent draft assist) | **Blocked** (needs 1.1 + 1.4) |
| 2.2 | Send ≤5 E0 / day | **Rajiv only** | **Blocked** |
| 2.3 | Queue E1 for Day+3 | Agent prep / Rajiv send | **Blocked** |
| 2.4 | Reply handling → book fit check | Rajiv | **Blocked** |

### Week 3 — Volume + follow-ups
| # | Task | Owner | Status |
|---|------|-------|--------|
| 3.1 | Next 10 accounts researched + verified | Rajiv / Agent research assist | **Blocked** |
| 3.2 | Run E1/E2 on Week 2 cohort | Rajiv | **Blocked** |
| 3.3 | Sample sticky trust / fit CTA | Agent | **Open** (local remaining) |
| 3.4 | Fit calls → written fee quotes | Rajiv | **Blocked** |

### Week 4 — Close first fee
| # | Task | Owner | Status |
|---|------|-------|--------|
| 4.1 | E3/E4 breakup on cold threads | Rajiv | **Blocked** |
| 4.2 | Nudge warm fits; NDA path after fit | Rajiv | **Blocked** |
| 4.3 | Accept first fixed fee / kickoff | Rajiv | **Blocked** |
| 4.4 | Capture learnings into product-marketing.md | Agent | **Blocked** (needs first calls) |

### Stretch (Week 5+) if no close
- Swap opener angles (GPU vs K8s vs finance)  
- A/B CTA copy on site once form events are trustworthy  
- Warm intro ask (queued templates only until unlock)

---

## 6. Pipeline stages (CRM)

`researched` → `first_touch_queued` → `first_touch_sent` → `follow_up_N` → `replied` → `fit_booked` → `proposed` → `won` / `closed_no`

Workspace may update queues; **sent/won** only after Rajiv confirms.

---

## 7. SEO-audit recheck (live, post-CRO intent) — 2026-12-02

**Scope:** Crawlability + on-page after CRO edits. Live still serves **pre-CRO** CTA copy; no new indexation regression from undeployed local HTML.

| Check | Live result | Regression? |
|-------|-------------|-------------|
| `/` 200, canonical self, `index,follow` | Pass | No |
| `/request-fit-review/`, `/pricing/`, `/services/` indexable | Pass | No |
| `sitemap.xml` | **26** lean URLs only | No |
| `robots.txt` | Allows public; Disallow api/analytics/old; Sitemap declared | No |
| Lean set vs inventing thin URLs | Intact | No |
| Live primary CTA | Still “Request a diagnostic fit check” | **Not a regression** — deploy lag vs local |
| Local title change fit-review | Will change title/H1 when deployed | Plan: recheck after push (title ↔ H1 align already local) |
| Schema | Present in HTML on key pages | OK (static JSON-LD) |

**After deploy:** spot-check titles/H1/canonical/robots on home, services, pricing, fit-review; confirm sitemap still 26; confirm no accidental `noindex`.

---

## 8. Risks

| Risk | Mitigation |
|------|------------|
| Outbound before list quality | Verify emails; no invented names |
| Claim creep in copy | Claim boundary §2; decline % savings |
| Dual CTA confusion on site | CRO §4 before scaling traffic |
| Agent over-sends | Hard rule: Rajiv sends only |
| Local CRO ≠ live | Week 1.6 deploy on ask |

---

## 9. File map

| File | Role |
|------|------|
| This file | Expanded acquisition plan + status |
| `14-deploy-qa-marketing.md` | Deploy/QA + seed plan |
| `12-cro-audit.md` | CRO friction source |
| `ops/day6-2026-11-25/02-crm.csv` | Account list |
| `ops/day6-2026-11-25/02-first-touches-queue.md` | Prior FT drafts |
| `.agents/product-marketing.md` | Skill context |
| `.agents/skills/{copywriting,cold-email,seo-audit,project-management,cro}/` | Method sources |
