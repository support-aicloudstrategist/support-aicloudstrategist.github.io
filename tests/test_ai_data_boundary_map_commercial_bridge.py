from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / "publications/2026-12-17/ai-data-boundary-map.html"
LLMS = ROOT / "llms.txt"


def test_boundary_map_has_bounded_commercial_handoff():
    html = PAGE.read_text()
    assert "source=ai-data-boundary-map" in html
    assert "request-fit-review" in html
    assert "pricing" in html
    assert "Suitability and scope are confirmed before any paid work" in html
    assert "do not send credentials" in html


def test_boundary_map_machine_discovery_has_same_routes_and_boundary():
    text = LLMS.read_text()
    assert "ai-data-boundary-map.html" in text
    assert "request-fit-review/?source=ai-data-boundary-map" in text
    assert "pricing/?source=ai-data-boundary-map" in text
    assert "no customer outcome, certification, ranking, saving or guarantee claim" in text