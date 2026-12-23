from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def test_sample_diagnostic_deliverable_preserves_source_attribution_for_revenue_handoff():
    html = (ROOT / "resources/sample-diagnostic-deliverable/index.html").read_text(encoding="utf-8")
    assert html.count("/request-fit-review/?source=sample-diagnostic-deliverable-") == 3
    assert "/pricing/?source=sample-diagnostic-deliverable-hero" in html
    assert "Synthetic data, real structure" in html
    assert "No savings-share" in html