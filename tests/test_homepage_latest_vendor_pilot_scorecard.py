from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def test_homepage_features_latest_vendor_pilot_scorecard_with_commercial_handoff():
    homepage = (ROOT / "index.html").read_text(encoding="utf-8")
    for marker in (
        'id="vendor-pilot-scorecard-title"',
        "/publications/2026-12-23/ai-vendor-pilot-scorecard.html",
        "/publications/2026-12-23/ai-vendor-pilot-scorecard.svg",
        "/publications/2026-12-23/ai-vendor-pilot-scorecard-answer-card.json",
        "/request-fit-review/?source=ai-vendor-pilot-scorecard-homepage",
        "/pricing/?source=ai-vendor-pilot-scorecard-homepage#fixed-scope-diagnostics",
        "no customer outcome, certification, ranking, savings, ROI, revenue or guarantee",
    ):
        assert marker in homepage