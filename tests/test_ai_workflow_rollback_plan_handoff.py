from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def test_rollback_publication_has_bounded_commercial_handoff():
    page = (ROOT / "publications/2026-12-18/ai-workflow-rollback-plan.html").read_text(encoding="utf-8")
    llms = (ROOT / "llms.txt").read_text(encoding="utf-8")
    sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
    fit = "https://aicloudstrategist.com/request-fit-review/?source=ai-workflow-rollback-plan"
    pricing = "https://aicloudstrategist.com/pricing/?source=ai-workflow-rollback-plan#fixed-scope-diagnostics"
    answer_card = ROOT / "publications/2026-12-18/ai-workflow-rollback-plan-answer-card.json"
    assert fit in page and pricing in page
    assert fit in llms and pricing in llms
    assert "https://aicloudstrategist.com/publications/2026-12-18/ai-workflow-rollback-plan.png" in sitemap
    assert "https://aicloudstrategist.com/publications/2026-12-18/ai-workflow-rollback-plan.svg" in sitemap
    assert answer_card.name in page
    assert answer_card.exists()
    assert "https://aicloudstrategist.com/publications/2026-12-18/ai-workflow-rollback-plan-answer-card.json" in llms
    assert "https://aicloudstrategist.com/publications/2026-12-18/ai-workflow-rollback-plan-answer-card.json" in sitemap
    assert "credentials or confidential files" in page
    assert "No customer result, certification, ranking, savings, ROI or guarantee claim" in llms