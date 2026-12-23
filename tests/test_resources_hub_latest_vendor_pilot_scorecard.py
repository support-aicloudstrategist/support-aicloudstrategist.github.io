from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def test_resources_hub_features_latest_vendor_pilot_scorecard():
    html = (ROOT / "resources" / "index.html").read_text(encoding="utf-8")

    assert "data-featured-publication='ai-vendor-pilot-scorecard'" in html
    assert "/publications/2026-12-23/ai-vendor-pilot-scorecard.html" in html
    assert "/publications/2026-12-23/ai-vendor-pilot-scorecard-answer-card.json" in html
    assert "/request-fit-review/?source=ai-vendor-pilot-scorecard-resources" in html
    assert "/pricing/?source=ai-vendor-pilot-scorecard-resources#fixed-scope-diagnostics" in html
    assert "not customer outcome" in html