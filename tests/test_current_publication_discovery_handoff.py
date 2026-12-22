import json
from pathlib import Path
from xml.etree import ElementTree


ROOT = Path(__file__).resolve().parents[1]
PUB = ROOT / "publications/2026-12-22/ai-automation-decision-log.html"


def test_current_publication_has_bounded_scope_handoff_and_truth_boundary():
    html = PUB.read_text(encoding="utf-8")
    assert "request-fit-review/?source=ai-automation-decision-log" in html
    assert "pricing/?source=ai-automation-decision-log#fixed-scope-diagnostics" in html
    assert "does not need credentials or confidential files" in html
    assert "No customer outcome, certification, ranking, saving, or guarantee is claimed" in html


def test_current_publication_is_in_machine_discovery_surfaces():
    llms = (ROOT / "llms.txt").read_text(encoding="utf-8")
    sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
    assert "/publications/2026-12-22/" in llms
    assert "ai-automation-decision-log.html" in llms
    assert "request-fit-review/?source=ai-automation-decision-log" in llms
    assert "ai-automation-decision-log.html" in sitemap
    assert "ai-automation-decision-log.svg" in sitemap
    assert "ai-automation-decision-log-answer-card.json" in sitemap
    ElementTree.fromstring(sitemap)


def test_current_publication_index_exposes_canonical_and_answer_card():
    index = (ROOT / "publications/2026-12-22/index.html").read_text(encoding="utf-8")
    assert "canonical" in index
    assert "https://aicloudstrategist.com/publications/2026-12-22/" in index
    assert "ai-automation-decision-log.png" in index
    assert "ai-automation-decision-log.svg" in index
    assert "ai-automation-decision-log-answer-card.json" in index


def test_edge_index_matches_static_publication_asset_handoff():
    middleware = (ROOT / "functions/_middleware.ts").read_text(encoding="utf-8")
    for asset in ("ai-automation-decision-log.png", "ai-automation-decision-log.svg", "ai-automation-decision-log-answer-card.json"):
        assert asset in middleware


def test_llms_exposes_current_publication_visual_assets():
    llms = (ROOT / "llms.txt").read_text(encoding="utf-8")
    assert "ai-automation-decision-log.png" in llms
    assert "ai-automation-decision-log.svg" in llms


def test_current_publication_answer_card_is_bounded_and_discoverable():
    card_path = ROOT / "publications/2026-12-22/ai-automation-decision-log-answer-card.json"
    card = json.loads(card_path.read_text(encoding="utf-8"))
    assert card["fields"] == ["request", "source", "recommendation", "review", "decision", "outcome"]
    assert card["next_step_url"].endswith("source=ai-automation-decision-log")
    assert "#fixed-scope-diagnostics" in card["pricing_context"]
    assert "No customer outcome" in card["proof_boundary"]
    assert card_path.name in (ROOT / "llms.txt").read_text(encoding="utf-8")