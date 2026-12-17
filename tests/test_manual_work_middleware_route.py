from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MIDDLEWARE = (ROOT / "functions" / "_middleware.ts").read_text(encoding="utf-8")


def test_current_manual_work_owner_path_is_allowed_by_edge_middleware():
    route = "/resources/manual-work-taking-too-long-owner-path"
    assert f'"{route}"' in MIDDLEWARE
    legacy_block = MIDDLEWARE.split("const legacyRedirects", 1)[1].split(
        "const legacyPrefixRedirects", 1
    )[0]
    assert f'"{route}"' not in legacy_block