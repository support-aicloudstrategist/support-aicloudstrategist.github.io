from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
DATE = "2026-12-07"
SLUG = "cloud-bill-spike-triage"
PAGE_SLUG = "unexpected-cloud-cost-triage"
TITLE = "Cloud Bill Spike Triage: 5 Checks Before You Act"


def test_morning_publication_assets_and_truth_boundary():
    pub = ROOT / "publications" / DATE
    for name in [f"{PAGE_SLUG}.html", f"{SLUG}.png", f"{SLUG}.svg", f"{SLUG}.csv", f"{SLUG}-answer-card.json", f"{SLUG}-proof-boundary.json", f"{SLUG}.md", "manifest.json", "index.html", "publish-log.md"]:
        assert (pub / name).exists(), name
    assert (pub / f"{SLUG}.png").stat().st_size > 20_000
    page = (pub / f"{PAGE_SLUG}.html").read_text(encoding="utf-8")
    assert TITLE in page
    assert "Educational cloud cost-operations material only" in page
    assert '"@type":"FAQPage"' in page
    boundary = json.loads((pub / f"{SLUG}-proof-boundary.json").read_text(encoding="utf-8"))
    assert boundary["classification"] == "synthetic educational buyer aid"
    assert boundary["review_required"] is True
    assert "credentials" in boundary["excluded_inputs"]
    assert "customer result" in boundary["claims_not_made"]


def test_exactly_one_morning_post_and_infographic_workflow():
    pub = ROOT / "publications" / DATE
    manifest = json.loads((pub / "manifest.json").read_text(encoding="utf-8"))
    assert len(manifest["posts"]) == 1
    assert manifest["posts"][0]["slot"] == "morning"
    info = ROOT / "infographic" / SLUG
    for rel in ["source-cloud-bill-spike-triage.md", "analysis.md", "structured-content.md", "prompts/infographic.md", "infographic.png"]:
        assert (info / rel).exists(), rel


def test_discovery_and_daily_status():
    resources = (ROOT / "resources/index.html").read_text(encoding="utf-8")
    llms = (ROOT / "llms.txt").read_text(encoding="utf-8")
    sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
    assert f"/resources/{SLUG}/" in resources
    assert f"/resources/{SLUG}/" in llms
    assert f"/resources/{SLUG}/" in sitemap
    assert f"/publications/{DATE}/{SLUG}.png" in sitemap
    status_path = Path("/home/agent/.hermes/aicloudstrategist/publications") / f"daily-publication-status-{DATE}.json"
    status = json.loads(status_path.read_text(encoding="utf-8"))
    assert status["successful_posts_today"] == 1
    assert status["morning"] == "published"
    assert status["evening"] == "not yet due"
    assert status["successful_portals"] == 1
