from pathlib import Path
import csv
import html
import json
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]
DATE = "2026-12-07"
SLOT = "morning"
SLUG = "cloud-bill-spike-triage"
PAGE_SLUG = "unexpected-cloud-cost-triage"
TITLE = "Cloud Bill Spike Triage: 5 Checks Before You Act"
HOOK = "A safe educational checklist for investigating an unexpected cloud bill increase without jumping from an alert to an unreviewed production change."
BOUNDARY = "Educational cloud cost-operations material only — not financial, accounting, contractual, security, production or incident-response advice. No client result, saving, certification, ranking or guarantee is claimed."
DOMAIN = "https://aicloudstrategist.com"
BASE = f"{DOMAIN}/publications/{DATE}"
URL = f"{BASE}/{PAGE_SLUG}.html"
PNG_URL = f"{BASE}/{SLUG}.png"
SVG_URL = f"{BASE}/{SLUG}.svg"
CSV_URL = f"{BASE}/{SLUG}.csv"
CARD_URL = f"{BASE}/{SLUG}-answer-card.json"
PROOF_URL = f"{BASE}/{SLUG}-proof-boundary.json"
REPO_URL = f"https://github.com/support-aicloudstrategist/support-aicloudstrategist.github.io/blob/main/publications/{DATE}/{PAGE_SLUG}.html"
REPO_PNG = f"https://github.com/support-aicloudstrategist/support-aicloudstrategist.github.io/blob/main/publications/{DATE}/{SLUG}.png"

steps = [
    ("1", "Confirm the signal", "Period · Currency · Scope · Freshness · Window", "Check the billing period, currency, account or scope, report freshness and comparison window."),
    ("2", "Locate the change", "Service · Account · Region · Tag · Time", "Break down the change by service, account, region, tag or category, and time window."),
    ("3", "Separate possible causes", "Usage · Rate · Coverage · Credits · Reporting", "Compare usage, price or rate, commitment coverage, credits or refunds, and reporting or tag changes."),
    ("4", "Preserve the evidence", "Timestamp · Filters · Evidence link · Owner note", "Record approved evidence locations. Do not copy credentials, secrets, personal data or regulated data."),
    ("5", "Route the decision", "Monitor · Investigate · Contain · Approve change · Next check", "An authorized owner controls the action and records the next check."),
]
minimum = "Signal · Scope · Change window · Evidence link · Owner · Decision · Next check"


def esc(value):
    return html.escape(str(value), quote=True)


def wrap(text, width=25, max_lines=3):
    lines, current = [], ""
    for word in text.split():
        candidate = (current + " " + word).strip()
        if current and len(candidate) > width:
            lines.append(current)
            current = word
        else:
            current = candidate
    if current:
        lines.append(current)
    return lines[:max_lines]


pub = ROOT / "publications" / DATE
pub.mkdir(parents=True, exist_ok=True)
colors = ["#A8D8EA", "#B5E5CF", "#D5C6E0", "#FFD5C2", "#B5E5CF"]
icons = ["▣", "⌕", "⇄", "✓", "⚑"]
cards = []
for idx, ((number, heading, labels, body), color, icon) in enumerate(zip(steps, colors, icons)):
    x = 42 + idx * 232
    heading_svg = "".join(f"<tspan x='{x+18}' dy='{0 if i == 0 else 20}'>{esc(line.upper())}</tspan>" for i, line in enumerate(wrap(heading, 20, 2)))
    label_svg = "".join(f"<tspan x='{x+18}' dy='{0 if i == 0 else 18}'>{esc(line)}</tspan>" for i, line in enumerate(wrap(labels, 22, 3)))
    body_svg = "".join(f"<tspan x='{x+18}' dy='{0 if i == 0 else 17}'>{esc(line)}</tspan>" for i, line in enumerate(wrap(body, 28, 4)))
    arrow = "" if idx == 4 else f"<path d='M{x+205} 350 C{x+216} 340 {x+222} 360 {x+228} 350' fill='none' stroke='#E8655A' stroke-width='4' stroke-linecap='round'/><path d='M{x+221} 343 L{x+229} 350 L{x+220} 357' fill='none' stroke='#E8655A' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/>"
    cards.append(f"""<g filter='url(#shadow)'>
      <rect x='{x}' y='198' width='210' height='330' rx='25' fill='{color}' stroke='#2D2D2D' stroke-width='3' stroke-dasharray='8 3'/>
      <circle cx='{x+35}' cy='235' r='24' fill='#E8655A' stroke='#2D2D2D' stroke-width='3'/><text x='{x+35}' y='244' class='number' text-anchor='middle'>{number}</text>
      <text x='{x+173}' y='247' class='icon' text-anchor='middle'>{icon}</text>
      <text x='{x+18}' y='286' class='card-title'>{heading_svg}</text>
      <path d='M{x+18} 328 Q{x+104} 334 {x+192} 327' fill='none' stroke='#2D2D2D' stroke-width='2'/>
      <text x='{x+18}' y='358' class='labels'>{label_svg}</text>
      <text x='{x+18}' y='438' class='body'>{body_svg}</text>
    </g>{arrow}""")

