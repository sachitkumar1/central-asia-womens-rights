#!/usr/bin/env node
// Builds the source guide (Word + Markdown) from the same content files the site uses.
// Output: ~/Downloads/Women's Rights in Central Asia - Source Guide.docx and .md
// Usage: node scripts/build-guide.mjs
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import {
  Document, Packer, Paragraph, TextRun, HeadingLevel, ExternalHyperlink, Table, TableRow, TableCell,
  WidthType, ShadingType, PageOrientation, AlignmentType, BorderStyle, PageBreak, Footer, PageNumber,
} from "docx";
import { ROOT } from "./lib/text.mjs";

const C = join(ROOT, "content");
const read = (f) => JSON.parse(readFileSync(join(C, f), "utf8"));
const sources = read("sources.json");
const quotes = read("quotes.json");
const claims = read("claims.json");
const pages = read("pages.json");
const images = read("images.json");
const indicators = read("data/indicators.json").indicators;
const SITE = "https://central-asia-womens-rights.vercel.app";
const TITLE = "Women's Rights in Central Asia";
const OUT = join(homedir(), "Downloads", `${TITLE} - Source Guide`);
const notesDir = join(ROOT, "research", "notes");
const linkReport = existsSync(join(ROOT, "research", "link-report.json")) ? JSON.parse(readFileSync(join(ROOT, "research", "link-report.json"), "utf8")) : null;

const srcById = new Map(sources.map((s) => [s.id, s]));
const claimById = new Map(claims.map((c) => [c.id, c]));
const quoteById = new Map(quotes.map((q) => [q.id, q]));
const imageById = new Map(images.map((i) => [i.id, i]));
const COUNTRY = { kz: "Kazakhstan", kg: "Kyrgyzstan", tj: "Tajikistan", tm: "Turkmenistan", uz: "Uzbekistan" };
const MONTHS = ["Jan.", "Feb.", "Mar.", "Apr.", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];
const fmtDate = (d) => {
  if (!d) return "not recorded";
  const [y, m, day] = d.split("-");
  return `${Number(day)} ${MONTHS[Number(m) - 1]} ${y}`;
};
const noDash = (s) => (s ?? "").replace(/\s*[–—]\s*/g, (m) => (m.trim() === m ? "-" : ", "));

// ---------------- docx helpers ----------------
const FONT = "Georgia";
const mlaRuns = (text, opts = {}) =>
  text.split(/\*([^*]+)\*/g).map((part, i) => new TextRun({ text: part, italics: i % 2 === 1, font: FONT, size: opts.size ?? 21 }));
const link = (text, url, size = 20) => new ExternalHyperlink({ link: url, children: [new TextRun({ text, style: "Hyperlink", font: FONT, size })] });
const p = (children, opts = {}) => new Paragraph({ children: Array.isArray(children) ? children : [children], spacing: { after: 100 }, ...opts });
const t = (text, o = {}) => new TextRun({ text, font: FONT, size: o.size ?? 21, bold: o.bold, italics: o.italics, color: o.color });
const label = (k, v) => p([t(`${k}: `, { bold: true, size: 19 }), ...(Array.isArray(v) ? v : [t(v, { size: 19 })])], { indent: { left: 360 }, spacing: { after: 40 } });
const passageP = (text) =>
  new Paragraph({
    children: [t(text, { size: 19, italics: true })],
    indent: { left: 720 },
    spacing: { after: 80 },
    border: { left: { style: BorderStyle.SINGLE, size: 12, color: "A8322A", space: 8 } },
  });
const h = (text, level) => new Paragraph({ heading: level, children: [new TextRun({ text, font: FONT })] });

// ---------------- markdown helpers ----------------
const md = [];
const mdMla = (s) => s.replace(/\*([^*]+)\*/g, "_$1_");
const mdEsc = (s) => s.replace(/\|/g, "\\|");

