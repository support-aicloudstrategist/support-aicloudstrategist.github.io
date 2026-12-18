import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / "resources/clinic-not-getting-patients-owner-path/index.html"
CARD = ROOT / "resources/clinic-not-getting-patients-owner-path/clinic-enquiry-owner-path-answer-card.json"
PRICING = "/pricing/?source=clinic-not-getting-patients-owner-path#fixed-scope-diagnostics"


def test_clinic_owner_path_exposes_source_tagged_pricing_handoff():
    html = PAGE.read_text(encoding="utf-8")
    llms = (ROOT / "llms.txt").read_text(encoding="utf-8")
    assert PRICING in html
    assert "scope/pricing:" in llms
    assert "https://aicloudstrategist.com" + PRICING in llms


def test_clinic_owner_path_answer_card_keeps_pricing_boundary():
    card = json.loads(CARD.read_text(encoding="utf-8"))
    assert card["pricing_context"] == "https://aicloudstrategist.com" + PRICING
    assert "Synthetic, no-patient-data" in card["proof_boundary"]
    assert "revenue evidence" in card["proof_boundary"]