svg = f"""<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='675' viewBox='0 0 1200 675'>
<defs>
 <filter id='paper'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' seed='7' result='n'/><feColorMatrix in='n' values='1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 .035 0'/></filter>
 <filter id='shadow' x='-20%' y='-20%' width='145%' height='150%'><feDropShadow dx='2' dy='6' stdDeviation='3' flood-color='#6B6B6B' flood-opacity='.22'/></filter>
 <style>.title{{font-family:'DejaVu Sans',sans-serif;font-size:45px;font-weight:900;fill:#2D2D2D}}.subtitle{{font-family:'DejaVu Sans',sans-serif;font-size:20px;font-weight:800;fill:#E8655A;letter-spacing:2px}}.number{{font-family:'DejaVu Sans',sans-serif;font-size:27px;font-weight:900;fill:#fff}}.icon{{font-family:'DejaVu Sans',sans-serif;font-size:31px;font-weight:900;fill:#2D2D2D}}.card-title{{font-family:'DejaVu Sans',sans-serif;font-size:16px;font-weight:900;fill:#2D2D2D}}.labels{{font-family:'DejaVu Sans',sans-serif;font-size:13px;font-weight:800;fill:#2D2D2D}}.body{{font-family:'DejaVu Sans',sans-serif;font-size:12px;font-weight:600;fill:#4A4A4A}}.strip-title{{font-family:'DejaVu Sans',sans-serif;font-size:14px;font-weight:900;fill:#2D2D2D}}.strip{{font-family:'DejaVu Sans',sans-serif;font-size:13px;font-weight:800;fill:#2D2D2D}}.footer{{font-family:'DejaVu Sans',sans-serif;font-size:10px;font-weight:800;fill:#6B6B6B;letter-spacing:.5px}}</style>
</defs>
<rect width='1200' height='675' fill='#F5F0E8'/>
<g opacity='.14' stroke='#6B6B6B' stroke-width='1'><path d='M0 165 Q300 158 600 165 T1200 164'/><path d='M0 540 Q300 548 600 540 T1200 542'/></g>
<path d='M56 35 Q260 25 480 36 T925 33 T1145 40' fill='none' stroke='#A8D8EA' stroke-width='10' stroke-linecap='round' opacity='.65'/>
<text x='600' y='91' class='title' text-anchor='middle'>CLOUD BILL SPIKE TRIAGE</text>
<text x='600' y='128' class='subtitle' text-anchor='middle'>5 CHECKS BEFORE YOU ACT</text>
<path d='M410 143 Q600 157 790 143' fill='none' stroke='#E8655A' stroke-width='4' stroke-linecap='round'/>
<text x='64' y='177' class='footer'>START WITH THE REPORT</text><text x='1136' y='177' class='footer' text-anchor='end'>END WITH AN OWNER + NEXT CHECK</text>
{''.join(cards)}
<rect x='42' y='551' width='1116' height='66' rx='20' fill='#fff8ef' stroke='#E8655A' stroke-width='3' stroke-dasharray='10 4'/>
<text x='68' y='579' class='strip-title'>MINIMUM HANDOFF</text><text x='68' y='601' class='strip'>{esc(minimum)}</text>
<g transform='translate(1081 561)'><circle cx='16' cy='10' r='8' fill='none' stroke='#2D2D2D' stroke-width='3'/><path d='M16 18 V39 M16 26 L3 33 M16 26 L29 33 M16 39 L7 52 M16 39 L25 52' fill='none' stroke='#2D2D2D' stroke-width='3' stroke-linecap='round'/></g>
<text x='600' y='649' class='footer' text-anchor='middle'>EDUCATIONAL CLOUD COST-OPERATIONS MATERIAL ONLY · AUTHORIZED OWNER REVIEW REQUIRED</text>
</svg>"""
(pub / f"{SLUG}.svg").write_text(svg, encoding="utf-8")
subprocess.run(["convert", "-background", "none", "-density", "144", str(pub / f"{SLUG}.svg"), "-resize", "1200x675", str(pub / f"{SLUG}.png")], check=True)
info = ROOT / "infographic" / SLUG
shutil.copy2(pub / f"{SLUG}.png", info / "infographic.png")

