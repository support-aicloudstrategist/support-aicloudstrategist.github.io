from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def test_whatsapp_owner_path_edge_route_and_freshness_are_current():
    middleware = (ROOT / "functions/_middleware.ts").read_text(encoding="utf-8")
    route = "/resources/whatsapp-lead-follow-up-owner-path"
    assert f'  "{route}",' in middleware
    assert f'{{ loc: "{route}/", lastmod: "2026-12-18" }}' in middleware