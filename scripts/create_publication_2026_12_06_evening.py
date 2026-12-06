from pathlib import Path
import csv, html, json, shutil, subprocess

ROOT = Path(__file__).resolve().parents[1]
DATE = "2026-12-06"
SLOT = "evening"
SLUG = "ai-workflow-exception-register"
TITLE = "AI Workflow Exception Register: 6 Fields That Turn Failures Into Owner Actions"
HOOK = "A safe educational register for recording an AI workflow exception, routing it to an authorized owner and retaining closure evidence."
BOUNDARY = "Educational workflow-design material only — not legal, compliance, security, privacy, production or incident-response advice. No client result, certification, ranking, saving or guarantee is claimed."
DOMAIN = "https://aicloudstrategist.com"
BASE = f"{DOMAIN}/publications/{DATE}"
URL = f"{BASE}/{SLUG}.html"
PNG_URL = f"{BASE}/{SLUG}.png"
SVG_URL = f"{BASE}/{SLUG}.svg"
CSV_URL = f"{BASE}/{SLUG}.csv"
CARD_URL = f"{BASE}/{SLUG}-answer-card.json"
REPO_URL = f"https://github.com/support-aicloudstrategist/support-aicloudstrategist.github.io/blob/main/publications/{DATE}/{SLUG}.html"
REPO_PNG = f"https://github.com/support-aicloudstrategist/support-aicloudstrategist.github.io/blob/main/publications/{DATE}/{SLUG}.png"

fields = [
    ("1", "Observed event", "What happened?", "Record what happened without guessing the cause."),
    ("2", "Expected behavior", "Approved output or state", "State the approved expected output or workflow state."),
    ("3", "Scope and impact", "Workflow · Time · Users · Records", "Identify the affected scope; do not paste sensitive data."),
    ("4", "Evidence location", "Logs · Tests · Ticket", "Link approved evidence; do not copy credentials, secrets, personal data or regulated data."),
    ("5", "Owner and decision", "Retry · Review · Pause · Close", "Name the authorized owner and record the decision."),
    ("6", "Follow-up and closure", "Next check · Due date · Evidence · Prevention", "Record the next check, due date, closure evidence and prevention action."),
]
minimum = "Event · Expected behavior · Scope · Evidence link · Owner · Decision · Due date · Closure evidence"


def esc(value):
    return html.escape(str(value), quote=True)


def wrap(text, width=31, max_lines=3):
    out, current = [], ""
    for word in text.split():
        candidate = (current + " " + word).strip()
        if current and len(candidate) > width:
            out.append(current)
            current = word
        else:
            current = candidate
    if current:
        out.append(current)
    return out[:max_lines]


pub = ROOT / "publications" / DATE
pub.mkdir(parents=True, exist_ok=True)
positions = [(55, 205), (435, 205), (815, 205), (55, 430), (435, 430), (815, 430)]
cards = []
for (number, heading, label, body), (x, y) in zip(fields, positions):
    heading_svg = "".join(f"<tspan x='{x+64}' dy='{0 if i == 0 else 19}'>{esc(line.upper())}</tspan>" for i, line in enumerate(wrap(heading, 24, 2)))
    label_svg = "".join(f"<tspan x='{x+22}' dy='{0 if i == 0 else 18}'>{esc(line)}</tspan>" for i, line in enumerate(wrap(label, 34, 2)))
    body_svg = "".join(f"<tspan x='{x+22}' dy='{0 if i == 0 else 17}'>{esc(line)}</tspan>" for i, line in enumerate(wrap(body, 39, 3)))
    cards.append(f"""<g filter='url(#shadow)'>
      <rect x='{x}' y='{y}' width='330' height='190' rx='18' fill='#102f4d' stroke='#38bdf8' stroke-width='2'/>
      <circle cx='{x+35}' cy='{y+36}' r='22' fill='#f59e0b'/><text x='{x+35}' y='{y+44}' class='num' text-anchor='middle'>{number}</text>
      <text x='{x+64}' y='{y+32}' class='card-title'>{heading_svg}</text>
      <path d='M{x+20} {y+66} H{x+310}' stroke='#2b6387' stroke-width='2'/>
      <text x='{x+22}' y='{y+94}' class='label'>{label_svg}</text>
      <text x='{x+22}' y='{y+143}' class='body'>{body_svg}</text>
    </g>""")

