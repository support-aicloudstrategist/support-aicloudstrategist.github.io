#!/usr/bin/env python3
"""Verify that the public AICS discovery surfaces are reachable and current.

This is an availability/propagation check only. It does not infer traffic,
rankings, leads, customers, conversions, savings, or revenue.
"""
from __future__ import annotations

import argparse
import json
import sys
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


@dataclass
class Check:
    url: str
    expected_status: int
    status: int | None
    bytes_sampled: int
    required_markers: list[str]
    missing_markers: list[str]
    error: str | None

    @property
    def ok(self) -> bool:
        return (
            self.error is None
            and self.status == self.expected_status
            and not self.missing_markers
        )


def fetch(url: str, markers: list[str], timeout: float) -> Check:
    try:
        request = Request(url, headers={"User-Agent": "AICS-public-smoke/1.0"})
        with urlopen(request, timeout=timeout) as response:
            body = response.read()
            status = response.status
        text = body.decode("utf-8", errors="replace")
        return Check(
            url=url,
            expected_status=200,
            status=status,
            bytes_sampled=len(body),
            required_markers=markers,
            missing_markers=[marker for marker in markers if marker not in text],
            error=None,
        )
    except HTTPError as exc:
        return Check(url, 200, exc.code, 0, markers, markers, f"HTTP {exc.code}")
    except (URLError, TimeoutError, OSError) as exc:
        return Check(url, 200, None, 0, markers, markers, str(exc))


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="https://aicloudstrategist.com")
    parser.add_argument("--timeout", type=float, default=20.0)
    args = parser.parse_args()
    base = args.base.rstrip("/")
    checks = [
        (f"{base}/", ["AICloudStrategist", "Latest buyer paths"]),
        (f"{base}/resources/", ["Latest buyer paths", "India IVF"]),
        (f"{base}/sitemap.xml", ["<urlset", "https://aicloudstrategist.com/"]),
        (f"{base}/llms.txt", ["Independent production AI readiness", "manual-work-taking-too-long"]),
    ]
    results = [fetch(url, markers, args.timeout) for url, markers in checks]
    payload = {
        "checked_at_utc": datetime.now(timezone.utc).isoformat(),
        "base": base,
        "scope": "public availability and marker propagation only",
        "ok": all(result.ok for result in results),
        "checks": [asdict(result) | {"ok": result.ok} for result in results],
    }
    print(json.dumps(payload, indent=2, sort_keys=True))
    return 0 if payload["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
