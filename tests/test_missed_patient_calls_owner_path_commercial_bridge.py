from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def test_missed_patient_calls_owner_path_preserves_source_attribution_for_commercial_handoff():
    html = (ROOT / "resources/missed-patient-calls-owner-path/index.html").read_text(encoding="utf-8")
    assert html.count("/request-fit-review/?source=missed-patient-calls-owner-path") == 2
    assert "/request-fit-review/?source=missed-patient-calls-owner-path-hero" in html
    assert "/pricing/?source=missed-patient-calls-owner-path" in html
    assert 'href="missed-patient-calls-evidence-checklist.json"' in html
    assert '"dateModified":"2026-12-23"' in html
    assert "synthetic" in html.lower()
    assert "no patient data" in html.lower()
