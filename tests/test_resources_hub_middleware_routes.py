from pathlib import Path
import re


ROOT = Path(__file__).resolve().parents[1]


def test_resources_hub_direct_pages_are_registered_at_the_edge():
    hub = (ROOT / "resources/index.html").read_text(encoding="utf-8")
    middleware = (ROOT / "functions/_middleware.ts").read_text(encoding="utf-8")
    pages = sorted(
        {
            href
            for href in re.findall(r'href=["\'](/resources/[^"\'#?]+)', hub)
            if href.endswith("/")
        }
    )
    missing = [page for page in pages if f'  "{page.rstrip("/")}",' not in middleware]
    assert missing == []