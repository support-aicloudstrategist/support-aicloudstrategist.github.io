from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
HUB = (ROOT / "resources/index.html").read_text(encoding="utf-8")


def test_resources_hub_features_latest_readiness_scorecard_without_outcome_claims():
    assert "Latest trust and workflow aids · 22 Dec 2026" in HUB
    assert "data-featured-publication='north-america-pilot-readiness-scorecard'" in HUB
    assert "/resources/north-america-healthtech-ai-trust-finops-submission-gate/north-america-healthtech-ai-pilot-readiness-scorecard.json" in HUB
    assert "0 READY, 3 INVESTIGATE, 3 HOLD" in HUB
    assert "no external action permitted" in HUB


def test_submission_gate_freshness_matches_scorecard_release():
    page = (ROOT / "resources/north-america-healthtech-ai-trust-finops-submission-gate/index.html").read_text(encoding="utf-8")
    middleware = (ROOT / "functions/_middleware.ts").read_text(encoding="utf-8")
    sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
    assert 'dateModified":"2026-12-22"' in page
    assert "reviewed 2026-12-22" in page
    assert 'north-america-healthtech-ai-trust-finops-submission-gate/", lastmod: "2026-12-22"' in middleware
    assert "north-america-healthtech-ai-trust-finops-submission-gate/</loc><lastmod>2026-12-22</lastmod>" in sitemap