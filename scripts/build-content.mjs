#!/usr/bin/env node
// Builds the site's single source of truth from research notes and authored prose.
//
// Inputs:  research/notes/*.json        (sources, quotes, facts with verbatim passages)
//          research/sources/<id>.*      (saved source text + meta, used for locators and access dates)
//          content/authoring/*.json     (page prose; every text block lists the fact ids it rests on)
//          content/authoring/mla-overrides.json (optional hand-corrected MLA entries)
// Outputs: content/sources.json, quotes.json, claims.json, pages.json, images.json, archive-cache.json
//
// Usage: node scripts/build-content.mjs [--archive]   (--archive looks up Wayback snapshots for new URLs)
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { ROOT, SRC_DIR, locate, norm, DASHES } from "./lib/text.mjs";

const NOTES = join(ROOT, "research", "notes");
const AUTH = join(ROOT, "content", "authoring");
const OUT = join(ROOT, "content");
const PAGE_ORDER = ["home", "kz", "kg", "tj", "tm", "uz", "compare", "sources", "about"];
const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const errors = [];
const warn = [];

// ---------- load research ----------
const sources = new Map();
const alias = new Map(); // duplicate source id -> canonical id
const facts = new Map();
const quotes = new Map();
for (const f of readdirSync(NOTES).filter((f) => f.endsWith(".json") && f !== "images.json")) {
  const d = readJson(join(NOTES, f));
  for (const s of d.sources ?? []) {
    // Two research notes can save the same page under different ids: keep one entry per URL.
    const dup = [...sources.values()].find((x) => x.url && x.url === s.url);
    if (dup) alias.set(s.id, dup.id);
    else sources.set(s.id, { ...s, country: f.replace(".json", "") });
  }
  for (const x of d.facts ?? []) facts.set(x.id, x);
  for (const q of d.quotes ?? []) quotes.set(q.id, q);
}
const images = existsSync(join(NOTES, "images.json")) ? readJson(join(NOTES, "images.json")) : [];
const imageById = new Map(images.map((i) => [i.id, i]));
for (const x of [...facts.values(), ...quotes.values()]) if (alias.has(x.source_id)) x.source_id = alias.get(x.source_id);
const overrides = existsSync(join(AUTH, "mla-overrides.json")) ? readJson(join(AUTH, "mla-overrides.json")) : {};

