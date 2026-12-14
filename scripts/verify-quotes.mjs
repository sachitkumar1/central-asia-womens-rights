#!/usr/bin/env node
// Fails the build unless every quote, and every supporting passage, is found word for word
// in the saved copy of its source (normalizing only whitespace and curly vs. straight quotes),
// on the PDF page the site cites.
//
// Saved sources live in research/sources/ (gitignored). Where they are absent (for example on
// Vercel), the script instead checks content/verification.lock.json: the content must be byte for
// byte what was last verified locally, or the build fails.
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { ROOT, SRC_DIR, locate, DASHES } from "./lib/text.mjs";

const C = join(ROOT, "content");
const LOCK = join(C, "verification.lock.json");
const files = ["quotes.json", "claims.json", "sources.json", "data/indicators.json"];
const hash = createHash("sha256");
for (const f of files) hash.update(readFileSync(join(C, f)));
const digest = hash.digest("hex");

const haveSources = existsSync(SRC_DIR) && readdirSync(SRC_DIR).some((f) => f.endsWith(".txt"));
if (!haveSources) {
  if (!existsSync(LOCK)) {
    console.error("verify-quotes: no saved sources and no verification.lock.json. Run it locally first.");
    process.exit(1);
  }
  const lock = JSON.parse(readFileSync(LOCK, "utf8"));
  if (lock.sha256 !== digest) {
    console.error("verify-quotes: content changed since it was last verified against the sources. Run `npm run verify` locally.");
    process.exit(1);
  }
  console.log(`verify-quotes: saved sources not present; content matches the locally verified lock (${lock.quotes} quotes, ${lock.passages} passages, verified ${lock.verified_at}).`);
  process.exit(0);
}

const quotes = JSON.parse(readFileSync(join(C, "quotes.json"), "utf8"));
const claims = JSON.parse(readFileSync(join(C, "claims.json"), "utf8"));
const problems = [];

function check(label, sourceId, text, pdfPage) {
  if (DASHES.test(text)) problems.push(`${label}: contains an em or en dash`);
  const r = locate(sourceId, text);
  if (r === null) return problems.push(`${label}: saved source ${sourceId} is missing`);
  if (!r.found) return problems.push(`${label}: NOT FOUND word for word in ${sourceId}: "${text.slice(0, 80)}"`);
  if (pdfPage != null && r.pdf_page !== pdfPage) problems.push(`${label}: cited PDF page ${pdfPage} but the text is on page ${r.pdf_page} of ${sourceId}`);
}

for (const q of quotes) check(`quote ${q.id}`, q.source_id, q.text, q.pdf_page);
let passages = 0;
for (const c of claims) {
  if (DASHES.test(c.text)) problems.push(`claim ${c.id}: site text contains an em or en dash`);
  for (const cite of c.cites) {
    passages++;
    check(`claim ${c.id} <- ${cite.fact_id}`, cite.source_id, cite.passage, cite.pdf_page);
  }
}

// Chart data must equal the saved World Bank API responses.
const ind = JSON.parse(readFileSync(join(C, "data", "indicators.json"), "utf8"));
for (const series of ind.indicators) {
  const raw = join(SRC_DIR, `wb-${series.code}.json`);
  if (!existsSync(raw)) {
    problems.push(`chart data ${series.code}: saved API response missing`);
    continue;
  }
  const rows = JSON.parse(readFileSync(raw, "utf8"))[1];
  const truth = new Map(rows.filter((r) => r.value !== null).map((r) => [`${r.countryiso3code}-${r.date}`, r.value]));
  for (const [iso, pts] of Object.entries(series.values)) {
    for (const [year, v] of pts) {
      const t = truth.get(`${iso}-${year}`);
      // chart values are the API values rounded to one decimal place
      if (t === undefined || Math.abs(t - v) > 0.0500001) problems.push(`chart data ${series.code} ${iso} ${year}: ${v} does not match saved API value ${t}`);
    }
  }
}

if (problems.length) {
  for (const p of problems) console.error("FAIL", p);
  console.error(`verify-quotes: ${problems.length} problem(s).`);
  process.exit(1);
}
writeFileSync(
  LOCK,
  JSON.stringify({ sha256: digest, quotes: quotes.length, passages, verified_at: new Date().toISOString().slice(0, 10) }, null, 2) + "\n",
);
console.log(`verify-quotes: OK. ${quotes.length} quotes and ${passages} supporting passages found word for word in their saved sources.`);
