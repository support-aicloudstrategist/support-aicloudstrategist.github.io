import json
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