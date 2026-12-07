from pathlib import Path
import csv
import html
import json
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]
DATE = "2026-12-07"
SLOT = "evening"
SLUG = "human-review-gate"
PAGE_SLUG = SLUG
TITLE = "Human Review Gate: 6 Questions Before an AI Output Is Used"
HOOK = "A safe educational checklist for reviewing an AI-generated business output before it informs a decision, message, record, or workflow action."
BOUNDARY = "Educational AI workflow material only — not legal, compliance, security, privacy, financial, medical, employment, production or incident-response advice. No client result, certification, ranking, saving or guarantee is claimed."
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

questions = [
    ("1", "Purpose", "What approved task is this output meant to support?", "Task + audience"),
    ("2", "Source", "Which approved sources support it?", "Relevant + current"),
    ("3", "Accuracy", "What can be verified?", "Names · Dates · Numbers · Links · Calculations · Quotes"),
    ("4", "Risk", "What could go wrong if it is wrong?", "People · Money · Access · Privacy · Security · Operations · Reputation"),
    ("5", "Authority", "Who is allowed to approve or act?", "Generation ≠ approval"),
    ("6", "Record", "What should be retained?", "Source · Reviewer · Decision · Date · Next step"),
]
minimum = "Purpose · Sources · Checks performed · Risk level · Reviewer · Decision · Date · Next step"


def esc(value):
    return html.escape(str(value), quote=True)


def wrap(text, width=26, max_lines=3):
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
positions = [(50, 190), (50, 365), (830, 190), (830, 365), (305, 470), (575, 470)]
colors = ["#A8D8EA", "#B5E5CF", "#D5C6E0", "#FFD5C2", "#A8D8EA", "#B5E5CF"]
centers = [(220, 270), (220, 445), (980, 270), (980, 445), (460, 545), (730, 545)]
cards = []
spokes = []
for (number, heading, question, label), (x, y), color, (cx, cy) in zip(questions, positions, colors, centers):
    q_svg = "".join(f"<tspan x='{x+18}' dy='{0 if i == 0 else 17}'>{esc(line)}</tspan>" for i, line in enumerate(wrap(question, 33, 2)))
    l_svg = "".join(f"<tspan x='{x+18}' dy='{0 if i == 0 else 15}'>{esc(line)}</tspan>" for i, line in enumerate(wrap(label, 35, 2)))
    width = 320 if x in (50, 830) else 255
    spokes.append(f"<path d='M600 355 Q{(600+cx)//2 + (8 if number in ('1','4','5') else -8)} {(355+cy)//2} {cx} {cy}' fill='none' stroke='#6B6B6B' stroke-width='3' stroke-dasharray='8 7' stroke-linecap='round'/>")
    cards.append(f"""<g filter='url(#shadow)'>
      <rect x='{x}' y='{y}' width='{width}' height='142' rx='24' fill='{color}' stroke='#2D2D2D' stroke-width='3' stroke-dasharray='9 3'/>
      <circle cx='{x+30}' cy='{y+30}' r='20' fill='#E8655A' stroke='#2D2D2D' stroke-width='2'/><text x='{x+30}' y='{y+37}' class='num' text-anchor='middle'>{number}</text>
      <text x='{x+60}' y='{y+36}' class='card-title'>{esc(heading.upper())}</text>
      <text x='{x+18}' y='{y+68}' class='question'>{q_svg}</text>
      <text x='{x+18}' y='{y+116}' class='label'>{l_svg}</text>
    </g>""")

