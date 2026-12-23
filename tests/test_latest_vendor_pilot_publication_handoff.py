import json
from pathlib import Path
import xml.etree.ElementTree as ET


ROOT = Path(__file__).resolve().parents[1]


def test_latest_vendor_pilot_publication_handoff_is_complete():
    index = (ROOT / "publications/2026-12-23/index.html").read_text(encoding="utf-8")
    page = (ROOT / "publications/2026-12-23/ai-vendor-pilot-scorecard.html").read_text(encoding="utf-8")
    llms = (ROOT / "llms.txt").read_text(encoding="utf-8")
    middleware = (ROOT / "functions/_middleware.ts").read_text(encoding="utf-8")
    sitemap = ET.parse(ROOT / "sitemap.xml")
    card_path = ROOT / "publications/2026-12-23/ai-vendor-pilot-scorecard-answer-card.json"
    card = json.loads(card_path.read_text(encoding="utf-8"))

    marker = "ai-vendor-pilot-scorecard-answer-card.json"
    assert marker in index
    assert marker in llms
    assert marker in middleware
    assert "/request-fit-review/?source=ai-vendor-pilot-scorecard" in page
    assert "/pricing/?source=ai-vendor-pilot-scorecard#fixed-scope-diagnostics" in page
    assert "ai-vendor-pilot-scorecard-publication-index" in index
    assert "ai-vendor-pilot-scorecard-publication-index" in middleware
    urls = {element.text for element in sitemap.findall("{*}url/{*}loc")}
    assert "https://aicloudstrategist.com/publications/2026-12-23/" in urls
    assert "https://aicloudstrategist.com/publications/2026-12-23/ai-vendor-pilot-scorecard.html" in urls
    assert "https://aicloudstrategist.com/publications/2026-12-23/ai-vendor-pilot-scorecard.png" in urls
    assert "https://aicloudstrategist.com/publications/2026-12-23/ai-vendor-pilot-scorecard.svg" in urls
    assert "https://aicloudstrategist.com/publications/2026-12-23/ai-vendor-pilot-scorecard-answer-card.json" in urls
    assert len(card["checks"]) == 6
    assert card["reviewed"] == "2026-12-23"
    assert "No customer outcome" in card["proof_boundary"]