svg = f"""<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='675' viewBox='0 0 1200 675'>
<defs>
 <pattern id='grid' width='24' height='24' patternUnits='userSpaceOnUse'><path d='M24 0H0V24' fill='none' stroke='#285577' stroke-width='1' opacity='.35'/></pattern>
 <linearGradient id='hero' x1='0' x2='1'><stop stop-color='#0b2138'/><stop offset='.58' stop-color='#12466b'/><stop offset='1' stop-color='#0f5d6f'/></linearGradient>
 <filter id='shadow' x='-15%' y='-15%' width='135%' height='145%'><feDropShadow dx='0' dy='7' stdDeviation='6' flood-color='#020617' flood-opacity='.35'/></filter>
 <style>.title{{font-family:Arial,sans-serif;font-size:38px;font-weight:900;fill:#fff}}.subtitle{{font-family:Arial,sans-serif;font-size:16px;font-weight:800;fill:#bae6fd;letter-spacing:2px}}.num{{font-family:Arial,sans-serif;font-size:23px;font-weight:900;fill:#082f49}}.card-title{{font-family:Arial,sans-serif;font-size:15px;font-weight:900;fill:#fff;letter-spacing:.4px}}.label{{font-family:Arial,sans-serif;font-size:13px;font-weight:800;fill:#fbbf24}}.body{{font-family:Arial,sans-serif;font-size:12px;font-weight:600;fill:#dbeafe}}.strip-title{{font-family:Arial,sans-serif;font-size:12px;font-weight:900;fill:#082f49}}.strip{{font-family:Arial,sans-serif;font-size:12px;font-weight:800;fill:#0f2942}}.footer{{font-family:Arial,sans-serif;font-size:9px;font-weight:800;fill:#dbeafe;letter-spacing:.5px}}</style>
</defs>
<rect width='1200' height='675' fill='#081c30'/><rect width='1200' height='675' fill='url(#grid)'/>
<rect x='55' y='30' width='1090' height='135' rx='28' fill='url(#hero)' stroke='#38bdf8' stroke-width='2'/>
<text x='85' y='76' class='subtitle'>AICLOUDSTRATEGIST · SAFE WORKFLOW EDUCATION</text>
<text x='85' y='120' class='title'>AI WORKFLOW EXCEPTION REGISTER</text>
<text x='85' y='148' class='subtitle'>6 FIELDS THAT TURN FAILURES INTO OWNER ACTIONS</text>
{''.join(cards)}
<rect x='55' y='630' width='1090' height='30' rx='10' fill='#e0f2fe' stroke='#f59e0b' stroke-width='2'/>
<text x='74' y='650' class='strip-title'>MINIMUM RECORD</text><text x='205' y='650' class='strip'>{esc(minimum)}</text>
<text x='600' y='671' class='footer' text-anchor='middle'>EDUCATIONAL WORKFLOW-DESIGN MATERIAL ONLY · AUTHORIZED OWNER REVIEW REQUIRED</text>
</svg>"""
(pub / f"{SLUG}.svg").write_text(svg, encoding="utf-8")
subprocess.run(["convert", "-background", "none", "-density", "144", str(pub / f"{SLUG}.svg"), "-resize", "1200x675", str(pub / f"{SLUG}.png")], check=True)
info = ROOT / "infographic" / "ai-exception-register"
shutil.copy2(pub / f"{SLUG}.png", info / "infographic.png")

with (pub / f"{SLUG}.csv").open("w", newline="", encoding="utf-8") as handle:
    writer = csv.writer(handle)
    writer.writerow(["field", "register_area", "record", "safe_instruction"])
    writer.writerows(fields)

answer = {
    "topic": TITLE, "date": DATE, "slot": SLOT, "url": URL, "infographic": PNG_URL, "worksheet": CSV_URL,
    "fields": [{"field": n, "register_area": h, "record": label, "safe_instruction": body} for n, h, label, body in fields],
    "minimum_record": minimum, "boundary": BOUNDARY,
    "proof_boundary_manifest": f"{BASE}/{SLUG}-proof-boundary.json",
    "bounded_next_step": {"label": "Request a fit review", "url": f"{DOMAIN}/request-fit-review/", "intake_boundary": "Public information only; do not send credentials, production exports, personal data or regulated data."},
}
(pub / f"{SLUG}-answer-card.json").write_text(json.dumps(answer, indent=2), encoding="utf-8")
proof = {"classification": "synthetic educational buyer aid", "review_required": True, "excluded_inputs": ["credentials", "secrets", "production exports", "personal data", "regulated data"], "claims_not_made": ["customer result", "savings", "certification", "ranking", "guarantee"], "safe_use": "Use as an educational register template; authorized owners and local procedures control production decisions."}
(pub / f"{SLUG}-proof-boundary.json").write_text(json.dumps(proof, indent=2), encoding="utf-8")

