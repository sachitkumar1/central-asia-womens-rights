#!/usr/bin/env python3
"""Turn saved World Bank API responses into chart data and citable source records.

Reads research/sources/wb-<CODE>.json (data) and wb-meta-<CODE>.json (indicator notes).
Writes content/data/indicators.json, research/notes/data.json, and a plain-text copy of each
indicator's definition at research/sources/wb-<code>.txt (so definitions can be quote-checked).
"""
import json
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "research" / "sources"
IND = {
    "SG.GEN.PARL.ZS": ("parliament", "Seats held by women in national parliament", "% of seats"),
    "SL.TLF.CACT.FE.ZS": ("lfp-f", "Women in the labor force", "% of women 15+"),
    "SL.TLF.CACT.MA.ZS": ("lfp-m", "Men in the labor force", "% of men 15+"),
    "SE.SEC.ENRR.FE": ("sec-f", "Girls' secondary school enrollment", "% gross"),
    "SE.TER.ENRR.FE": ("ter-f", "Women's tertiary enrollment", "% gross"),
    "SE.TER.ENRR.MA": ("ter-m", "Men's tertiary enrollment", "% gross"),
}
# MLA titles (title case) and short in-text forms for each series
MLA_TITLE = {
    "SG.GEN.PARL.ZS": ("Proportion of Seats Held by Women in National Parliaments (%)", "\"Proportion of Seats Held by Women\""),
    "SL.TLF.CACT.FE.ZS": ("Labor Force Participation Rate, Female (% of Female Population Ages 15+) (Modeled ILO Estimate)", "\"Labor Force Participation Rate, Female\""),
    "SL.TLF.CACT.MA.ZS": ("Labor Force Participation Rate, Male (% of Male Population Ages 15+) (Modeled ILO Estimate)", "\"Labor Force Participation Rate, Male\""),
    "SE.SEC.ENRR.FE": ("School Enrollment, Secondary, Female (% Gross)", "\"School Enrollment, Secondary, Female\""),
    "SE.TER.ENRR.FE": ("School Enrollment, Tertiary, Female (% Gross)", "\"School Enrollment, Tertiary, Female\""),
    "SE.TER.ENRR.MA": ("School Enrollment, Tertiary, Male (% Gross)", "\"School Enrollment, Tertiary, Male\""),
}
LOC = "KZ-KG-TJ-TM-UZ"
out, sources, facts = [], [], []
for code, (key, label, unit) in IND.items():
    data = json.loads((SRC / f"wb-{code}.json").read_text())
    meta = json.loads((SRC / f"wb-meta-{code}.json").read_text())[1][0]
    values = {}
    for r in data[1]:
        if r["value"] is None:
            continue
        values.setdefault(r["countryiso3code"], []).append([int(r["date"]), round(r["value"], 1)])
    for v in values.values():
        v.sort()
    sid = f"wb-{key}"
    url = f"https://data.worldbank.org/indicator/{code}?locations={LOC}"
    org = meta["sourceOrganization"].split(", uri:")[0].strip()
    out.append({"code": code, "key": key, "label": label, "wb_name": meta["name"], "unit": unit,
                "source_id": sid, "underlying_source": org, "lastupdated": data[0].get("lastupdated"),
                "values": values})
    # the plain-text copy used to check the definition passage
    (SRC / f"{sid}.txt").write_text(f"# {meta['name']}\n\n{meta['sourceNote']}\n\nSource: {meta['sourceOrganization']}\n", encoding="utf-8")
    fetched = datetime.fromtimestamp((SRC / f"wb-{code}.json").stat().st_mtime).isoformat(timespec="seconds")
    (SRC / f"{sid}.meta.json").write_text(json.dumps({"id": sid, "url": url, "api": f"https://api.worldbank.org/v2/country/KAZ;KGZ;TJK;TKM;UZB/indicator/{code}?format=json", "fetched_utc": fetched, "kind": "data"}, indent=2))
    sources.append({"id": sid, "kind": "data", "title": MLA_TITLE[code][0], "intext": MLA_TITLE[code][1], "authors": [], "org": "World Bank",
                    "container": "World Development Indicators", "publisher": "World Bank",
                    "date": (data[0].get("lastupdated") or "")[:10], "type": "data", "url": url,
                    "notes": f"World Bank series {code}; underlying data: {org}."})
    first = meta["sourceNote"].split(". ")[0].rstrip(".") + "."
    facts.append({"id": f"{sid}-def", "era": "today", "topic": "data", "date": None,
                  "claim": f"Definition of {meta['name']}", "source_id": sid, "passage": first,
                  "pdf_page": None, "printed_page": None, "section": meta["name"], "paragraph": "1"})
(ROOT / "content" / "data").mkdir(parents=True, exist_ok=True)
(ROOT / "content" / "data" / "indicators.json").write_text(json.dumps({"indicators": out}, indent=1) + "\n")
(ROOT / "research" / "notes" / "data.json").write_text(json.dumps({"country": "data", "sources": sources, "facts": facts, "quotes": []}, indent=1, ensure_ascii=False) + "\n")
print("indicators:", [(o["key"], {k: len(v) for k, v in o["values"].items()}) for o in out])
for f in facts:
    print(f["id"], "|", f["passage"])