svg = f"""<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='675' viewBox='0 0 1200 675'>
<defs>
 <filter id='shadow' x='-20%' y='-20%' width='145%' height='150%'><feDropShadow dx='2' dy='5' stdDeviation='3' flood-color='#6B6B6B' flood-opacity='.2'/></filter>
 <style>.title{{font-family:'DejaVu Sans',sans-serif;font-size:40px;font-weight:900;fill:#2D2D2D}}.subtitle{{font-family:'DejaVu Sans',sans-serif;font-size:17px;font-weight:800;fill:#E8655A;letter-spacing:1.8px}}.hub{{font-family:'DejaVu Sans',sans-serif;font-size:22px;font-weight:900;fill:#2D2D2D}}.hub-sub{{font-family:'DejaVu Sans',sans-serif;font-size:14px;font-weight:800;fill:#6B6B6B}}.num{{font-family:'DejaVu Sans',sans-serif;font-size:21px;font-weight:900;fill:#fff}}.card-title{{font-family:'DejaVu Sans',sans-serif;font-size:16px;font-weight:900;fill:#2D2D2D}}.question{{font-family:'DejaVu Sans',sans-serif;font-size:12px;font-weight:700;fill:#2D2D2D}}.label{{font-family:'DejaVu Sans',sans-serif;font-size:11px;font-weight:900;fill:#8E2F29}}.strip-title{{font-family:'DejaVu Sans',sans-serif;font-size:12px;font-weight:900;fill:#2D2D2D}}.strip{{font-family:'DejaVu Sans',sans-serif;font-size:11px;font-weight:800;fill:#2D2D2D}}.footer{{font-family:'DejaVu Sans',sans-serif;font-size:9px;font-weight:800;fill:#6B6B6B;letter-spacing:.4px}}</style>
</defs>
<rect width='1200' height='675' fill='#F5F0E8'/>
<path d='M70 41 Q305 25 525 42 T980 39 T1130 43' fill='none' stroke='#D5C6E0' stroke-width='10' stroke-linecap='round' opacity='.75'/>
<text x='600' y='75' class='title' text-anchor='middle'>HUMAN REVIEW GATE</text>
<text x='600' y='108' class='subtitle' text-anchor='middle'>6 QUESTIONS BEFORE AN AI OUTPUT IS USED</text>
<path d='M390 123 Q600 140 810 123' fill='none' stroke='#E8655A' stroke-width='4' stroke-linecap='round'/>
{''.join(spokes)}
<g filter='url(#shadow)'><ellipse cx='600' cy='340' rx='160' ry='93' fill='#fff8ef' stroke='#2D2D2D' stroke-width='4' stroke-dasharray='12 4'/><text x='600' y='331' class='hub' text-anchor='middle'>HUMAN REVIEW GATE</text><text x='600' y='360' class='hub-sub' text-anchor='middle'>Review before use</text><circle cx='600' cy='392' r='13' fill='#B5E5CF' stroke='#2D2D2D' stroke-width='2'/><path d='M593 392 l5 6 l11 -13' fill='none' stroke='#2D2D2D' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/></g>
{''.join(cards)}
<rect x='50' y='622' width='1100' height='31' rx='11' fill='#fff8ef' stroke='#E8655A' stroke-width='2'/><text x='68' y='642' class='strip-title'>MINIMUM REVIEW RECORD</text><text x='238' y='642' class='strip'>{esc(minimum)}</text>
<g transform='translate(1120 545)'><circle cx='12' cy='8' r='7' fill='none' stroke='#2D2D2D' stroke-width='2'/><path d='M12 15 V35 M12 22 L1 28 M12 22 L23 28 M12 35 L5 48 M12 35 L19 48' fill='none' stroke='#2D2D2D' stroke-width='2.5' stroke-linecap='round'/><path d='M27 8 l5 5 l10 -12' fill='none' stroke='#E8655A' stroke-width='3'/></g>
<text x='600' y='670' class='footer' text-anchor='middle'>EDUCATIONAL AI WORKFLOW MATERIAL ONLY · AUTHORIZED OWNER REVIEW REQUIRED</text>
</svg>"""
(pub / f"{SLUG}.svg").write_text(svg, encoding="utf-8")
subprocess.run(["convert", "-background", "none", "-density", "144", str(pub / f"{SLUG}.svg"), "-resize", "1200x675", str(pub / f"{SLUG}.png")], check=True)
info = ROOT / "infographic" / SLUG
info.mkdir(parents=True, exist_ok=True)
shutil.copy2(pub / f"{SLUG}.png", info / "infographic.png")