// ---------------- 1. How to use ----------------
const body = [];
body.push(new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun({ text: `${TITLE}: Source Guide`, font: FONT })] }));
body.push(p(t(`A companion to the website at ${SITE}. Generated on ${fmtDate(new Date().toISOString().slice(0, 10))} from the same content files the site is built from, so the two always match.`, { italics: true })));
md.push(`# ${TITLE}: Source Guide`, "", `_A companion to the website at ${SITE}. Generated from the same content files the site is built from, so the two always match._`, "");

const howTo = [
  "This guide lets you check every factual statement on the website against the source it came from.",
  `Part 2 is the bibliography: all ${sources.length} sources in MLA style (9th edition), numbered, with a link, an archived copy where the Wayback Machine has one, and the date we accessed it.`,
  "Part 3 walks through the website page by page and section by section. For each paragraph it shows the exact text on the site, the numbered source or sources behind it, exactly where in the source the support is (printed page, PDF page, section heading and paragraph), a deep link, and the supporting passage copied word for word.",
  "Deep links jump to the spot. PDF links open at the right page. Web links use text fragments, so supporting browsers scroll to and highlight the passage. If a site has changed or does not support this, the link still opens the page.",
  "A locator such as \"p. 14 (PDF p. 16), section 'Violence against women', paragraph 3\" means page 14 as printed in the document, which is page 16 of the PDF file. When only \"p.\" appears, the printed and PDF page numbers are the same. For UN treaty body documents, the paragraph number is the committee's own numbered paragraph. For web pages, the paragraph is counted from the section heading shown.",
  "In-text citations follow MLA style: usually the author's last name and a page number, or a shortened title when a work has no named author. \"UN CEDAW Committee\" is short for the United Nations Committee on the Elimination of Discrimination against Women; its documents are cited by their official symbol, such as CEDAW/C/KGZ/CO/5, with the committee's numbered paragraph (\"par.\").",
  `Part 4 indexes all ${quotes.length} direct quotes. Part 5 credits the images. Part 6 lists what is uncertain, estimated or disputed.`,
  "Every quote and every supporting passage in this guide was checked by a script against a saved copy of its source before the site was built. The check ignores only spacing and curly versus straight quotation marks.",
];
body.push(h("1. How to use this guide", HeadingLevel.HEADING_1));
howTo.forEach((x) => body.push(p(t(x))));
md.push("## 1. How to use this guide", "", ...howTo.flatMap((x) => [x, ""]));

// ---------------- 2. Bibliography ----------------
body.push(new Paragraph({ children: [new PageBreak()] }));
body.push(h("2. Bibliography (Works Cited)", HeadingLevel.HEADING_1));
md.push("## 2. Bibliography (Works Cited)", "");
for (const s of sources) {
  body.push(
    new Paragraph({
      children: [t(`${s.n}. `, { bold: true }), ...mlaRuns(s.mla)],
      indent: { left: 540, hanging: 540 },
      spacing: { before: 120, after: 40 },
      keepNext: true,
    }),
  );
  const links = [link("Source", s.url)];
  if (s.archive_url) links.push(t("   "), link("Archived copy", s.archive_url));
  body.push(p([...links, t(`   Accessed ${fmtDate(s.accessed)}.`, { size: 19 })], { indent: { left: 540 } }));
  md.push(`${s.n}. ${mdMla(s.mla)}  `, `   [Source](${s.url})${s.archive_url ? ` · [Archived copy](${s.archive_url})` : " · No archived copy found"} · Accessed ${fmtDate(s.accessed)}.`, "");
}

// ---------------- 3. Section by section ----------------
body.push(new Paragraph({ children: [new PageBreak()] }));
body.push(h("3. Section by section", HeadingLevel.HEADING_1));
md.push("## 3. Section by section", "");

