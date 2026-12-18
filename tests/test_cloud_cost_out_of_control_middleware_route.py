from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MIDDLEWARE = (ROOT / "functions" / "_middleware.ts").read_text(encoding="utf-8")


def test_current_cloud_cost_owner_path_is_allowed_and_sitemapped_by_edge_middleware():
    route = "/resources/cloud-cost-out-of-control-owner-path"
    assert f'"{route}"' in MIDDLEWARE
    assert f'{{ loc: "{route}/", lastmod: "2026-12-18" }}' in MIDDLEWARE
    legacy_block = MIDDLEWARE.split("const legacyRedirects", 1)[1].split(
        "const legacyPrefixRedirects", 1
    )[0]
    assert f'"{route}"' not in legacy_block