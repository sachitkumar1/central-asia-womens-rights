#!/usr/bin/env python3
"""Contact sheet of screenshots: sheet.py <out.png> <width> <cols> <files...>"""
import sys
from PIL import Image
out, w, cols, files = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
ims = [Image.open(f) for f in files]
ims = [im.resize((w, int(im.height * w / im.width))) for im in ims]
h = max(i.height for i in ims); rows = (len(ims) + cols - 1) // cols
S = Image.new("RGB", (cols * w + (cols - 1) * 8, rows * h + (rows - 1) * 8), "white")
for k, im in enumerate(ims):
    S.paste(im, ((k % cols) * (w + 8), (k // cols) * (h + 8)))
S.save(out)