function citeBlock(cite) {
  const s = srcById.get(cite.source_id);
  const out = [];
  out.push(label("Source", [t(`[${s.n}] `, { size: 19, bold: true }), ...mlaRuns(s.mla, { size: 19 })]));
  out.push(label("Where", cite.locator || "whole document (no page or paragraph applies)"));
  if (cite.deep_link) out.push(label("Deep link", [link(cite.deep_link, cite.deep_link, 17)]));
  if (cite.passage) out.push(passageP(cite.passage));
  md.push(`  - **Source:** [${s.n}] ${mdMla(s.mla)}`, `  - **Where:** ${cite.locator || "whole document"}`);
  if (cite.deep_link) md.push(`  - **Deep link:** <${cite.deep_link}>`);
  if (cite.passage) md.push("", `    > ${cite.passage}`, "");
}

function claimEntry(id, kindLabel) {
  const c = claimById.get(id);
  body.push(p([t(kindLabel ? `${kindLabel}: ` : "", { bold: true }), t(`"${c.text}"`)], { spacing: { before: 160, after: 60 }, keepNext: true }));
  md.push(`- ${kindLabel ? `**${kindLabel}:** ` : ""}"${c.text}"`);
  if (!c.cites.length) {
    body.push(label("Source", "None. This note describes the limits of our sources rather than stating a fact."));
    md.push("  - **Source:** none (a note on the limits of our sources).");
  }
  c.cites.forEach(citeBlock);
  md.push("");
}

function quoteEntry(id) {
  const q = quoteById.get(id);
  const s = srcById.get(q.source_id);
  body.push(p([t("Direct quote: ", { bold: true }), t(`"${q.text}"`, { italics: true }), t(` (${q.speaker})`)], { spacing: { before: 160, after: 60 }, keepNext: true }));
  body.push(label("Source", [t(`[${s.n}] `, { size: 19, bold: true }), ...mlaRuns(s.mla, { size: 19 })]));
  body.push(label("Where", q.locator || "whole document"));
  if (q.deep_link) body.push(label("Deep link", [link(q.deep_link, q.deep_link, 17)]));
  md.push(`- **Direct quote:** _"${q.text}"_ (${q.speaker})`, `  - **Source:** [${s.n}] ${mdMla(s.mla)}`, `  - **Where:** ${q.locator || "whole document"}`);
  if (q.deep_link) md.push(`  - **Deep link:** <${q.deep_link}>`);
  md.push("");
}

function chartEntry(b) {
  const keys = { parliament: ["parliament"], labor: ["lfp-f", "lfp-m"], "labor-all": ["lfp-f"], tertiary: ["ter-f", "ter-m"], "tertiary-all": ["ter-f"] }[b.chart] ?? [];
  const names = keys.map((k) => indicators.find((i) => i.key === k));
  body.push(p([t("Chart: ", { bold: true }), t(names.map((n) => n.wb_name).join("; ") + `${b.focus ? ` (${COUNTRY[b.focus]} highlighted)` : ""}.`)], { spacing: { before: 160, after: 60 } }));
  md.push(`- **Chart:** ${names.map((n) => n.wb_name).join("; ")}${b.focus ? ` (${COUNTRY[b.focus]} highlighted)` : ""}.`);
  for (const n of names) {
    const s = srcById.get(n.source_id);
    body.push(label("Data source", [t(`[${s.n}] `, { size: 19, bold: true }), ...mlaRuns(s.mla, { size: 19 }), t(` Underlying data: ${n.underlying_source}. Series last updated ${n.lastupdated}.`, { size: 19 })]));
    md.push(`  - **Data source:** [${s.n}] ${mdMla(s.mla)} Underlying data: ${n.underlying_source}. Series last updated ${n.lastupdated}.`);
  }
  md.push("");
  if (b.note) claimEntry(b.note, "Chart note");
}

