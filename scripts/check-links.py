#!/usr/bin/env python3
"""Check every source URL, archive URL and deep link used on the site.

- Source and archive URLs: HTTP status with a browser-like client. 401/403/429/503 from a live
  site are reported as "blocks automated clients", not as broken links.
- PDF deep links (#page=N): the PDF URL must load.
- Web deep links (#:~:text=start,end): the live page is opened in headless Chromium and the start
  and end phrases must both appear, in order, in the rendered text. That is what a browser needs
  to highlight the passage.

Writes research/link-report.json and prints a summary. Usage: .venv/bin/python scripts/check-links.py
"""
import json
import re
import ssl
import urllib.parse
import urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"
BLOCKING = {401, 403, 405, 429, 503, 999}

sources = json.loads((ROOT / "content" / "sources.json").read_text())
claims = json.loads((ROOT / "content" / "claims.json").read_text())
quotes = json.loads((ROOT / "content" / "quotes.json").read_text())


def status(url):
    # curl follows redirects and handles TLS setups that Python's client rejects (e.g. archive.org)
    import subprocess
    r = subprocess.run(["curl", "-s", "-L", "-o", "/dev/null", "-w", "%{http_code}", "--max-time", "45", "-A", UA, url], capture_output=True, text=True)
    code = r.stdout.strip()
    return int(code) if code.isdigit() and code != "000" else "no response (timed out)"


def verdict(code):
    if isinstance(code, int) and 200 <= code < 400:
        return "ok"
    if isinstance(code, int) and code in BLOCKING:
        return "blocks automated clients"
    return "broken"


def norm(s):
    s = re.sub("[‘’‚‛′]", "'", s)
    s = re.sub("[“”„‟″]", '"', s)
    return re.sub(r"\s+", " ", s).strip().lower()


urls = sorted({s["url"] for s in sources if s["url"]} | {s["archive_url"] for s in sources if s.get("archive_url")})
with ThreadPoolExecutor(8) as ex:
    codes = dict(zip(urls, ex.map(status, urls)))

links = {}
for c in claims:
    for cite in c["cites"]:
        if cite.get("deep_link"):
            links.setdefault(cite["deep_link"], set()).add(c["id"])
for q in quotes:
    if q.get("deep_link"):
        links.setdefault(q["deep_link"], set()).add(f"quote {q['id']}")

by_page = {}
for link in links:
    base, _, frag = link.partition("#")
    if frag.startswith(":~:text="):
        by_page.setdefault(base, []).append(link)

fragment_checks = {}
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(user_agent=UA)
    for base, lks in by_page.items():
        pg = ctx.new_page()
        text, err = None, ""
        try:
            pg.goto(base, wait_until="domcontentloaded", timeout=60000)
            pg.wait_for_timeout(2500)
            text = norm(pg.evaluate("document.body ? document.body.innerText : ''"))
        except Exception as e:
            err = str(e)[:80]
        for link in lks:
            parts = [urllib.parse.unquote(x) for x in link.split("#:~:text=", 1)[1].split(",")]
            if text is None:
                fragment_checks[link] = f"page did not load ({err})"
            elif len(text) < 400:
                fragment_checks[link] = "page returned little text (likely a bot check)"
            else:
                start = text.find(norm(parts[0]))
                ok = start >= 0 and (len(parts) == 1 or text.find(norm(parts[-1]), start) >= 0)
                fragment_checks[link] = "matches" if ok else "NO MATCH on live page"
        pg.close()
    b.close()

report = {
    "urls": {u: {"status": codes[u], "verdict": verdict(codes[u])} for u in urls},
    "fragments": fragment_checks,
    "pdf_links": sorted(l for l in links if "#page=" in l),
}
(ROOT / "research" / "link-report.json").write_text(json.dumps(report, indent=1))

print("URLs:", dict(Counter(v["verdict"] for v in report["urls"].values())))
for u, v in report["urls"].items():
    if v["verdict"] != "ok":
        print(f"  {v['verdict']:28s} {v['status']}  {u}")
print("Text-fragment deep links:", dict(Counter(fragment_checks.values())))
for l, v in fragment_checks.items():
    if v != "matches":
        print(f"  {v}: {l[:160]}")
print("PDF page links:", len(report["pdf_links"]))
