# CRO audit — AICloudStrategist (via `.agents/skills/cro`)
Date: 2026-11-25 · Skill: coreyhaines31/marketingskills `cro` v2.0.6  
Context: no `.agents/product-marketing.md` yet (skill recommends creating one).  
Primary goal: **Request a diagnostic fit check** → free 30-min call. Secondary: sample PDF / sample page.

## Surfaces reviewed
| Page | Type | Goal |
|------|------|------|
| `/` | Homepage | Fit-review request |
| `/pricing/` | Pricing | Choose band → fit review |
| `/request-fit-review/` | Demo/sales lead form | Form complete |
| `/resources/sample-diagnostic-deliverable/` | Resource / proof | Fit review (after proof) |

Traffic assumption: mostly organic + outbound-driven cold VP Eng / FinOps (India-first SaaS/AI).

---

## Skill process (brief)
1. Check product-marketing context (missing → infer from site).
2. Name page type, conversion goal, traffic context.
3. Score by impact order: value prop → headline → CTA → hierarchy → trust → objections → friction.
4. Forms: load `references/form.md` (field cost, order, value>effort).
5. Experiments: load `references/experiments.md` for test ideas.
6. Output: Quick wins → High-impact → Tests → Copy alternatives.

---

## Quick Wins (implement now)
1. **Home mid-page CTA flip** — One section uses Sample as **primary** button while hero uses Fit-review. Keep Fit-review primary everywhere; Sample always secondary.
2. **Sample page: 3 competing CTAs in hero** — Primary Fit-review + two secondaries (PDF + scope). Collapse to Fit-review + PDF only; move “Diagnostic scope” to text link.
3. **Fit-review eyebrow vs fields** — Eyebrow says “Three fields to start” but form has name, email, company, need (4 required) + optional message + consent. Fix copy to “Four short fields” or drop one required field.
4. **CTA length** — “Request a diagnostic fit check” is accurate but long/weak per skill (action-heavy). Prefer outcome CTAs (see Copy).
5. **Pricing currency toggle below cards** — Move USD/INR toggle **above** the pricing grid so visitors see correct currency before choosing a band.
6. **Form intro bullet density** — Left column packs pricing, pilot seats, NDA, Cal.com, sample links. Move Cal.com + sample above-the-form as two clear paths; cut pilot/NDA to FAQ under form.

## High-Impact Changes (prioritize)
1. **Trust / social proof near CTAs** — Skill flags this as critical. Site correctly avoids fake logos/% savings, but hero and form lack *any* proof pattern (named process artifacts, sample screenshot, “synthetic pack preview”, anonymised pilot status). Add: inline sample PDF preview image + one claim-safe proof line (“Synthetic sample · fixed-fee structure · no % savings”).
2. **Form field reduction (form.md)** — Required: name, email, company, need, consent. Test dropping **company** (enrich from email domain) or making **need** optional with default “Not sure—need help scoping”. Target ≤3 required inputs + consent.
3. **Dual path confusion: Form vs Cal.com** — Two equal-weight booking paths. Skill: pick one primary. Make **form primary**; Cal.com as “Prefer a calendar slot →” text link under submit (not a bold competing CTA in the bullet list).
4. **Pricing “which plan?” anxiety** — Recommended badge exists (good). Still: Fit-review card also has primary CTA identical to paid cards → cold visitors may think they must pick paid first. Make Fit-review the only full-width “Start here” path; paid cards CTA → “Discuss this band in fit review” or same URL with `?band=` prefill.
5. **Home hero density** — Strong H1, but lead packs ICP + clouds + fee + plan in one paragraph; interactive filter panel competes with CTA. Shorten lead to one sentence; push filters below first CTA fold on mobile.
6. **Missing product-marketing.md** — Create `.agents/product-marketing.md` so future CRO/copy skills stop re-asking ICP/offer (skill prerequisite).

## Test Ideas (from experiments.md + form.md)
| Hypothesis | Surface |
|------------|---------|
| CTA copy: “Book free 30-min fit check” vs current long label | Home / Pricing / Form |
| Fewer required fields → higher completion | Fit-review form |
| Inline Cal embed vs external Cal link | Fit-review |
| Sample PDF gate vs free download (skill: resource gating) — **prefer keep free** for trust; test sticky fit-review CTA while scrolling sample | Sample page |
| “Most popular / start here” emphasis only on Fit-review card | Pricing |
| Headline specificity: add timeframe (“in 10–15 business days”) | Home |

## Copy alternatives
| Element | Current | Alt A | Alt B |
|---------|---------|-------|-------|
| Primary CTA | Request a diagnostic fit check | Book a free 30-min fit check | See if the diagnostic fits |
| Home H1 support | Long multi-cloud lead | One sentence: “Fixed-fee ownership map + 30-day plan—no production access.” | “Who owns the spend? Who acts next? Answer both before you cut.” |
| Form submit | Request a diagnostic fit check | Send my fit-check request | Book the free fit call |
| Sample secondary | Download sample PDF | See the sample pack (PDF) | Preview what you get |

## Claim-safe constraints (site policy)
- Do **not** add fake logos, % savings, or invented customer counts to “fix” social proof.
- Prefer synthetic sample + process transparency + fixed-fee clarity as trust.

## Suggested implementation order
1. CTA hierarchy consistency (home mid-page + sample hero)  
2. Fit-review form field/copy cleanup + Cal demotion  
3. Pricing toggle position + Fit-review as clear start  
4. Trust strip with sample preview near CTAs  
5. `.agents/product-marketing.md`  
6. A/B CTA copy once analytics events exist  