for (const page of pages) {
  const url = `${SITE}${page.path}`;
  body.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: `${page.title === "Home" ? "Home page" : page.title}`, font: FONT })], pageBreakBefore: page.id !== "home" }));
  body.push(p([link(url, url)]));
  md.push(`### ${page.title === "Home" ? "Home page" : page.title}`, "", `<${url}>`, "");
  for (const s of page.sections) {
    const sectionTitle = s.kind === "hero" ? "Opening" : s.title;
    body.push(new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun({ text: `${sectionTitle}${s.dateline && s.kind !== "hero" ? ` (${s.dateline})` : ""}`, font: FONT })], keepNext: true }));
    md.push(`#### ${sectionTitle}${s.dateline && s.kind !== "hero" ? ` (${s.dateline})` : ""}`, "");
    if (s.content_note) {
      body.push(p(t(`Content note on the site: ${s.content_note}`, { italics: true, size: 19 })));
      md.push(`_Content note on the site: ${s.content_note}_`, "");
    }
    for (const b of s.blocks) {
      if (b.type === "quote") quoteEntry(b.quote);
      else if (b.type === "image") {
        const img = imageById.get(b.image);
        body.push(p([t("Image: ", { bold: true }), t(`${img.caption} See Part 5.`)]));
        md.push(`- **Image:** ${img.caption} See Part 5.`, "");
      } else if (b.type === "chart") chartEntry(b);
      else if (b.type === "then-now") {
        claimEntry(b.then, `Then and now, "${b.theme}", ${b.thenLabel}`);
        claimEntry(b.now, `Then and now, "${b.theme}", ${b.nowLabel}`);
      } else if (b.type === "profile") claimEntry(b.claim, `Profile of ${b.name}`);
      else if (b.type === "event") claimEntry(b.claim, `Timeline, ${b.date}`);
      else if (b.type === "country") claimEntry(b.claim, `${COUNTRY[b.country]}${b.verdict ? ` ("${b.verdict}")` : ""}`);
      else if (b.type === "plain") {
        body.push(p([t("Site text (method or navigation, no factual claim): ", { bold: true, size: 19 }), t(`"${b.text}"`, { size: 19 })], { spacing: { before: 120, after: 60 } }));
        md.push(`- _Site text (method or navigation, no factual claim):_ "${b.text}"`, "");
      } else if ("claim" in b) claimEntry(b.claim, b.type === "lede" ? "Opening paragraph" : null);
    }
  }
}
// sources page is generated from the bibliography
body.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: "Sources page", font: FONT })], pageBreakBefore: true }));
body.push(p([t("The Sources page lists the bibliography in Part 2, with filters and links to every place each source is used, plus the image credits in Part 5. "), link(`${SITE}/sources`, `${SITE}/sources`)]));
md.push("### Sources page", "", `The Sources page lists the bibliography in Part 2, with links to every place each source is used, plus the image credits in Part 5. <${SITE}/sources>`, "");

// ---------------- 4. Quote index (landscape table) ----------------
const W = [2600, 1700, 1500, 3000, 1400]; // sum 10200 for landscape letter with 0.9in margins
const cell = (children, w, shade) =>
  new TableCell({
    width: { size: w, type: WidthType.DXA },
    shading: shade ? { type: ShadingType.CLEAR, fill: "E7DECB", color: "auto" } : undefined,
    margins: { top: 60, bottom: 60, left: 80, right: 80 },
    children: (Array.isArray(children) ? children : [children]).map((c) => (c instanceof Paragraph ? c : new Paragraph({ children: [c] }))),
  });
const rows = [
  new TableRow({
    tableHeader: true,
    children: ["Quote", "Who", "Where on the site", "Source and exact location", "Deep link"].map((x, i) => cell(t(x, { bold: true, size: 18 }), W[i], true)),
  }),
];
md.push("## 4. Quote index", "", "| # | Quote | Who | Where on the site | Source and exact location | Deep link |", "|---|---|---|---|---|---|");
quotes.forEach((q, i) => {
  const s = srcById.get(q.source_id);
  const where = q.appears.map((a) => `${a.pageTitle === "Home" ? "Home page" : a.pageTitle}, ${a.sectionTitle}`).join("; ");
  rows.push(
    new TableRow({
      children: [
        cell(t(`${i + 1}. "${q.text}"`, { size: 17, italics: true }), W[0]),
        cell(t(`${q.speaker}${q.speaker_role ? `, ${q.speaker_role}` : ""}`, { size: 17 }), W[1]),
        cell(t(where, { size: 17 }), W[2]),
        cell([new Paragraph({ children: [t(`[${s.n}] `, { size: 17, bold: true }), ...mlaRuns(s.mla, { size: 17 })] }), new Paragraph({ children: [t(q.locator || "whole document", { size: 17 })] })], W[3]),
        cell(q.deep_link ? link("Open at this spot", q.deep_link, 17) : t("none", { size: 17 }), W[4]),
      ],
    }),
  );
  md.push(`| ${i + 1} | "${mdEsc(q.text)}" | ${mdEsc(q.speaker)} | ${mdEsc(where)} | [${s.n}] ${mdEsc(mdMla(s.mla))} ${mdEsc(q.locator || "")} | ${q.deep_link ? `[Open](${q.deep_link})` : ""} |`);
});
md.push("");
const quoteSection = [h("4. Quote index", HeadingLevel.HEADING_1), p(t(`All ${quotes.length} direct quotes on the site, each checked word for word against its saved source.`)), new Table({ width: { size: 10200, type: WidthType.DXA }, columnWidths: W, rows })];

