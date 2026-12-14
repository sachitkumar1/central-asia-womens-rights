#!/usr/bin/env python3
"""Fetch a source and save a plain-text copy for citation and quote checks.

Usage:
  .venv/bin/python scripts/fetch_source.py <source_id> <url> [--browser]

Writes:
  research/raw/<id>.pdf|.html      the original bytes
  research/sources/<id>.txt        extracted text
      PDFs: each page starts with a line "=== PDF PAGE N ==="
      HTML: Markdown-ish text, headings start with "#", paragraphs separated by blank lines
  research/sources/<id>.meta.json  url, final url, content type, fetched time, page count

--browser renders the page with headless Chromium (for sites that block plain HTTP clients).
"""
import json
import re
import sys
import unicodedata
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "research" / "raw"
SRC = ROOT / "research" / "sources"
UA = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/130.0 Safari/537.36"
)
INVISIBLE = dict.fromkeys(map(ord, "­​‌‍﻿"), None)


def clean(text: str) -> str:
    text = unicodedata.normalize("NFKC", text).translate(INVISIBLE)
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r"[ \t ]+", " ", text)
    return text


def fetch_http(url: str):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*", "Accept-Language": "en"})
    with urllib.request.urlopen(req, timeout=90) as r:
        return r.read(), r.headers.get("Content-Type", ""), r.geturl()


def fetch_browser(url: str):
    from playwright.sync_api import sync_playwright

    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(user_agent=UA)
        resp = pg.goto(url, wait_until="domcontentloaded", timeout=90000)
        pg.wait_for_timeout(3000)
        ctype = resp.headers.get("content-type", "") if resp else ""
        if "pdf" in ctype:
            body = resp.body()
        else:
            body = pg.content().encode("utf-8")
        final = pg.url
        b.close()
    return body, ctype, final


def pdf_to_text(path: Path):
    from pypdf import PdfReader

    reader = PdfReader(str(path))
    parts = []
    for i, page in enumerate(reader.pages, start=1):
        try:
            t = page.extract_text() or ""
        except Exception as e:  # keep going, but record the failure in the text
            t = f"[text extraction failed on this page: {e}]"
        parts.append(f"=== PDF PAGE {i} ===\n{clean(t).strip()}\n")
    return "\n".join(parts), len(reader.pages)


def html_to_text(html: str, url: str) -> str:
    import trafilatura

    md = trafilatura.extract(
        html,
        url=url,
        output_format="markdown",
        include_comments=False,
        include_tables=True,
        include_links=False,
        favor_recall=True,
    )
    if not md:
        from bs4 import BeautifulSoup

        md = BeautifulSoup(html, "lxml").get_text("\n")
    lines = [ln.strip() for ln in clean(md).split("\n")]
    blocks = [ln for ln in lines if ln]
    return "\n\n".join(blocks) + "\n"


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    use_browser = "--browser" in sys.argv
    if len(args) != 2:
        sys.exit(__doc__)
    sid, url = args
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", sid):
        sys.exit("source id must be lowercase letters, digits and hyphens")
    RAW.mkdir(parents=True, exist_ok=True)
    SRC.mkdir(parents=True, exist_ok=True)
    body, ctype, final = (fetch_browser if use_browser else fetch_http)(url)
    is_pdf = "pdf" in ctype.lower() or body[:5] == b"%PDF-"
    meta = {
        "id": sid,
        "url": url,
        "final_url": final,
        "content_type": ctype,
        "fetched_utc": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "via": "browser" if use_browser else "http",
    }
    if is_pdf:
        raw = RAW / f"{sid}.pdf"
        raw.write_bytes(body)
        text, n = pdf_to_text(raw)
        meta.update(kind="pdf", pdf_pages=n)
    else:
        raw = RAW / f"{sid}.html"
        raw.write_bytes(body)
        text = html_to_text(body.decode("utf-8", errors="replace"), final)
        meta.update(kind="html")
    (SRC / f"{sid}.txt").write_text(text, encoding="utf-8")
    (SRC / f"{sid}.meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    words = len(text.split())
    print(json.dumps({**meta, "words": words}))
    if words < 150:
        print("WARNING: very little text extracted; the site may block bots or need --browser", file=sys.stderr)


if __name__ == "__main__":
    main()
