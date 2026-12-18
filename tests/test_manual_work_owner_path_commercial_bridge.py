import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PAGE = (ROOT / "resources/manual-work-taking-too-long-owner-path/index.html").read_text(encoding="utf-8")
CARD = json.loads((ROOT / "resources/manual-work-taking-too-long-owner-path/manual-work-taking-too-long-answer-card.json").read_text(encoding="utf-8"))


def test_manual_work_owner_path_routes_to_source_tagged_fit_review_and_pricing():
    assert "/request-fit-review/?source=manual-work-owner-path" in PAGE
    assert "/pricing/?source=manual-work-owner-path" in PAGE


def test_manual_work_answer_card_exposes_bounded_commercial_route():
    assert CARD["commercial_route"] == "https://aicloudstrategist.com/pricing/?source=manual-work-owner-path"
    assert "suitability, scope and written fee" in CARD["commercial_boundary"]
    assert "savings" in CARD["commercial_boundary"]