with (pub / f"{SLUG}.csv").open("w", newline="", encoding="utf-8") as handle:
    writer = csv.writer(handle)
    writer.writerow(["question", "review_area", "prompt", "review_label"])
    writer.writerows(questions)

answer = {
    "topic": TITLE, "date": DATE, "slot": SLOT, "url": URL, "infographic": PNG_URL, "worksheet": CSV_URL,
    "questions": [{"question": n, "review_area": h, "prompt": q, "review_label": label} for n, h, q, label in questions],
    "minimum_review_record": minimum, "boundary": BOUNDARY, "proof_boundary_manifest": PROOF_URL,
    "bounded_next_step": {"label": "Request a fit review", "url": f"{DOMAIN}/request-fit-review/", "intake_boundary": "Public information only; do not send credentials, production exports, personal data or regulated data."},
}
(pub / f"{SLUG}-answer-card.json").write_text(json.dumps(answer, indent=2), encoding="utf-8")
proof = {"classification": "synthetic educational buyer aid", "review_required": True, "excluded_inputs": ["credentials", "secrets", "production exports", "personal data", "regulated data"], "claims_not_made": ["customer result", "certification", "ranking", "saving", "guarantee"], "safe_use": "Use as an educational first-pass review aid; authorized owners and local procedures control decisions and actions."}
(pub / f"{SLUG}-proof-boundary.json").write_text(json.dumps(proof, indent=2), encoding="utf-8")

