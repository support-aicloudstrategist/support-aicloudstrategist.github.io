import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
RESOURCE = ROOT / "resources" / "cloud-cost-out-of-control-owner-path"


def test_cloud_cost_owner_path_has_bounded_pricing_handoff():
    html = (RESOURCE / "index.html").read_text(encoding="utf-8")
    card = json.loads((RESOURCE / "cloud-cost-out-of-control-answer-card.json").read_text(encoding="utf-8"))
    assert "/pricing/?source=cloud-cost-out-of-control-owner-path#fixed-scope-diagnostics" in html
    assert card["pricing_context"] == "https://aicloudstrategist.com/pricing/?source=cloud-cost-out-of-control-owner-path#fixed-scope-diagnostics"
    assert "published fixed-scope diagnostic boundary" in card["next_step"]
    assert "No client result, saving" in html
    assert "No customer savings" in card["proof_boundary"]


def test_llms_entry_preserves_pricing_context_and_boundary():
    llms = (ROOT / "llms.txt").read_text(encoding="utf-8")
    entry = next(line for line in llms.splitlines() if "cloud-cost-out-of-control-owner-path/" in line)
    assert "https://aicloudstrategist.com/pricing/?source=cloud-cost-out-of-control-owner-path#fixed-scope-diagnostics" in entry
    assert "no customer savings, ROI, compliance, ranking or guarantee claim" in entry