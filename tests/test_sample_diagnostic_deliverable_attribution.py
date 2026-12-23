from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def test_sample_diagnostic_deliverable_preserves_source_attribution_for_revenue_handoff():
    html = (ROOT / "resources/sample-diagnostic-deliverable/index.html").read_text(encoding="utf-8")
    assert html.count("/request-fit-review/?source=sample-diagnostic-deliverable-") == 3
    assert "/pricing/?source=sample-diagnostic-deliverable-hero" in html
    assert "Synthetic data, real structure" in html
    assert "No savings-share" in html


def test_ai_meeting_action_gate_preserves_source_attribution_across_handoff_surfaces():
    resource = (ROOT / "resources/ai-meeting-action-gate/index.html").read_text(encoding="utf-8")
    homepage = (ROOT / "index.html").read_text(encoding="utf-8")
    publication = (ROOT / "publications/2026-12-09/ai-meeting-action-gate.html").read_text(encoding="utf-8")
    assert resource.count("/request-fit-review/?source=ai-meeting-action-gate") == 2
    assert "/pricing/?source=ai-meeting-action-gate" in resource
    assert "/request-fit-review/?source=ai-meeting-action-gate-homepage" in homepage
    assert "/pricing/?source=ai-meeting-action-gate-homepage" in homepage
    assert "/request-fit-review/?source=ai-meeting-action-gate-publication&package=ai-workflow-fit-check" in publication
    assert "/pricing/?source=ai-meeting-action-gate-publication#fixed-scope-diagnostics" in publication