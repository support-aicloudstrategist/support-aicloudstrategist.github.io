from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
HUB = (ROOT / "resources/index.html").read_text(encoding="utf-8")


def test_resources_hub_features_latest_readiness_scorecard_without_outcome_claims():
    assert "Latest trust and workflow aids · 22 Dec 2026" in HUB
    assert "data-featured-publication='north-america-pilot-readiness-scorecard'" in HUB
    assert "/resources/north-america-healthtech-ai-trust-finops-submission-gate/north-america-healthtech-ai-pilot-readiness-scorecard.json" in HUB
    assert "0 READY, 3 INVESTIGATE, 3 HOLD" in HUB
    assert "no external action permitted" in HUB