// ---------------- 5. Image credits ----------------
const imgSection = [h("5. Image credits", HeadingLevel.HEADING_1)];
md.push("## 5. Image credits", "");
images.forEach((img, i) => {
  const where = img.appears.map((a) => `${a.pageTitle === "Home" ? "Home page" : a.pageTitle}, ${a.sectionTitle}`).join("; ");
  imgSection.push(p([t(`${i + 1}. ${img.caption}`, { bold: true })], { spacing: { before: 160, after: 40 }, keepNext: true }));
  imgSection.push(label("Original title", img.title));
  imgSection.push(label("Creator", `${img.creator}${img.date ? `, ${img.date}` : ""}`));
  imgSection.push(label("License", [t(`${img.license} `, { size: 19 }), link("license", img.license_url || img.source_page, 19)]));
  imgSection.push(label("Credit", img.credit_line));
  imgSection.push(label("Source page", [link(img.source_page, img.source_page, 17)]));
  imgSection.push(label("Used on", where));
  md.push(`${i + 1}. **${img.caption}**  `, `   Original title: ${img.title}. Creator: ${img.creator}${img.date ? `, ${img.date}` : ""}. License: ${img.license} (${img.license_url || img.source_page}). Credit: ${img.credit_line}. Source page: <${img.source_page}>. Used on: ${where}.`, "");
});

