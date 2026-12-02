# Buyer cleanup notes — Cloud & AI Cost Diagnostic (core pages)

**Date:** 2026-11-25 (workspace) / filed under day7-2026-11-26  
**Mode:** Internal only — no outbound, no production deploy, no git commit/push  
**Scope:** Core buyer pages only; legacy folders not deleted

## Claim / CTA rules applied
- Primary CTA: `/request-fit-review/` (“Request a diagnostic fit check”)
- Optional secondary: `/resources/sample-diagnostic-deliverable/` (and sample PDF where already present)
- No % savings promises, no fake client logos, no unverified ROI
- Diagnostic page robots already `index,follow` (upgraded to include `max-image-preview:large`)

## Per-file changes

### `index.html` (home)
- Hero: kept one primary fit-review CTA; single secondary = sample deliverable (removed redundant hero sample-PDF button).
- Replaced “latest proof” SaaS-exit promo with diagnostic proof links (sample + diagnostic preview + PDF).
- Removed bottom non-core promo blocks (cloud-cost owner path + AI-tool pilot brief) from the homepage conversion path.
- Claims already safe (explicit no savings guarantee in FAQ).

### `services/index.html`
- Hero secondary CTA: Cal.com → sample diagnostic deliverable.
- Primary remains fit-review; sample PDF stays as text assurance link.

### `pricing/index.html`
- Removed WhatsApp lead-follow-up package section from the primary pricing page.
- Removed Middle East healthcare readiness bridge section from the primary pricing page.
- Left diagnostic bands, compare table, deliverable summary, FAQ, final fit-review CTA intact.
- Sample deliverable + PDF links already present under the offer section.

### `request-fit-review/index.html`
- **No edit.** Already claim-safe; form is the conversion surface; sample PDF/deliverable already listed as optional proof.

### `resources/index.html` (hub)
- Reordered into a **primary cluster** first: Sample diagnostic deliverable + AI cost governance diagnostic.
- Related cost-governance guides moved below (ownership, bill reading, fixed-fee note, GPU/LLM, agent checklist).
- Hero/nav CTA copy → “Request a diagnostic fit check”; claim-boundary aside.
- Clinic / WhatsApp / regional healthcare pages **not** promoted in the primary cluster (folders left on disk; not linked as primary hub cards).
- Note: hub content on disk was already a leaner cost-governance library vs an older clinic-heavy draft; this pass made Sample + Diagnostic the top cluster.

### `resources/ai-cost-governance-diagnostic/index.html`
- Confirmed published robots = indexable; set `index,follow,max-image-preview:large`.
- Final CTA: primary fit-review + secondary sample deliverable.
- No draft/noindex leftovers found.

### `resources/sample-diagnostic-deliverable/index.html`
- Hero: primary CTA flipped to fit-review; PDF download demoted to secondary.
- Mid-page conversion box: primary = fit-review (not Cal.com); secondary = sample PDF; Cal.com tertiary.
- Synthetic % figures inside the sample pack left as teaching numbers (labelled synthetic / not a savings promise).

### `resources/what-is-cloud-cost-ownership/index.html`
- Conversion box: primary = fit-review; secondary = sample deliverable; Cal.com tertiary (was Cal.com-primary).
- Related reading: elevated diagnostic, sample, and before-you-cut links.

### `resources/cloud-ai-cost-governance-before-you-cut/index.html`
- Added button row: primary fit-review + secondary sample deliverable.
- Related reading includes sample deliverable.

### `about/index.html` (light touch)
- Hero secondary: “See the diagnostic” → sample diagnostic deliverable.
- Primary fit-review unchanged; self-audit score left as own-site methodology proof.

## Skipped / deferred
- No legacy folder deletes (per task).
- No middleware / sitemap / deploy work.
- No git commit or push.
- Day 11 sample-page depth (how-to-read strip, register table polish) left for later plan day.
- `request-fit-review` form fields / Cal.com optional link left as-is.
- Synthetic illustrative percentages inside sample/ownership teaching copy kept (not marketed as client savings).
- Temp helper scripts under this ops folder (`_tmp_hub_fix.*`, `_tmp_extract*.mjs`) are disposable local tooling from this pass.