// ---------- MLA ----------
const MONTHS = ["Jan.", "Feb.", "Mar.", "Apr.", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];
function mlaDate(d) {
  if (!d) return "";
  const [y, m, day] = String(d).split("-");
  if (day) return `${Number(day)} ${MONTHS[Number(m) - 1]} ${y}`;
  if (m) return `${MONTHS[Number(m) - 1]} ${y}`;
  return y;
}
function localDate(iso) {
  const t = new Date(iso);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
}
const bareUrl = (u) => u.replace(/^https?:\/\//, "");
function authorList(a) {
  if (!a?.length) return "";
  const flip = (n) => {
    const [last, first] = n.split(",").map((x) => x.trim());
    return first ? `${first} ${last}` : last;
  };
  if (a.length === 1) return a[0];
  if (a.length === 2) return `${a[0]}, and ${flip(a[1])}`;
  return `${a[0]}, et al`;
}
const end = (s) => (/[.?!"\u201d]$/.test(s) ? s : `${s}.`);
const isUN = (s) => /Committee on the Elimination of Discrimination against Women|^UN Committee/i.test(s.org ?? "");
// Websites whose name is also the publisher: MLA names the site once, in italics, and skips the publisher.
const SITES = [
  [/hrw\.org/, "Human Rights Watch"],
  [/rferl\.org/, "Radio Free Europe/Radio Liberty"],
  [/unwomen\.org/, "UN Women"],
  [/thediplomat\.com/, "The Diplomat"],
  [/eurasianet\.org/, "Eurasianet"],
  [/amnesty\.org/, "Amnesty International"],
  [/timesca\.com/, "The Times of Central Asia"],
  [/globalvoices\.org/, "Global Voices"],
  [/asiaplustj\.info/, "Asia-Plus"],
  [/novastan\.org/, "Novastan"],
  [/turkmen\.news/, "Turkmen.news"],
  [/ungeneva\.org/, "UN Geneva"],
  [/unfpa\.org/, "UNFPA"],
  [/osce\.org/, "OSCE"],
  [/wilsoncenter\.org/, "Wilson Center"],
];
function siteFor(url) {
  for (const [re, name] of SITES) if (re.test(url ?? "")) return name;
  return null;
}
/** MLA capitalizes titles in title case. Words already containing capitals (names, acronyms) are kept. */
const SMALL = new Set(["a", "an", "the", "and", "but", "or", "for", "nor", "on", "at", "to", "by", "of", "in", "up", "as", "vs.", "via", "with", "from", "into"]);
function titleCase(t) {
  const words = t.split(" ");
  return words
    .map((w, i) => {
      const bare = w.replace(/^[^A-Za-z]+/, "").toLowerCase();
      const afterColon = i > 0 && /[:?!]$/.test(words[i - 1]);
      if (i !== 0 && i !== words.length - 1 && !afterColon && SMALL.has(bare)) return w.toLowerCase();
      if (/[A-Z0-9]/.test(w.slice(1)) || /^[A-Z]/.test(w)) return w;
      return w.replace(/[a-z]/, (c) => c.toUpperCase());
    })
    .join(" ");
}
/** MLA title: inner double quotes become single quotes; the closing period goes inside them. */
function quotedTitle(t) {
  t = titleCase(t);
  // the first of each pair of double quotes becomes an opening single quote, the second a closing one
  let open = true;
  const x = t.replace(/[\u201c\u201d"]/g, () => ((open = !open) ? "\u2019" : "\u2018"));
  if (/[.?!]$/.test(x)) return `"${x}"`;
  if (/[\u2019']$/.test(x)) return `"${x.slice(0, -1)}.${x.slice(-1)}"`;
  return `"${x}."`;
}
/** Split "Journal Name, vol. 3, no. 2" into the italic name and the rest; drop "(site.com)" notes. */
function splitContainer(c) {
  if (!c) return ["", ""];
  const clean = c.replace(/\s*\([^)]*\)\s*$/, "").trim();
  const m = clean.match(/^(.*?)(,\s*(?:vol\.|no\.|edited by).*)$/);
  return m ? [m[1].trim(), m[2].replace(/^,\s*/, "")] : [clean, ""];
}
function mla(s, accessed) {
  if (overrides[s.id]) return overrides[s.id].replace("{accessed}", mlaDate(accessed));
  const acc = accessed ? ` Accessed ${mlaDate(accessed)}.` : "";
  const url = s.url ? `${bareUrl(s.url)}.` : "";
  const date = mlaDate(s.date);
  const people = authorList(s.authors);
  if (isUN(s)) {
    return `United Nations, Committee on the Elimination of Discrimination against Women. *${s.title}*. ${s.doc_symbol ? `${s.doc_symbol}, ` : ""}${date}. ${url}${acc}`;
  }
  if (s.type === "country study") {
    const [name, rest] = splitContainer(s.container);
    const editor = rest || (s.authors?.[0] ? `edited by ${s.authors[0].split(",").reverse().map((x) => x.trim()).join(" ")}` : "");
    return `${quotedTitle(s.title)} *${name}*, ${[editor, "Federal Research Division, Library of Congress", mlaDate(s.date)].filter(Boolean).join(", ")}, ${url}${acc}`;
  }
  const site = siteFor(s.url);
  const orgAuthor = !people && s.org && s.publisher && s.org !== s.publisher && !(site && s.org.startsWith(site)) ? s.org : "";
  const author = people || orgAuthor;
  const head = author ? `${end(author)} ` : "";
  if (s.kind === "pdf" && s.type !== "journal article") {
    const pub = site ?? (s.publisher && s.publisher !== orgAuthor ? s.publisher : "");
    return `${head}*${titleCase(s.title)}*. ${[pub, date].filter(Boolean).join(", ")}, ${url}${acc}`;
  }
  if (s.type === "journal article") {
    const [name, rest] = splitContainer(s.container);
    return `${head}${quotedTitle(s.title)} *${name}*, ${[rest, date].filter(Boolean).join(", ")}, ${url}${acc}`;
  }
  if (site) return `${head}${quotedTitle(s.title)} *${site}*, ${date ? `${date}, ` : ""}${url}${acc}`;
  const [name, rest] = splitContainer(s.container || s.publisher);
  const pub = s.publisher && s.publisher !== name ? s.publisher : "";
  return `${head}${quotedTitle(s.title)} *${name}*, ${[rest, pub, date].filter(Boolean).join(", ")}, ${url}${acc}`;
}
function shortTitle(t) {
  const main = t.split(/[:?]/)[0].trim();
  const w = main.split(/\s+/);
  return w.length > 5 ? w.slice(0, 4).join(" ") : main;
}
function authorKey(s) {
  if (s.intext) return null;
  if (s.type === "country study") return null;
  if (s.authors?.length) {
    const last = (n) => n.split(",")[0].trim();
    if (s.authors.length === 1) return last(s.authors[0]);
    if (s.authors.length === 2) return `${last(s.authors[0])} and ${last(s.authors[1])}`;
    return `${last(s.authors[0])} et al.`;
  }
  if (isUN(s)) return "UN CEDAW Committee";
  const site = siteFor(s.url);
  if (s.org && s.publisher && s.org !== s.publisher && !(site && s.org.startsWith(site))) return s.org;
  return null;
}
let collisions = new Set();
function titleBit(s) {
  if (isUN(s) && s.doc_symbol) return `*${s.doc_symbol}*`;
  const st = shortTitle(s.title);
  return s.kind === "pdf" && s.type !== "journal article" ? `*${st}*` : `"${st}"`;
}
function intextBase(s) {
  if (s.intext) return s.intext;
  const a = authorKey(s);
  if (a && (collisions.has(a) || isUN(s))) return `${a}, ${titleBit(s)}`;
  if (a) return a;
  return titleBit(s);
}

// ---------- deep links ----------
const CLEAN = /^[A-Za-z0-9À-ɏ][\wÀ-ɏ.%]*[A-Za-z0-9À-ɏ]?[.,;:]?$/;
function frag(words) {
  return encodeURIComponent(words.join(" ")).replace(/-/g, "%2D").replace(/,/g, "%2C").replace(/&/g, "%26");
}
function textFragment(passage) {
  const w = norm(passage).split(" ");
  if (w.length <= 8) return `#:~:text=${frag(w)}`;
  const ok = (t) => CLEAN.test(t) && !/['"]/.test(t);
  let si = 0;
  while (si + 4 <= w.length && !w.slice(si, si + 4).every(ok)) si++;
  if (si + 4 > w.length) si = 0;
  let ei = w.length - 4;
  while (ei > si + 4 && !w.slice(ei, ei + 4).every(ok)) ei--;
  const start = w.slice(si, si + 4).map((t, i, a) => (i === a.length - 1 ? t.replace(/[.,;:]$/, "") : t));
  const endW = w.slice(ei, ei + 4).map((t, i, a) => (i === a.length - 1 ? t.replace(/[.,;:]$/, "") : t));
  if (ei <= si + 3) return `#:~:text=${frag(w.slice(si, si + 6).map((t, i, a) => (i === a.length - 1 ? t.replace(/[.,;:]$/, "") : t)))}`;
  return `#:~:text=${frag(start)},${frag(endW)}`;
}
const linkReportPath = join(ROOT, "research", "link-report.json");
const linkReport = existsSync(linkReportPath) ? readJson(linkReportPath) : { fragments: {} };
const NO_FRAGMENT = new Set(Object.entries(linkReport.fragments).filter(([, v]) => v === "NO MATCH on live page").map(([k]) => k.split("#")[0]));
function deepLink(s, passage, pdfPage) {
  if (!s.url) return null;
  // Pages whose live layout cannot match a text fragment (for example data tables) link to the page itself.
  if (s.kind === "html" && NO_FRAGMENT.has(s.url)) return s.url;
  if (s.kind === "pdf") return pdfPage ? `${s.url}#page=${pdfPage}` : s.url;
  if (s.kind === "data") return s.url;
  return `${s.url}${textFragment(passage)}`;
}

// ---------- locators ----------
function meta(id) {
  const p = join(SRC_DIR, `${id}.meta.json`);
  return existsSync(p) ? readJson(p) : null;
}
function resolveLocator(s, item, passage) {
  const loc = locate(s.id, passage);
  if (loc === null) {
    warn.push(`no saved text for ${s.id}; using recorded locator`);
  } else if (!loc.found) {
    errors.push(`passage not found in ${s.id}: "${passage.slice(0, 70)}..."`);
  }
  const pdf_page = s.kind === "pdf" ? (loc?.found ? loc.pdf_page : item.pdf_page ?? null) : null;
  if (s.kind === "pdf" && loc?.found && item.pdf_page && item.pdf_page !== loc.pdf_page) warn.push(`${item.id ?? s.id}: recorded PDF page ${item.pdf_page} but text is on ${loc.pdf_page}; using ${loc.pdf_page}`);
  let printed = item.printed_page ?? null;
  if (printed !== null && String(printed) === String(pdf_page)) printed = null;
  const section = s.kind === "html" && loc?.found && loc.heading ? loc.heading : item.section ?? null;
  const paragraph = s.kind === "html" && loc?.found ? String(loc.paragraph_in_section) : item.paragraph != null ? String(item.paragraph) : null;
  const parts = [];
  if (pdf_page) parts.push(printed ? `p. ${printed} (PDF p. ${pdf_page})` : `p. ${pdf_page}`);
  if (section) parts.push(`section '${section}'`);
  if (paragraph) parts.push(`paragraph ${paragraph}`);
  const page = printed ?? pdf_page;
  let mlaLoc = "";
  const sep = /[,*"]$/.test(intextBase(s)) || intextBase(s).includes(", ") ? ", " : " ";
  if (s.type === "UN treaty body" && paragraph && /^\d+/.test(paragraph)) mlaLoc = `, par. ${paragraph.replace(/\s+/g, "")}`;
  else if (s.kind === "pdf" && page) mlaLoc = `${sep === ", " && !intextBase(s).includes(", ") ? " " : sep}${page}`;
  return {
    source_id: s.id,
    pdf_page,
    printed_page: printed,
    section,
    paragraph,
    locator: parts.join(", "),
    intext: `(${intextBase(s)}${mlaLoc})`,
    deep_link: deepLink(s, passage, pdf_page),
  };
}

// ---------- author collisions (MLA adds a short title when one author has two works) ----------
{
  const seen = new Map();
  for (const src of sources.values()) {
    const k = authorKey(src);
    if (k) seen.set(k, (seen.get(k) ?? 0) + 1);
  }
  collisions = new Set([...seen].filter(([, n]) => n > 1).map(([k]) => k));
}

// ---------- walk authored pages ----------
const usedSources = new Map(); // id -> Set of "page#section"
const pagesOut = [];
const claims = [];
const quoteUse = new Map();
const imageUse = new Map();
function recordSource(id, where) {
  if (!usedSources.has(id)) usedSources.set(id, new Map());
  usedSources.get(id).set(`${where.page}#${where.section}`, where);
}
function makeClaim(pageId, sectionId, kind, block, n, where) {
  const id = `${pageId}.${sectionId}.${n}`;
  if (DASHES.test(block.text)) errors.push(`${id}: text contains an em or en dash`);
  const cites = [];
  for (const fid of block.facts ?? []) {
    const f = facts.get(fid);
    if (!f) {
      errors.push(`${id}: unknown fact ${fid}`);
      continue;
    }
    const s = sources.get(f.source_id);
    if (!s) {
      errors.push(`${id}: fact ${fid} cites unknown source ${f.source_id}`);
      continue;
    }
    if (DASHES.test(f.passage)) errors.push(`${fid}: passage contains an em or en dash`);
    cites.push({ fact_id: fid, ...resolveLocator(s, f, f.passage), passage: f.passage });
    recordSource(s.id, where);
  }
  if (block.uncited && /\d/.test(block.text)) errors.push(`${id}: uncited text may not contain numbers or dates: "${block.text}"`);
  if (!cites.length && !block.uncited) errors.push(`${id}: text block has no facts: "${block.text.slice(0, 60)}"`);
  claims.push({ id, page: pageId, section: sectionId, kind, text: block.text, label: block.label ?? null, cites });
  return id;
}

for (const pid of PAGE_ORDER) {
  const file = join(AUTH, `${pid}.json`);
  if (!existsSync(file)) continue;
  const page = readJson(file);
  const sectionsOut = [];
  for (const sec of page.sections) {
    const where = { page: pid, path: page.path, pageTitle: page.title, section: sec.id, sectionTitle: sec.title };
    let n = 0;
    const blocksOut = [];
    for (const b of sec.blocks ?? []) {
      const kind = b.type;
      if (b.type === "quote") {
        const q = quotes.get(b.quote);
        if (!q) {
          errors.push(`${pid}/${sec.id}: unknown quote ${b.quote}`);
          continue;
        }
        if (!quoteUse.has(q.id)) quoteUse.set(q.id, []);
        quoteUse.get(q.id).push(where);
        recordSource(q.source_id, where);
        blocksOut.push({ type: "quote", quote: q.id, size: b.size ?? "large" });
      } else if (b.type === "image") {
        if (!imageById.has(b.image)) {
          errors.push(`${pid}/${sec.id}: unknown image ${b.image}`);
          continue;
        }
        if (!imageUse.has(b.image)) imageUse.set(b.image, []);
        imageUse.get(b.image).push(where);
        blocksOut.push({ type: "image", image: b.image, layout: b.layout ?? "wide" });
      } else if (b.type === "chart") {
        for (const sid of b.sources ?? []) recordSource(sid, where);
        const note = b.note ? makeClaim(pid, sec.id, "chart-note", b.note, ++n, where) : null;
        blocksOut.push({ type: "chart", chart: b.chart, focus: b.focus ?? null, sources: b.sources ?? [], note });
      } else if (b.type === "then-now") {
        const then = makeClaim(pid, sec.id, "then", b.then, ++n, where);
        const now = makeClaim(pid, sec.id, "now", b.now, ++n, where);
        blocksOut.push({ type: "then-now", theme: b.theme, thenLabel: b.then.label, nowLabel: b.now.label, then, now });
      } else if (b.type === "profile") {
        const claim = makeClaim(pid, sec.id, "profile", b, ++n, where);
        blocksOut.push({ type: "profile", name: b.name, dates: b.dates ?? null, role: b.role ?? null, claim });
      } else if (b.type === "event") {
        const claim = makeClaim(pid, sec.id, "event", b, ++n, where);
        blocksOut.push({ type: "event", date: b.date, claim });
      } else if (b.type === "country") {
        const claim = makeClaim(pid, sec.id, "compare-cell", b, ++n, where);
        blocksOut.push({ type: "country", country: b.country, verdict: b.verdict ?? null, claim });
      } else if (b.type === "plain") {
        // Interface or method text that states no fact about women's rights (still style-checked).
        if (DASHES.test(b.text)) errors.push(`${pid}/${sec.id}: plain text contains a dash`);
        blocksOut.push({ type: "plain", text: b.text });
      } else {
        const claim = makeClaim(pid, sec.id, kind === "p" ? "paragraph" : kind, b, ++n, where);
        blocksOut.push({ type: b.type, claim });
      }
    }
    sectionsOut.push({ ...sec, blocks: blocksOut });
  }
  pagesOut.push({ ...page, id: pid, sections: sectionsOut });
}

// ---------- sources out ----------
const archivePath = join(OUT, "archive-cache.json");
const archive = existsSync(archivePath) ? readJson(archivePath) : {};
if (process.argv.includes("--archive")) {
  for (const id of usedSources.keys()) {
    const s = sources.get(id);
    if (!s?.url || s.url in archive) continue;
    try {
      const r = await fetch(`https://archive.org/wayback/available?url=${encodeURIComponent(s.url)}`, { signal: AbortSignal.timeout(20000) });
      const j = await r.json();
      const snap = j?.archived_snapshots?.closest;
      archive[s.url] = snap?.available ? snap.url.replace(/^http:/, "https:") : null;
    } catch (e) {
      warn.push(`archive lookup failed for ${s.url}: ${e.message}`);
    }
  }
  writeFileSync(archivePath, JSON.stringify(archive, null, 2) + "\n");
}

const sourcesOut = [];
for (const [id, where] of usedSources) {
  const s = sources.get(id);
  if (!s) {
    errors.push(`unknown source ${id}`);
    continue;
  }
  const m = meta(id);
  const accessed = s.accessed ?? (m ? localDate(m.fetched_utc) : null);
  if (!accessed) warn.push(`${id}: no access date`);
  const entry = mla(s, accessed);
  if (DASHES.test(entry)) warn.push(`${id}: MLA entry contains a dash (from the source title): ${entry}`);
  sourcesOut.push({
    id,
    mla: entry,
    intext: `(${intextBase(s)})`,
    title: s.title,
    authors: s.authors ?? [],
    org: s.org ?? "",
    publisher: s.publisher ?? "",
    date: s.date ?? null,
    year: s.date ? Number(String(s.date).slice(0, 4)) : null,
    type: s.type,
    kind: s.kind,
    url: s.url,
    archive_url: s.archive_url ?? archive[s.url] ?? null,
    accessed,
    country: s.country,
    notes: s.notes ?? "",
    used_in: [...where.values()],
  });
}
const sortKey = (e) => e.mla.replace(/^["*]/, "").toLowerCase();
sourcesOut.sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
sourcesOut.forEach((s, i) => (s.n = i + 1));

// ---------- quotes out ----------
const quotesOut = [];
for (const [qid, where] of quoteUse) {
  const q = quotes.get(qid);
  const s = sources.get(q.source_id);
  if (DASHES.test(q.text)) errors.push(`${qid}: quote contains an em or en dash`);
  const loc = resolveLocator(s, q, q.text);
  quotesOut.push({
    id: qid,
    text: q.text,
    speaker: q.speaker,
    speaker_role: q.speaker_role ?? "",
    context: q.context ?? "",
    era: q.era,
    topic: q.topic,
    ...loc,
    appears: where,
  });
}

const imagesOut = [...imageUse].map(([id, where]) => ({ ...imageById.get(id), appears: where }));

writeFileSync(join(OUT, "sources.json"), JSON.stringify(sourcesOut, null, 1) + "\n");
writeFileSync(join(OUT, "quotes.json"), JSON.stringify(quotesOut, null, 1) + "\n");
writeFileSync(join(OUT, "claims.json"), JSON.stringify(claims, null, 1) + "\n");
writeFileSync(join(OUT, "pages.json"), JSON.stringify(pagesOut, null, 1) + "\n");
writeFileSync(join(OUT, "images.json"), JSON.stringify(imagesOut, null, 1) + "\n");

for (const w of [...new Set(warn)]) console.warn("warn:", w);
console.log(`pages ${pagesOut.length}, claims ${claims.length}, quotes ${quotesOut.length}, sources ${sourcesOut.length}, images ${imagesOut.length}`);
if (errors.length) {
  for (const e of errors) console.error("ERROR:", e);
  process.exit(1);
}
