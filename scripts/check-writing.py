#!/usr/bin/env python3
"""Style checks for every word we wrote (site content, UI strings, and the source guide).

- Zero em dashes (U+2014) and zero en dashes (U+2013) anywhere, including quotes and passages.
- No banned words or patterns in our own prose (quotes and source passages are verbatim, so only
  the dash rule applies to them).
- Readability: Flesch-Kincaid grade per page (target 8 to 9) and a list of the hardest paragraphs.

Usage: .venv/bin/python scripts/check-writing.py [extra files to scan, e.g. the guide .md]
Exit code 1 on any dash or banned word.
"""
import json
import re
import sys
from pathlib import Path

import textstat

ROOT = Path(__file__).resolve().parent.parent
BANNED = [
    r"\bdelv(e|es|ed|ing)\b", r"\btapestr(y|ies)\b", r"\btestament\b", r"\brich history\b", r"\bintricate\b",
    r"\bnavigat(e|es|ed|ing)\b", r"\brealms?\b", r"\blandscapes?\b", r"\bpivotal\b", r"\bcrucial\b",
    r"\bmultifaceted\b", r"\bvibrant\b", r"\bembark(s|ed|ing)?\b", r"\bit'?s important to note\b",
    r"\bin conclusion\b", r"\bnot just\b[^.]{0,80}\bbut\b", r"\bnot only\b[^.]{0,80}\bbut also\b",
]
UNVEIL = re.compile(r"\bunveil", re.I)
VEIL_CONTEXT = re.compile(r"veil|paranji|paranja|hujum|chachvon|yashmak", re.I)
DASH = re.compile("[–—]")

problems = []
review = []  # 'unveil' is allowed only literally (removing a veil): listed for a human to confirm
prose = []  # (where, text) for readability


def check_prose(where, text):
    if DASH.search(text):
        problems.append(f"DASH  {where}: {text[:90]}")
    for pat in BANNED:
        m = re.search(pat, text, re.I)
        if m:
            problems.append(f"WORD  {where}: '{m.group(0)}' in: {text[:90]}")
    if UNVEIL.search(text):
        review.append(f"{where}: {text[:100]}")
    if re.match(r"^[^.!]{0,120}\?", text.strip()):
        problems.append(f"QUESTION OPENER  {where}: {text[:90]}")


def check_verbatim(where, text):
    if DASH.search(text):
        problems.append(f"DASH (verbatim)  {where}: {text[:90]}")


C = ROOT / "content"
claims = json.loads((C / "claims.json").read_text())
pages = json.loads((C / "pages.json").read_text())
quotes = json.loads((C / "quotes.json").read_text())
sources = json.loads((C / "sources.json").read_text())

for c in claims:
    check_prose(c["id"], c["text"])
    prose.append((c["page"], c["id"], c["text"]))
    for cite in c["cites"]:
        check_verbatim(f"{c['id']} passage", cite["passage"])
for p in pages:
    for s in p["sections"]:
        for key in ("title", "dateline", "content_note", "intro"):
            if s.get(key):
                check_prose(f"{p['id']}/{s['id']}.{key}", s[key])
        for b in s["blocks"]:
            if b["type"] == "plain":
                check_prose(f"{p['id']}/{s['id']} plain", b["text"])
                prose.append((p["id"], f"{p['id']}/{s['id']}", b["text"]))
            for key in ("theme", "thenLabel", "nowLabel", "verdict", "name", "role"):
                if b.get(key):
                    check_prose(f"{p['id']}/{s['id']}.{key}", b[key])
    if p.get("description"):
        check_prose(f"{p['id']}.description", p["description"])
for q in quotes:
    check_verbatim(f"quote {q['id']}", q["text"])
    check_prose(f"quote {q['id']} speaker", q["speaker"] + " " + q.get("speaker_role", ""))
for s in sources:
    check_verbatim(f"source {s['id']} MLA", s["mla"])
img = C / "images.json"
if img.exists():
    for i in json.loads(img.read_text()):
        for key in ("alt", "caption"):
            check_prose(f"image {i['id']}.{key}", i.get(key, ""))

# UI strings in components and pages (JSX text and string literals)
for f in list((ROOT / "app").rglob("*.tsx")) + list((ROOT / "components").rglob("*.tsx")) + [ROOT / "lib" / "site.ts", ROOT / "lib" / "countries.ts"]:
    src = f.read_text()
    if DASH.search(src):
        problems.append(f"DASH  {f.relative_to(ROOT)}")
    for pat in BANNED:
        m = re.search(pat, src, re.I)
        if m:
            problems.append(f"WORD  {f.relative_to(ROOT)}: '{m.group(0)}'")

for extra in sys.argv[1:]:
    t = Path(extra).read_text()
    for i, line in enumerate(t.splitlines(), 1):
        if DASH.search(line):
            problems.append(f"DASH  {extra}:{i}: {line[:90]}")
        for pat in BANNED:
            m = re.search(pat, line, re.I)
            # verbatim material (passages, direct quotes, the quote index table) is exempt from word rules
            if m and not line.lstrip().startswith((">", "|")) and "Direct quote:" not in line:
                problems.append(f"WORD  {extra}:{i}: '{m.group(0)}'")

# Readability
by_page = {}
for page, cid, text in prose:
    by_page.setdefault(page, []).append(text)
print("Readability (Flesch-Kincaid grade, target 8 to 9):")
for page, texts in by_page.items():
    joined = " ".join(texts)
    print(f"  {page:10s} grade {textstat.flesch_kincaid_grade(joined):5.1f}   reading ease {textstat.flesch_reading_ease(joined):5.1f}   ({len(texts)} blocks)")
allt = " ".join(t for _, _, t in prose)
print(f"  {'ALL':10s} grade {textstat.flesch_kincaid_grade(allt):5.1f}   reading ease {textstat.flesch_reading_ease(allt):5.1f}")
hard = sorted(((textstat.flesch_kincaid_grade(t), cid, t) for _, cid, t in prose if len(t.split()) > 25), reverse=True)[:8]
print("Hardest paragraphs:")
for g, cid, t in hard:
    print(f"  {g:5.1f}  {cid}: {t[:100]}")

if review:
    print(f"\n'unveil' appears {len(review)} time(s); confirm each is literal (about veils):")
    for r in review:
        print("  " + r)
if problems:
    print(f"\n{len(problems)} problem(s):")
    for p in problems:
        print("  " + p)
    sys.exit(1)
print("\nNo dashes and no banned words.")
