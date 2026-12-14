#!/usr/bin/env python3
"""Screenshot pages at several widths and scroll stops (used for design review).

Usage: .venv/bin/python scripts/shoot.py <base_url> <out_dir> <path> [<path> ...]
       [--widths 390,768,1440] [--stops 6] [--full] [--reduced]
Scrolls with the mouse wheel in small steps so scroll-linked animation runs.
"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

args = [a for a in sys.argv[1:] if not a.startswith("--")]
opts = {a.split("=")[0]: (a.split("=")[1] if "=" in a else True) for a in sys.argv[1:] if a.startswith("--")}
base, out, paths = args[0].rstrip("/"), Path(args[1]), args[2:]
widths = [int(w) for w in str(opts.get("--widths", "390,768,1440")).split(",")]
stops = int(opts.get("--stops", 6))
out.mkdir(parents=True, exist_ok=True)
errors = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for w in widths:
        h = 844 if w < 500 else (1024 if w < 1000 else 900)
        ctx = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=1,
                            reduced_motion="reduce" if "--reduced" in opts else "no-preference")
        for path in paths:
            pg = ctx.new_page()
            pg.on("console", lambda m: errors.append(f"{path} {w}: {m.text}") if m.type == "error" else None)
            pg.on("pageerror", lambda e: errors.append(f"{path} {w}: PAGEERROR {e}"))
            pg.goto(base + path, wait_until="networkidle", timeout=120000)
            pg.wait_for_timeout(1200)
            slug = (path.strip("/") or "home").replace("/", "_")
            if "--full" in opts:
                pg.screenshot(path=str(out / f"{slug}-{w}-full.png"), full_page=True)
            else:
                total = pg.evaluate("document.documentElement.scrollHeight")
                cur = 0
                for i in range(stops):
                    target = int((total - h) * i / max(stops - 1, 1))
                    while cur < target:
                        step = min(240, target - cur)
                        pg.mouse.wheel(0, step)
                        cur += step
                        pg.wait_for_timeout(40)
                    pg.wait_for_timeout(1100)
                    pg.screenshot(path=str(out / f"{slug}-{w}-{i:02d}.png"))
            pg.close()
        ctx.close()
    b.close()
print("\n".join(errors[:40]) if errors else "no console errors")
