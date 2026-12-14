#!/usr/bin/env python3
"""Find an exact passage in a saved source and report where it is.

Usage:
  .venv/bin/python scripts/locate.py <source_id> "<exact passage>"

Matching normalizes only whitespace and curly vs. straight quotes, the same rules
scripts/verify-quotes.mjs uses. Prints JSON: found, match count, PDF page,
nearest heading and paragraph number (web pages), and a little context.
Exit code 1 when the passage is not found.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "research" / "sources"
QUOTES = str.maketrans({"‘": "'", "’": "'", "‚": "'", "‛": "'", "′": "'",
                        "“": '"', "”": '"', "„": '"', "‟": '"', "″": '"'})


def norm(s: str) -> str:
    return re.sub(r"\s+", " ", s.translate(QUOTES)).strip()


def locate(sid: str, passage: str):
    text = (SRC / f"{sid}.txt").read_text(encoding="utf-8")
    # Build normalized text while remembering where each original line starts.
    blocks = re.split(r"\n\s*\n", text)
    page = None
    heading = None
    para_in_section = 0
    para_total = 0
    joined = []
    info = []  # (start offset in joined, page, heading, para_in_section, para_total)
    pos = 0
    for b in blocks:
        bs = b.strip()
        if not bs:
            continue
        m = re.match(r"=== PDF PAGE (\d+) ===", bs)
        if m:
            page = int(m.group(1))
            bs = bs[m.end():].strip()
            if not bs:
                continue
        if bs.startswith("#"):
            heading = bs.lstrip("#").strip()
            para_in_section = 0
        else:
            para_in_section += 1
            para_total += 1
        nb = norm(bs)
        info.append((pos, page, heading, para_in_section, para_total))
        joined.append(nb)
        pos += len(nb) + 1
    full = " ".join(joined)
    target = norm(passage)
    hits = [m.start() for m in re.finditer(re.escape(target), full)]
    if not hits:
        return {"found": False, "id": sid}
    start = hits[0]
    cur = info[0]
    for rec in info:
        if rec[0] <= start:
            cur = rec
        else:
            break
    end_rec = cur
    for rec in info:
        if rec[0] <= start + len(target) - 1:
            end_rec = rec
    return {
        "found": True,
        "id": sid,
        "matches": len(hits),
        "pdf_page": cur[1],
        "pdf_page_end": end_rec[1],
        "heading": cur[2],
        "paragraph_in_section": cur[3],
        "paragraph_overall": cur[4],
        "spans_blocks": end_rec is not cur,
        "context": full[max(0, start - 120): start + len(target) + 120],
    }


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    r = locate(sys.argv[1], sys.argv[2])
    print(json.dumps(r, indent=2, ensure_ascii=False))
    sys.exit(0 if r["found"] else 1)