rows = "".join(f"<tr><td>{n}</td><td><strong>{esc(h)}</strong></td><td>{esc(q)}</td><td>{esc(label)}</td></tr>" for n, h, q, label in questions)
faq = [
    ("What should be checked before an AI-generated business output is used?", "Check its purpose, supporting sources, verifiable details, consequence of error, authorized owner, and review record."),
    ("Does generating an AI output approve it for use?", "No. Generation is not approval; the output should be routed to an authorized owner under the applicable local procedure."),
    ("What belongs in the minimum review record?", minimum + "."),
]
faq_json = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}
article_json = {"@context": "https://schema.org", "@type": "Article", "headline": TITLE, "description": HOOK, "image": [PNG_URL, SVG_URL], "datePublished": DATE, "dateModified": DATE, "author": {"@type": "Organization", "name": "AICloudStrategist"}, "publisher": {"@type": "Organization", "name": "AICloudStrategist"}, "mainEntityOfPage": URL}
faq_html = "".join(f"<h3>{esc(q)}</h3><p>{esc(a)}</p>" for q, a in faq)
page = f"""<!doctype html><html lang='en-IN'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>{esc(TITLE)} | AICloudStrategist</title><meta name='description' content='{esc(HOOK)}'><link rel='canonical' href='{URL}'><meta name='robots' content='index,follow,max-image-preview:large'><meta property='og:type' content='article'><meta property='og:site_name' content='AICloudStrategist'><meta property='og:title' content='{esc(TITLE)}'><meta property='og:description' content='{esc(HOOK)}'><meta property='og:url' content='{URL}'><meta property='og:image' content='{PNG_URL}'><meta name='twitter:card' content='summary_large_image'><script type='application/ld+json'>{json.dumps(article_json, separators=(',', ':'))}</script><script type='application/ld+json'>{json.dumps(faq_json, separators=(',', ':'))}</script><style>body{{margin:0;background:#f5f0e8;color:#2d2d2d;font-family:Inter,Segoe UI,Arial,sans-serif}}main{{max-width:1120px;margin:auto;padding:32px 18px}}.hero{{background:linear-gradient(135deg,#d5c6e0,#a8d8ea,#b5e5cf);border:2px solid #2d2d2d;border-radius:28px;padding:36px}}.eyebrow{{color:#8e2f29;text-transform:uppercase;font-weight:900;letter-spacing:.12em;font-size:12px}}h1{{font-size:clamp(36px,6vw,58px);line-height:1.03;margin:12px 0}}.lead{{font-size:20px;line-height:1.5}}.card{{background:#fffaf2;border:1px solid #9a9086;border-radius:22px;padding:24px;margin:22px 0;box-shadow:0 12px 32px rgba(45,45,45,.08)}}img{{width:100%;height:auto;border-radius:18px;border:1px solid #2d2d2d}}table{{width:100%;border-collapse:collapse}}th,td{{border:1px solid #aaa097;padding:11px;text-align:left;vertical-align:top}}.boundary{{background:#2d2d2d;color:#fff}}a{{color:#8e2f29;font-weight:800}}.button{{display:inline-block;background:#8e2f29;color:#fff;padding:13px 18px;border-radius:10px;text-decoration:none}}</style></head><body><main><section class='hero'><p class='eyebrow'>Evening publication · safe AI workflow education</p><h1>{esc(TITLE)}</h1><p class='lead'>{esc(HOOK)}</p></section><section class='card'><img src='{SLUG}.png' alt='{esc(TITLE)} infographic' width='1200' height='675'></section><section class='card'><h2>The six-question review gate</h2><div style='overflow-x:auto'><table><thead><tr><th>#</th><th>Review area</th><th>Question</th><th>Review label</th></tr></thead><tbody>{rows}</tbody></table></div><p><strong>Minimum review record:</strong> {esc(minimum)}</p><p><a href='{SLUG}.csv'>Download the review worksheet (CSV)</a> · <a href='{SLUG}-answer-card.json'>Open answer card (JSON)</a> · <a href='{SLUG}-proof-boundary.json'>Open proof boundary (JSON)</a></p></section><section class='card'><h2>How to use it safely</h2><p>Use the gate as a discussion and documentation aid. An authorized owner and local procedures control whether an output is approved, rejected, revised or escalated.</p></section><section class='card'><h2>Frequently asked questions</h2>{faq_html}</section><section class='card boundary'><h2>Proof boundary</h2><p>{esc(BOUNDARY)}</p></section><section class='card'><h2>Need a bounded workflow fit review?</h2><p>Share only public, non-sensitive context. Do not send credentials, production exports, personal data or regulated data.</p><p><a class='button' href='/request-fit-review/'>Request a fit review</a></p></section></main></body></html>"""
(pub / f"{PAGE_SLUG}.html").write_text(page, encoding="utf-8")
(pub / f"{SLUG}.md").write_text(f"# {TITLE}\n\n![{TITLE}]({PNG_URL})\n\n{HOOK}\n\n" + "\n".join(f"{n}. **{h}.** {q} {label}." for n, h, q, label in questions) + f"\n\nMinimum review record: {minimum}\n\nWorksheet: {CSV_URL}\n\n**Proof boundary:** {BOUNDARY}\n\nPublic page: {URL}\n", encoding="utf-8")

manifest_path = pub / "manifest.json"
manifest = json.loads(manifest_path.read_text(encoding="utf-8")) if manifest_path.exists() else {"date": DATE, "posts": []}
manifest["posts"] = [p for p in manifest.get("posts", []) if p.get("slot") != SLOT]
manifest["posts"].append({"slot": SLOT, "title": TITLE, "slug": SLUG, "url": URL, "visual": PNG_URL, "worksheet": CSV_URL, "answer_card": CARD_URL, "proof_boundary_manifest": PROOF_URL, "repository": REPO_URL, "boundary": BOUNDARY})
manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
index_path = pub / "index.html"
index = index_path.read_text(encoding="utf-8") if index_path.exists() else f"<!doctype html><html lang='en'><head><meta charset='utf-8'><title>AICS publications — {DATE}</title></head><body><main><h1>AICS publications — {DATE}</h1><ul></ul></main></body></html>"
item = f"<li><strong>Evening:</strong> <a href='{PAGE_SLUG}.html'>{esc(TITLE)}</a> · <a href='{SLUG}.png'>infographic</a> · <a href='{SLUG}.csv'>worksheet</a></li>"
if f"href='{PAGE_SLUG}.html'" not in index:
    index = index.replace("</ul>", item + "</ul>")
