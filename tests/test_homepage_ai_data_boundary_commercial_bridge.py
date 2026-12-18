from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / "index.html"


def test_homepage_boundary_map_has_attributed_commercial_routes():
    html = INDEX.read_text(encoding="utf-8")
    assert html.count("ai-data-boundary-map-homepage") == 2
    assert "/request-fit-review/?source=ai-data-boundary-map-homepage" in html
    assert "/pricing/?source=ai-data-boundary-map-homepage" in html
    assert "Scope one workflow" in html
    assert "See diagnostic pricing" in html