with (pub / f"{SLUG}.csv").open("w", newline="", encoding="utf-8") as handle:
    writer = csv.writer(handle)
    writer.writerow(["check", "area", "inspect", "safe_instruction"])
    writer.writerows(steps)

answer = {
    "topic": TITLE,
    "date": DATE,
    "slot": SLOT,
    "url": URL,
    "infographic": PNG_URL,
    "worksheet": CSV_URL,
    "checks": [{"check": n, "area": h, "inspect": labels, "safe_instruction": body} for n, h, labels, body in steps],
    "minimum_handoff": minimum,
    "boundary": BOUNDARY,
    "proof_boundary_manifest": PROOF_URL,
    "bounded_next_step": {"label": "Request a fit review", "url": f"{DOMAIN}/request-fit-review/", "intake_boundary": "Public information only; do not send credentials, production exports, personal data or regulated data."},
}
(pub / f"{SLUG}-answer-card.json").write_text(json.dumps(answer, indent=2), encoding="utf-8")
proof = {
    "classification": "synthetic educational buyer aid",
    "review_required": True,
    "excluded_inputs": ["credentials", "secrets", "production exports", "personal data", "regulated data"],
    "claims_not_made": ["customer result", "saving", "certification", "ranking", "guarantee"],
    "safe_use": "Use as an educational first-pass triage aid; authorized owners and local procedures control financial and production decisions.",
}
(pub / f"{SLUG}-proof-boundary.json").write_text(json.dumps(proof, indent=2), encoding="utf-8")