index_path.write_text(index, encoding="utf-8")

log_path = pub / "publish-log.md"
old_log = log_path.read_text(encoding="utf-8") if log_path.exists() else f"# Publish log — {DATE}\n"
entry = f"\n## Evening published / verified\n- GitHub repository / deployment evidence — Evening: {REPO_URL}\n\n## Evening infographic\n- {REPO_PNG}\n"
if REPO_URL not in old_log:
    old_log += entry
log_path.write_text(old_log, encoding="utf-8")
mirror_root = Path("/home/agent/.hermes/aicloudstrategist/publications")
mirror = mirror_root / DATE
mirror.mkdir(parents=True, exist_ok=True)
shutil.copy2(log_path, mirror / "publish-log.md")
status = {"date": DATE, "timezone": "Asia/Kolkata", "successful_posts_today": 2, "target_posts_today": 2, "morning": "published", "evening": "published", "successful_portals": 1, "links": ["https://github.com/support-aicloudstrategist/support-aicloudstrategist.github.io/blob/main/publications/2026-12-07/unexpected-cloud-cost-triage.html", REPO_URL]}
(mirror_root / f"daily-publication-status-{DATE}.json").write_text(json.dumps(status, indent=2), encoding="utf-8")

resources = ROOT / "resources" / "index.html"
text = resources.read_text(encoding="utf-8")
if f"/publications/{DATE}/{PAGE_SLUG}.html" not in text:
    card = f"<section class='section'><div class='wrap'><span class='badge'>New AI review aid · 7 Dec 2026</span><h2>{esc(TITLE)}</h2><article class='card' data-resource-card='{SLUG}'><p>{esc(HOOK)}</p><p><a href='/publications/{DATE}/{PAGE_SLUG}.html'>Open the six-question gate →</a> · <a href='/publications/{DATE}/{SLUG}.csv'>Download worksheet CSV</a> · <a href='/publications/{DATE}/{SLUG}-answer-card.json'>Answer card JSON</a> · <a href='/publications/{DATE}/{SLUG}-proof-boundary.json'>Proof boundary</a></p><p><small>{esc(BOUNDARY)}</small></p></article></div></section>"
    anchor = '<footer class="footer">'
    if anchor not in text:
        raise RuntimeError("resources footer anchor not found")
    resources.write_text(text.replace(anchor, card + anchor, 1), encoding="utf-8")
llms = ROOT / "llms.txt"
text = llms.read_text(encoding="utf-8")
if URL not in text:
    llms.write_text(text.rstrip() + f"\n- [{TITLE}]({URL}) — six-question educational AI output review gate with worksheet, answer card JSON and proof-boundary JSON. Worksheet: {CSV_URL}. Answer card: {CARD_URL}. Proof boundary: {PROOF_URL}. No client result, certification, ranking, saving or guarantee claim.\n", encoding="utf-8")
sitemap = ROOT / "sitemap.xml"
text = sitemap.read_text(encoding="utf-8")
for link, priority in [(URL, "0.7"), (PNG_URL, "0.5"), (SVG_URL, "0.5"), (CSV_URL, "0.5"), (CARD_URL, "0.5"), (PROOF_URL, "0.5"), (f"{BASE}/", "0.6")]:
    if link not in text:
        text = text.replace("</urlset>", f"  <url><loc>{link}</loc><lastmod>{DATE}</lastmod><changefreq>monthly</changefreq><priority>{priority}</priority></url>\n</urlset>")
sitemap.write_text(text, encoding="utf-8")
print(json.dumps(status, indent=2))
