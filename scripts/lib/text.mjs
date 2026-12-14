// Shared text helpers for build-content and verify-quotes.
// Matching normalizes ONLY whitespace and curly vs. straight quote marks.
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = fileURLToPath(new URL("../../", import.meta.url));
export const SRC_DIR = join(ROOT, "research", "sources");

const QUOTE_MAP = { "‘": "'", "’": "'", "‚": "'", "‛": "'", "′": "'", "“": '"', "”": '"', "„": '"', "‟": '"', "″": '"' };
export function norm(s) {
  return s.replace(/[‘’‚‛′“”„‟″]/g, (c) => QUOTE_MAP[c]).replace(/\s+/g, " ").trim();
}

const cache = new Map();
/** Parse a saved source into blocks with page / heading / paragraph positions (mirrors scripts/locate.py). */
export function loadSource(id) {
  if (cache.has(id)) return cache.get(id);
  const file = join(SRC_DIR, `${id}.txt`);
  if (!existsSync(file)) {
    cache.set(id, null);
    return null;
  }
  const text = readFileSync(file, "utf8");
  const blocks = text.split(/\n\s*\n/);
  let page = null;
  let heading = null;
  let paraInSection = 0;
  let paraTotal = 0;
  const info = [];
  const parts = [];
  let pos = 0;
  const pageText = new Map();
  for (const b of blocks) {
    let bs = b.trim();
    if (!bs) continue;
    const m = bs.match(/^=== PDF PAGE (\d+) ===/);
    if (m) {
      page = Number(m[1]);
      bs = bs.slice(m[0].length).trim();
      pageText.set(page, bs);
      if (!bs) continue;
    }
    if (bs.startsWith("#")) {
      heading = bs.replace(/^#+/, "").trim();
      paraInSection = 0;
    } else {
      paraInSection += 1;
      paraTotal += 1;
    }
    const nb = norm(bs);
    info.push({ pos, page, heading, paraInSection, paraTotal });
    parts.push(nb);
    pos += nb.length + 1;
  }
  const src = { full: parts.join(" "), info, pageText };
  cache.set(id, src);
  return src;
}

/** Find a passage. Returns null if the source is missing, {found:false} if absent. */
export function locate(id, passage) {
  const src = loadSource(id);
  if (!src) return null;
  const target = norm(passage);
  const at = src.full.indexOf(target);
  if (at < 0) return { found: false };
  let count = 0;
  for (let i = src.full.indexOf(target); i >= 0; i = src.full.indexOf(target, i + 1)) count++;
  let cur = src.info[0];
  for (const r of src.info) {
    if (r.pos <= at) cur = r;
    else break;
  }
  let end = cur;
  for (const r of src.info) if (r.pos <= at + target.length - 1) end = r;
  return { found: true, matches: count, pdf_page: cur.page, pdf_page_end: end.page, heading: cur.heading, paragraph_in_section: cur.paraInSection };
}

export const DASHES = /[–—]/;
