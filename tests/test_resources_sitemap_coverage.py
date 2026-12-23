from pathlib import Path
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://aicloudstrategist.com"
MIDDLEWARE = ROOT / "functions" / "_middleware.ts"
ROBOTS_RE = re.compile(r'<meta[^>]+name=["\']robots["\'][^>]+content=["\']([^"\']+)["\']', re.I)


def sitemap_locs():
    sitemap = ROOT / "sitemap.xml"
    tree = ET.parse(sitemap)
    ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    return {loc.text for loc in tree.findall(".//sm:loc", ns)}


def is_noindex(page: Path) -> bool:
    source = page.read_text(encoding="utf-8", errors="ignore")
    robots = ROBOTS_RE.search(source)
    return bool(robots and "noindex" in robots.group(1).lower())


def test_direct_resource_pages_are_discoverable_in_sitemap():
    locs = sitemap_locs()

    missing = []
    for page in sorted((ROOT / "resources").glob("*/index.html")):
        if is_noindex(page):
            continue
        url = f"{BASE}/resources/{page.parent.name}/"
        if url not in locs:
            missing.append(url)

    assert missing == []


def test_sitemap_uses_current_canonical_host():
    locs = sitemap_locs()
    assert locs
    assert all(isinstance(url, str) and (url.startswith(f"{BASE}/") or url == BASE) for url in locs)


def test_sitemap_has_no_duplicate_url_entries():
    sitemap = ROOT / "sitemap.xml"
    tree = ET.parse(sitemap)
    ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    entries = [loc.text for loc in tree.findall(".//sm:loc", ns)]
    assert len(entries) == len(set(entries))


def test_current_missed_calls_resource_is_not_shadowed_by_legacy_redirect():
    source = MIDDLEWARE.read_text(encoding="utf-8")
    assert '["/resources/missed-patient-calls-owner-path/", "/"]' not in source
