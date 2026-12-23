from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def test_homepage_features_current_decision_log_and_bounded_commercial_handoff():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    assert 'aria-labelledby="decision-log-title"' in html
    assert "/publications/2026-12-22/ai-automation-decision-log.html" in html
    assert "/publications/2026-12-22/ai-automation-decision-log.svg" in html
    assert "/publications/2026-12-22/ai-automation-decision-log-answer-card.json" in html
    assert "/publications/2026-12-22/ai-automation-decision-log-source-card.json" in html
    assert "/request-fit-review/?source=ai-automation-decision-log-homepage" in html
    assert "/pricing/?source=ai-automation-decision-log-homepage#fixed-scope-diagnostics" in html
    assert "no customer outcome, certification, ranking, savings, ROI, revenue or guarantee is claimed" in html