rows = "".join(f"<tr><td>{n}</td><td><strong>{esc(h)}</strong></td><td>{esc(labels)}</td><td>{esc(body)}</td></tr>" for n, h, labels, body in steps)
faq = [
    ("What should I check first when a cloud bill spikes?", "Confirm the billing period, currency, account or scope, report freshness and comparison window before interpreting the increase."),
    ("Which cause categories should I compare?", "Compare usage, price or rate, commitment coverage, credits or refunds, and reporting or tag changes."),
    ("Does this checklist authorize a cloud change?", "No. It is educational cloud cost-operations material; an authorized owner and local procedures control financial and production decisions."),
]
faq_json = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}
article_json = {"@context": "https://schema.org", "@type": "Article", "headline": TITLE, "description": HOOK, "image": [PNG_URL, SVG_URL], "datePublished": DATE, "dateModified": DATE, "author": {"@type": "Organization", "name": "AICloudStrategist"}, "publisher": {"@type": "Organization", "name": "AICloudStrategist"}, "mainEntityOfPage": URL}
faq_html = "".join(f"<h3>{esc(q)}</h3><p>{esc(a)}</p>" for q, a in faq)
page = f"""<!doctype html><html lang='en-IN'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>{esc(TITLE)} | AICloudStrategist</title><meta name='description' content='{esc(HOOK)}'><link rel='canonical' href='{URL}'><meta name='robots' content='index,follow,max-image-preview:large'><meta property='og:type' content='article'><meta property='og:site_name' content='AICloudStrategist'><meta property='og:title' content='{esc(TITLE)}'><meta property='og:description' content='{esc(HOOK)}'><meta property='og:url' content='{URL}'><meta property='og:image' content='{PNG_URL}'><meta name='twitter:card' content='summary_large_image'><script type='application/ld+json'>{json.dumps(article_json, separators=(',', ':'))}</script><script type='application/ld+json'>{json.dumps(faq_json, separators=(',', ':'))}</script><style>body{{margin:0;background:#f5f0e8;color:#2d2d2d;font-family:Inter,Segoe UI,Arial,sans-serif}}main{{max-width:1120px;margin:auto;padding:32px 18px}}.hero{{background:linear-gradient(135deg,#a8d8ea,#d5c6e0,#ffd5c2);border:2px solid #2d2d2d;border-radius:28px;padding:36px}}.eyebrow{{color:#8e2f29;text-transform:uppercase;font-weight:900;letter-spacing:.12em;font-size:12px}}h1{{font-size:clamp(36px,6vw,58px);line-height:1.03;margin:12px 0}}.lead{{font-size:20px;line-height:1.5}}.card{{background:#fffaf2;border:1px solid #9a9086;border-radius:22px;padding:24px;margin:22px 0;box-shadow:0 12px 32px rgba(45,45,45,.08)}}img{{width:100%;height:auto;border-radius:18px;border:1px solid #2d2d2d}}table{{width:100%;border-collapse:collapse}}th,td{{border:1px solid #aaa097;padding:11px;text-align:left;vertical-align:top}}.boundary{{background:#2d2d2d;color:#fff}}a{{color:#8e2f29;font-weight:800}}.button{{display:inline-block;background:#8e2f29;color:#fff;padding:13px 18px;border-radius:10px;text-decoration:none}}</style></head><body><main><section class='hero'><p class='eyebrow'>Morning publication · cloud cost education</p><h1>{esc(TITLE)}</h1><p class='lead'>{esc(HOOK)}</p></section><section class='card'><img src='{SLUG}.png' alt='Five-check cloud bill spike triage infographic' width='1200' height='675'><p><a href='{SLUG}.png'>Open infographic</a> · <a href='{SLUG}.csv'>Download worksheet CSV</a> · <a href='{SLUG}-answer-card.json'>Read machine-readable answer card</a></p></section><section class='card'><h2>The five checks</h2><table><thead><tr><th>Check</th><th>Area</th><th>Inspect</th><th>Safe instruction</th></tr></thead><tbody>{rows}</tbody></table><p><strong>Minimum handoff:</strong> {esc(minimum)}</p></section><section class='card'><h2>Use the worksheet</h2><ol><li>Confirm the report context.</li><li>Narrow the increase to a bounded scope and time window.</li><li>Compare cause categories without declaring a cause prematurely.</li><li>Link approved evidence without copying sensitive data.</li><li>Route the decision and next check to an authorized owner.</li></ol><p><a class='button' href='{SLUG}.csv'>Download the triage worksheet</a></p></section><section class='card'><h2>Questions buyers ask</h2>{faq_html}</section><section class='card boundary'><h2>Proof and advice boundary</h2><p>{esc(BOUNDARY)}</p><p>Use approved evidence locations only. Do not submit credentials, secrets, production exports, personal data or regulated data.</p></section><section class='card'><h2>Need a bounded review?</h2><p>Share only public, non-sensitive context through the fit-review route.</p><p><a class='button' href='/request-fit-review/'>Request a fit review</a></p></section></main></body></html>"""
(pub / f"{PAGE_SLUG}.html").write_text(page, encoding="utf-8")
(pub / f"{SLUG}.md").write_text(f"# {TITLE}\n\n![{TITLE}]({PNG_URL})\n\n{HOOK}\n\n" + "\n".join(f"{n}. **{h}.** {body}" for n, h, _labels, body in steps) + f"\n\nMinimum handoff: {minimum}\n\nWorksheet: {CSV_URL}\n\n**Proof boundary:** {BOUNDARY}\n\nPublic page: {URL}\n", encoding="utf-8")