// ---------------- 6. Notes ----------------
const notes = [];
notes.push(["How uncertainty is shown on the site", "Where sources disagree or a figure is an estimate, the site says so in the paragraph itself and cites each source. The points below collect those cases, plus other limits of the research."]);
for (const cc of ["kz", "kg", "tj", "tm", "uz"]) {
  const d = JSON.parse(readFileSync(join(notesDir, `${cc}.json`), "utf8"));
  for (const x of d.disagreements ?? []) notes.push([`${COUNTRY[cc]}: disagreement or estimate`, noDash(x.note)]);
}
notes.push(["Passages in Kazakh", "Five supporting passages from Kalshabayeva et al. (2023) are in Kazakh. The English text on the site gives their meaning, which we checked against the Kazakh wording."]);
notes.push(["Academic books we could not open", "Douglas Northrop's Veiled Empire, Marianne Kamp's The New Woman in Uzbekistan and Adrienne Edgar's Tribal Nation are cited only through sources that discuss them (Han 2025, the Davis Center exhibit, Human Rights Watch 2001, Keller). Edgar's 2003 Russian Review article was read in full."]);
notes.push(["Library of Congress country studies", "Text for some country study pages came from mirrors or Wayback Machine copies because countrystudies.us and loc.gov timed out or rate-limited our requests. The page addresses given are the original ones."]);
notes.push(["World Bank data", "Labor force figures are ILO modeled estimates, not counts. Parliament figures come from the Inter-Parliamentary Union through the World Bank and may differ from counts in UN committee reports taken on other dates; the site notes each difference."]);
notes.push(["Images", "The 2023 photographs from Kazakhstan's parliament website and a 1928 photograph of the Bukhara women's division were found but not used, because their licenses could not be confirmed at the original source. For four Library of Congress images, the rights statement was read on the Wikimedia Commons copy because loc.gov was rate-limiting requests; all four are nineteenth or early twentieth century photographs in the public domain."]);
if (linkReport) {
  const by = (verdict) => Object.entries(linkReport.urls).filter(([, v]) => v.verdict === verdict).map(([u]) => u);
  const blocked = by("blocks automated clients");
  const down = by("site did not respond during the check");
  const archived = by("archive.org refused the checker");
  const frags = Object.values(linkReport.fragments);
  const matched = frags.filter((v) => v === "matches").length;
  const total = Object.keys(linkReport.urls).length;
  notes.push([
    "Link check",
    `Every source URL, archive URL and deep link was tested on ${fmtDate(new Date().toISOString().slice(0, 10))}. Of ${total} URLs, ${total - blocked.length - down.length - archived.length} loaded normally. ` +
      `${blocked.length} refused automated requests but open in a browser: ${blocked.join(", ")}. ` +
      `${down.length} did not respond at the time of the check, most likely because the sites were down or slow: ${down.join(", ")}. Archived copies of these pages are listed in the bibliography where they exist. ` +
      `${archived.length} Wayback Machine snapshot links could not be retested because archive.org stopped accepting connections from our checker after many requests; each of these addresses was returned by the Wayback Machine's own availability service. ` +
      `${matched} of ${frags.length} web deep links were confirmed to highlight their passage on the live page. The rest could not be confirmed because the site blocked or timed out the check. Links to data tables (the Inter-Parliamentary Union page) open the page itself.`,
  ]);
}
const noteSection = [h("6. Notes on uncertainty", HeadingLevel.HEADING_1)];
md.push("## 6. Notes on uncertainty", "");
for (const [k, v] of notes) {
  noteSection.push(p([t(`${k}. `, { bold: true }), t(v)]));
  md.push(`- **${k}.** ${v}`);
}
md.push("");

// ---------------- assemble ----------------
const styles = {
  default: { document: { run: { font: FONT, size: 21 } } },
  paragraphStyles: [
    { id: "Title", name: "Title", basedOn: "Normal", run: { font: FONT, size: 48, color: "121A33" }, paragraph: { spacing: { before: 0, after: 200 }, keepNext: true } },
    { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 36, color: "121A33" }, paragraph: { spacing: { before: 240, after: 160 }, keepNext: true, outlineLevel: 0 } },
    { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 30, color: "A8322A" }, paragraph: { spacing: { before: 240, after: 100 }, keepNext: true, outlineLevel: 1 } },
    { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 24, bold: true, color: "24211E" }, paragraph: { spacing: { before: 220, after: 80 }, keepNext: true, outlineLevel: 2 } },
  ],
};
const footer = new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 18 })] })] });
const portrait = { page: { size: { width: 12240, height: 15840 }, margin: { top: 1296, bottom: 1296, left: 1296, right: 1296 } } };
const doc = new Document({
  creator: TITLE,
  title: `${TITLE}: Source Guide`,
  styles,
  sections: [
    { properties: portrait, footers: { default: footer }, children: body },
    { properties: { page: { size: { width: 12240, height: 15840, orientation: PageOrientation.LANDSCAPE }, margin: { top: 1080, bottom: 1080, left: 1296, right: 1296 } } }, footers: { default: footer }, children: quoteSection },
    { properties: portrait, footers: { default: footer }, children: [...imgSection, ...noteSection] },
  ],
});
const buf = await Packer.toBuffer(doc);
writeFileSync(`${OUT}.docx`, buf);
writeFileSync(`${OUT}.md`, md.join("\n") + "\n");
console.log(`Wrote ${OUT}.docx (${(buf.length / 1024).toFixed(0)} KB) and ${OUT}.md`);
console.log(`sources ${sources.length}, claims ${claims.length}, quotes ${quotes.length}, images ${images.length}, notes ${notes.length}`);