rows = "".join(f"<tr><td>{n}</td><td><strong>{esc(h)}</strong></td><td>{esc(label)}</td><td>{esc(body)}</td></tr>" for n, h, label, body in fields)
faq = [
    ("What belongs in an AI workflow exception register?", "Record the observed event, expected behavior, bounded scope, approved evidence location, authorized owner decision, and follow-up or closure evidence."),
    ("Should sensitive data be copied into the register?", "No. Link approved evidence locations and follow local access rules; do not paste credentials, secrets, personal data or regulated data."),
    ("Does the register authorize a production action?", "No. It is educational workflow-design material; an authorized owner and local procedures control production decisions."),
]
faq_json = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}
article_json = {"@context": "https://schema.org", "@type": "Article", "headline": TITLE, "description": HOOK, "image": [PNG_URL, SVG_URL], "datePublished": DATE, "dateModified": DATE, "author": {"@type": "Organization", "name": "AICloudStrategist"}, "publisher": {"@type": "Organization", "name": "AICloudStrategist"}, "mainEntityOfPage": URL}
faq_html = "".join(f"<h3>{esc(q)}</h3><p>{esc(a)}</p>" for q, a in faq)
page = f"""<!doctype html><html lang='en-IN'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>{esc(TITLE)} | AICloudStrategist</title><meta name='description' content='{esc(HOOK)}'><link rel='canonical' href='{URL}'><meta name='robots' content='index,follow,max-image-preview:large'><meta property='og:type' content='article'><meta property='og:site_name' content='AICloudStrategist'><meta property='og:title' content='{esc(TITLE)}'><meta property='og:description' content='{esc(HOOK)}'><meta property='og:url' content='{URL}'><meta property='og:image' content='{PNG_URL}'><meta name='twitter:card' content='summary_large_image'><script type='application/ld+json'>{json.dumps(article_json, separators=(',', ':'))}</script><script type='application/ld+json'>{json.dumps(faq_json, separators=(',', ':'))}</script><style>body{{margin:0;background:#eef5f9;color:#10243a;font-family:Inter,Segoe UI,Arial,sans-serif}}main{{max-width:1120px;margin:auto;padding:32px 18px}}.hero{{background:linear-gradient(135deg,#081c30,#12466b,#0f5d6f);color:#fff;border-radius:28px;padding:36px}}.eyebrow{{color:#bae6fd;text-transform:uppercase;font-weight:900;letter-spacing:.12em;font-size:12px}}h1{{font-size:clamp(36px,6vw,58px);line-height:1.03;margin:12px 0}}.lead{{font-size:20px;line-height:1.5}}.card{{background:#fff;border:1px solid #bad4e5;border-radius:22px;padding:24px;margin:22px 0;box-shadow:0 12px 32px rgba(8,28,48,.08)}}img{{width:100%;height:auto;border-radius:18px;border:1px solid #86b6d0}}table{{width:100%;border-collapse:collapse}}th,td{{border:1px solid #bad4e5;padding:11px;text-align:left;vertical-align:top}}.boundary{{background:#081c30;color:#e5f3ff}}a{{color:#075985;font-weight:800}}.button{{display:inline-block;background:#0f5d6f;color:#fff;padding:13px 18px;border-radius:10px;text-decoration:none}}</style></head><body><main><section class='hero'><p class='eyebrow'>Evening publication · AI workflow education</p><h1>{esc(TITLE)}</h1><p class='lead'>{esc(HOOK)}</p></section><section class='card'><img src='{SLUG}.png' alt='{esc(TITLE)}'></section><section class='card'><h2>The six-field register</h2><table><thead><tr><th>Field</th><th>Area</th><th>Record</th><th>Safe instruction</th></tr></thead><tbody>{rows}</tbody></table><p><a href='{SLUG}.csv'>Download the register worksheet CSV</a> · <a href='{SLUG}-answer-card.json'>Open the AI-readable answer card</a> · <a href='{SLUG}-proof-boundary.json'>Open the proof boundary</a></p></section><section class='card'><h2>Minimum record</h2><p>{esc(minimum)}</p></section><section class='card'><h2>Buyer FAQ</h2>{faq_html}</section><section class='card boundary'><strong>Proof boundary:</strong> {esc(BOUNDARY)}</section><section class='card'><h2>Need a bounded workflow review?</h2><p>Share public, redacted workflow context only. Do not send credentials, production exports, personal data or regulated data.</p><a class='button' href='/request-fit-review/'>Request a fit review</a></section></main></body></html>"""
(pub / f"{SLUG}.html").write_text(page, encoding="utf-8")
(pub / f"{SLUG}.md").write_text(f"# {TITLE}\n\n![{TITLE}]({PNG_URL})\n\n{HOOK}\n\n" + "\n".join(f"{n}. **{h}.** {body}" for n, h, _label, body in fields) + f"\n\nMinimum record: {minimum}\n\nWorksheet: {CSV_URL}\n\n**Proof boundary:** {BOUNDARY}\n\nPublic page: {URL}\n", encoding="utf-8")