manifest = {"date": DATE, "posts": [{"slot": SLOT, "title": TITLE, "slug": SLUG, "url": URL, "visual": PNG_URL, "worksheet": CSV_URL, "answer_card": CARD_URL, "proof_boundary_manifest": PROOF_URL, "repository": REPO_URL, "boundary": BOUNDARY}]}
(pub / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
(pub / "index.html").write_text(f"<!doctype html><html lang='en'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>AICS publications — {DATE}</title><link rel='canonical' href='{BASE}/'></head><body><main><h1>AICS publications — {DATE}</h1><ul><li><strong>Morning:</strong> <a href='{PAGE_SLUG}.html'>{esc(TITLE)}</a> · <a href='{SLUG}.png'>infographic</a> · <a href='{SLUG}.csv'>worksheet</a></li></ul></main></body></html>", encoding="utf-8")
(pub / "publish-log.md").write_text(f"# Publish log — {DATE}\n\n## Published / verified\n- GitHub repository / deployment evidence — Morning: {REPO_URL}\n\n## Infographic\n- {REPO_PNG}\n\n## Verification boundary\n- {BOUNDARY}\n", encoding="utf-8")
mirror_root = Path("/home/agent/.hermes/aicloudstrategist/publications")
mirror = mirror_root / DATE
mirror.mkdir(parents=True, exist_ok=True)
shutil.copy2(pub / "publish-log.md", mirror / "publish-log.md")
status = {"date": DATE, "timezone": "Asia/Kolkata", "successful_posts_today": 1, "target_posts_today": 2, "morning": "published", "evening": "not yet due", "successful_portals": 1, "links": [REPO_URL]}
(mirror_root / f"daily-publication-status-{DATE}.json").write_text(json.dumps(status, indent=2), encoding="utf-8")

resources = ROOT / "resources" / "index.html"
text = resources.read_text(encoding="utf-8")
if f"/publications/{DATE}/{PAGE_SLUG}.html" not in text:
    card = f"<section class='section'><div class='wrap'><span class='badge'>New cloud cost aid · 7 Dec 2026</span><h2>{esc(TITLE)}</h2><article class='card' data-resource-card='{SLUG}'><p>{esc(HOOK)}</p><p><a href='/publications/{DATE}/{PAGE_SLUG}.html'>Open the five-check triage →</a> · <a href='/publications/{DATE}/{SLUG}.csv'>Download worksheet CSV</a> · <a href='/publications/{DATE}/{SLUG}-answer-card.json'>Answer card JSON</a> · <a href='/publications/{DATE}/{SLUG}-proof-boundary.json'>Proof boundary</a></p><p><small>{esc(BOUNDARY)}</small></p></article></div></section>"
    anchor = '<footer class="footer">'
    if anchor not in text:
        raise RuntimeError("resources footer anchor not found")
    resources.write_text(text.replace(anchor, card + anchor, 1), encoding="utf-8")
llms = ROOT / "llms.txt"
text = llms.read_text(encoding="utf-8")
if URL not in text:
    llms.write_text(text.rstrip() + f"\n- [{TITLE}]({URL}) — five-check educational cloud bill spike triage with worksheet, answer card JSON and proof-boundary JSON. Worksheet: {CSV_URL}. Answer card: {CARD_URL}. Proof boundary: {PROOF_URL}. No client result, saving, certification, ranking or guarantee claim.\n", encoding="utf-8")
sitemap = ROOT / "sitemap.xml"
text = sitemap.read_text(encoding="utf-8")
for link, priority in [(URL, "0.7"), (PNG_URL, "0.5"), (SVG_URL, "0.5"), (CSV_URL, "0.5"), (CARD_URL, "0.5"), (PROOF_URL, "0.5"), (f"{BASE}/", "0.6")]:
    if link not in text:
        text = text.replace("</urlset>", f"  <url><loc>{link}</loc><lastmod>{DATE}</lastmod><changefreq>monthly</changefreq><priority>{priority}</priority></url>\n</urlset>")
sitemap.write_text(text, encoding="utf-8")
print(json.dumps(status, indent=2))
