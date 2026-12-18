import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
CARD = ROOT / "resources/india-dpdp-clinic-lab-owner-path/india-clinic-dpdp-consideration-card.json"


def test_india_consideration_card_has_run_scoped_source_register():
    card = json.loads(CARD.read_text(encoding="utf-8"))
    sources = {source["name"]: source for source in card["sources_checked"]}

    assert card["reviewed"] == "2026-12-18"
    meity = sources["Ministry of Electronics and Information Technology — Data Protection Framework"]
    assert "Ministry of Electronics and Information Technology" in meity["name"]
    assert "Access denied in this run" in meity["observed"]
    assert "Phreesia — Patient Intake" in sources
    assert "Vanta — Healthcare" in sources
    assert "context only" in sources["Vanta — Healthcare"]["observed"]
    assert "not AICS proof" in sources["Phreesia — Patient Intake"]["observed"]


def test_india_owner_path_exposes_four_bounded_faq_answers():
    page = ROOT / "resources/india-dpdp-clinic-lab-owner-path/index.html"
    html = page.read_text(encoding="utf-8")
    blocks = re.findall(r'<script type="application/ld\+json">(.*?)</script>', html)
    graphs = [json.loads(block) for block in blocks]
    faq = next(item for graph in graphs for item in graph["@graph"] if item["@type"] == "FAQPage")
    questions = {item["name"]: item["acceptedAnswer"]["text"] for item in faq["mainEntity"]}

    assert len(questions) == 4
    assert "How should we compare clinic software and AI automation roles?" in questions
    assert "does not rank vendors" in questions["How should we compare clinic software and AI automation roles?"]


def test_india_owner_path_is_registered_as_a_public_edge_route():
    middleware = (ROOT / "functions/_middleware.ts").read_text(encoding="utf-8")
    route = "/resources/india-dpdp-clinic-lab-owner-path"
    assert f'  "{route}",' in middleware
    assert f'{{ loc: "{route}/", lastmod: "2026-12-18" }}' in middleware


def test_india_owner_path_has_bounded_pricing_handoff():
    page = ROOT / "resources/india-dpdp-clinic-lab-owner-path/index.html"
    html = page.read_text(encoding="utf-8")
    assert '/pricing/?source=india-dpdp-clinic-lab-owner-path' in html
    assert "published pricing" in html

    llms = (ROOT / "llms.txt").read_text(encoding="utf-8")
    assert 'https://aicloudstrategist.com/pricing/?source=india-dpdp-clinic-lab-owner-path' in llms
