from pathlib import Path


MIDDLEWARE = (Path(__file__).resolve().parents[1] / "functions" / "_middleware.ts").read_text(
    encoding="utf-8"
)

CURRENT_RESOURCE_ROUTES = (
    "/resources/europe-healthtech-ai-trust-finops-readiness-map",
    "/resources/missed-patient-calls-owner-path",
    "/resources/whatsapp-lead-follow-up-owner-path",
)


def test_current_resource_routes_are_not_legacy_redirects():
    """A live resource must not be shadowed by a redirect to the homepage."""
    for route in CURRENT_RESOURCE_ROUTES:
        assert f'["{route}", "/"]' not in MIDDLEWARE


def test_current_resource_routes_are_indexable():
    for route in CURRENT_RESOURCE_ROUTES:
        assert f'  "{route}",' in MIDDLEWARE


def test_latest_rollback_answer_card_is_in_edge_sitemap():
    assert (
        '{ loc: "/publications/2026-12-18/ai-workflow-rollback-plan-answer-card.json", '
        'lastmod: "2026-12-18" }'
    ) in MIDDLEWARE


def test_current_publication_hub_has_edge_fallback_and_sitemap_entry():
    route = "/publications/2026-12-22/"
    assert f'  "{route}",' in MIDDLEWARE
    assert f'  {{ loc: "{route}", lastmod: "2026-12-22" }}' in MIDDLEWARE
    assert f'if (pathname === "{route}")' in MIDDLEWARE or f'if (pathname === "{route[:-1]}" || pathname === "{route}")' in MIDDLEWARE
    assert 'X-AICS-Publication-Index": "middleware-2"' in MIDDLEWARE


def test_latest_vendor_pilot_publication_hub_has_edge_fallback_and_sitemap_entry():
    route = "/publications/2026-12-23/"
    assert f'  "{route}",' in MIDDLEWARE
    assert f'  {{ loc: "{route}", lastmod: "2026-12-23" }}' in MIDDLEWARE
    assert f'if (pathname === "{route}")' in MIDDLEWARE or f'if (pathname === "{route[:-1]}" || pathname === "{route}")' in MIDDLEWARE
    assert 'X-AICS-Publication-Index": "middleware-3"' in MIDDLEWARE
    assert 'pathname === "/publications/2026-12-23" || pathname === "/publications/2026-12-23/"' in MIDDLEWARE


def test_missed_calls_owner_path_and_assets_are_in_edge_sitemap():
    routes = (
        "/resources/missed-patient-calls-owner-path/",
        "/resources/missed-patient-calls-owner-path/missed-patient-calls-owner-path-answer-card.json",
        "/resources/missed-patient-calls-owner-path/missed-patient-calls-next-move-comparison-card.json",
        "/resources/missed-patient-calls-owner-path/missed-patient-calls-evidence-checklist.json",
        "/resources/missed-patient-calls-owner-path/missed-patient-calls-owner-path.svg",
    )
    for route in routes:
        assert f'{{ loc: "{route}", lastmod: "2026-12-' in MIDDLEWARE