from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def test_resources_hub_features_current_publication_and_commercial_handoff():
    html = (ROOT / "resources/index.html").read_text(encoding="utf-8")
    assert "data-featured-publication='ai-automation-decision-log'" in html
    assert "/publications/2026-12-22/ai-automation-decision-log.html" in html
    assert "/publications/2026-12-22/ai-automation-decision-log.svg" in html
    assert "/publications/2026-12-22/ai-automation-decision-log-answer-card.json" in html
    assert "/request-fit-review/?source=ai-automation-decision-log" in html
    assert "/pricing/?source=ai-automation-decision-log#fixed-scope-diagnostics" in html
    assert "No customer outcome, certification, ranking, saving or guarantee is claimed" in html