manifest = {"date": DATE, "posts": [{"slot": SLOT, "title": TITLE, "slug": SLUG, "url": URL, "visual": PNG_URL, "worksheet": CSV_URL, "answer_card": CARD_URL, "proof_boundary_manifest": f"{BASE}/{SLUG}-proof-boundary.json", "repository": REPO_URL, "boundary": BOUNDARY}]}
(pub / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
(pub / "index.html").write_text(f"<!doctype html><html lang='en'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>AICS publications — {DATE}</title><link rel='canonical' href='{BASE}/'></head><body><main><h1>AICS publications — {DATE}</h1><ul><li><strong>Evening:</strong> <a href='{SLUG}.html'>{esc(TITLE)}</a> · <a href='{SLUG}.png'>infographic</a> · <a href='{SLUG}.csv'>worksheet</a></li></ul></main></body></html>", encoding="utf-8")
(pub / "publish-log.md").write_text(f"# Publish log — {DATE}\n\n## Published / verified\n- AICS website / GitHub Pages — Evening: {URL}\n- GitHub repository / deployment evidence — Evening: {REPO_URL}\n\n## Infographic\n- {PNG_URL}\n- {REPO_PNG}\n\n## Verification boundary\n- {BOUNDARY}\n", encoding="utf-8")
mirror_root = Path("/home/agent/.hermes/aicloudstrategist/publications")
mirror = mirror_root / DATE
mirror.mkdir(parents=True, exist_ok=True)
shutil.copy2(pub / "publish-log.md", mirror / "publish-log.md")
status = {"date": DATE, "timezone": "Asia/Kolkata", "successful_posts_today": 1, "target_posts_today": 2, "morning": "not published", "evening": "published", "successful_portals": 2, "links": [URL, REPO_URL]}
(mirror_root / f"daily-publication-status-{DATE}.json").write_text(json.dumps(status, indent=2), encoding="utf-8")

resources = ROOT / "resources" / "index.html"
text = resources.read_text(encoding="utf-8")
if f"/publications/{DATE}/{SLUG}.html" not in text:
    card = f"<section class='section'><div class='wrap'><span class='badge'>New AI workflow aid · 6 Dec 2026</span><h2>{esc(TITLE)}</h2><article class='card' data-resource-card='{SLUG}'><p>{esc(HOOK)}</p><p><a href='/publications/{DATE}/{SLUG}.html'>Open the six-field register →</a> · <a href='/publications/{DATE}/{SLUG}.csv'>Download worksheet CSV</a></p><p><small>{esc(BOUNDARY)}</small></p></article></div></section>"
    anchor = '<footer class="footer">'
    if anchor not in text:
        raise RuntimeError("resources footer anchor not found")
    resources.write_text(text.replace(anchor, card + anchor, 1), encoding="utf-8")
llms = ROOT / "llms.txt"
text = llms.read_text(encoding="utf-8")
if URL not in text:
    llms.write_text(text.rstrip() + f"\n- [{TITLE}]({URL}) — six-field educational AI workflow exception register with worksheet and proof boundary.\n", encoding="utf-8")
sitemap = ROOT / "sitemap.xml"
text = sitemap.read_text(encoding="utf-8")
for link, priority in [(URL, "0.7"), (PNG_URL, "0.5"), (SVG_URL, "0.5"), (CSV_URL, "0.5"), (CARD_URL, "0.5"), (f"{BASE}/", "0.6")]:
    if link not in text:
        text = text.replace("</urlset>", f"  <url><loc>{link}</loc><lastmod>{DATE}</lastmod><changefreq>monthly</changefreq><priority>{priority}</priority></url>\n</urlset>")
sitemap.write_text(text, encoding="utf-8")
print(json.dumps(status, indent=2))
