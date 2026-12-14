# PROGRESS: Women's Rights in Central Asia

Running log so work can resume after context compaction.

## Decisions (from user, 2026-12-13)
- Site title: "Women's Rights in Central Asia" (textile motif: ikat, suzani)
- Citation style: MLA (9th ed.)
- GitHub: public repo `central-asia-womens-rights` on account `sachitkumar1` (default)
- Vercel: personal account `sachitkumar1`, free .vercel.app URL (default)
- Source guide: `~/Downloads/Women's Rights in Central Asia - Source Guide.docx` + `.md` copy
- No required sources; no topics excluded.

## Key technical decisions
- Python venv at `.venv` (textstat, python-docx, playwright, pypdf, pdfplumber, trafilatura).
- Every source is fetched with `scripts/fetch_source.py <id> <url>` -> raw file in `research/raw/`, text in `research/sources/<id>.txt` (PDF pages marked `=== PDF PAGE N ===`).
- `scripts/locate.py <id> "<passage>"` finds passage, reports PDF page / heading / paragraph.
- Quotes and supporting passages must contain NO em/en dashes (so the site and guide stay dash-free while still verbatim). No ellipses inside quotes: each quote is one contiguous span.
- Research gathered per country by parallel agents into `research/notes/<cc>.json`; I write all site prose myself.

## Status
- [x] Step 0: skills + tools checked
- [ ] Step 2: research
- [ ] Step 3: data files
- [ ] Step 5: design reference study (Kage)
- [ ] Step 6/7: build site
- [ ] Step 8: QA
- [ ] Step 9: GitHub + Vercel
- [ ] Step 10: source guide
- [ ] Step 11: report

## Design reference study: mengto.github.io/kage (Step 5)
Screenshots: `research/shots/kage/desk-*.png` (1440x900, 10 scroll stops) and `mob-*.png` (390x844).
What makes it feel the way it does:
- **Ground and color**: near-black ground (#05070a), muted off-white text (#dfe7e0), grey-green secondary (#9aa5a0).
  ONE hot accent (a vermilion moon) used sparingly, so it reads as a signal, not decoration.
- **Type**: a single sans (Onest). Body 14-16px at weight 300, line-height 1.6. Headlines uppercase,
  44-58px, weight 400, tracking about -0.012em, line-height about 1.05. Fluid sizes via clamp(). Tiny tracked
  uppercase micro-labels ("CHAPTER 00 / THE HIDDEN GATE") give an index or catalogue voice.
- **Scale contrast**: a giant display word cropped by the viewport edges, layered in front of the scene for depth.
  Vertical text (writing-mode: vertical-rl) on the right edge as an ornament and wayfinding device.
- **Layout**: asymmetric two-column editorial (headline left, a narrow ~45ch body column right). Numbered index
  (01 02 03 04) and a stat row (05 / 92 / 1611 / infinity) with tiny labels. Rounded image cards with labels in the
  corners ("02 / 03"). Hairline rules and a hairline tick scale on the right edge as a progress meter.
- **Pacing**: only 5 sections plus a footer (about 5300px). Each section is roughly one viewport. One idea per screen.
- **Motion**: a requestAnimationFrame loop with lerped (smoothed) scroll values, IntersectionObserver reveals,
  three easings: cubic-bezier(.16,1,.3,1) expo-out for reveals, (.22,.61,.36,1) for UI, (.65,0,.35,1) for
  in-out moves. The nav hides on scroll down. Handoffs: a persistent background scene, content fades and rises
  over it, so sections dissolve into each other rather than cutting. Respects prefers-reduced-motion.
- **Mobile**: same voice, single column, headline then body, giant word still cropped, stats in a 2x2 grid.
What we take (not copy): restraint, one accent at a time, micro-label catalogue voice, cropped giant type,
vertical edge text, hairline rules and progress ticks, one-idea-per-screen pacing, expo-out reveals, lerped scroll.
What we change: our ground is felt cream with indigo night sections; serif display type; regional textile pattern
as the persistent "scene"; real archival photographs instead of 3D renders.

## Pipeline (built 2026-12-13)
- `research/notes/<cc>.json` from 5 country agents (+ `images.json` from image agent, `data.json` from `scripts/build-data.py`).
- I write prose in `content/authoring/<page>.json` (pages: home, kz, kg, tj, tm, uz, compare, sources, about). Every text block lists fact ids.
- `npm run content` (scripts/build-content.mjs) -> content/sources.json, quotes.json, claims.json, pages.json, images.json (MLA 9, locators, deep links, Wayback via `--archive`). MLA fixes go in `content/authoring/mla-overrides.json`.
- `npm run verify` (scripts/verify-quotes.mjs, also `scripts/verify-quotes`) runs as `prebuild`. Locally checks every quote + passage word for word and PDF page, and chart values vs saved World Bank JSON; writes `content/verification.lock.json`. On Vercel (no sources) it checks the lock hash.
- Chart data: `scripts/build-data.py` -> content/data/indicators.json (World Bank WDI: parliament seats (IPU), LFP f/m (ILO modeled), secondary f, tertiary f/m (UNESCO)).
- Screenshots: `scripts/shoot.py <base> <outdir> <paths...> --widths=390,768,1440`.
- Dev server: `npx next dev --port 3100` (log in .tmp/dev.log).

## Status log
- Kyrgyzstan research done (14 sources, 18 quotes, 72 facts). Others running.
- Built: tokens/CSS, layout+fonts (Spectral + Ysabeau Office), header/footer, Lenis, map (server SVG), ikat/suzani generators, landing intro (pinned GSAP timeline). Intro screenshot-checked.
- Next: chapter components, citations popover, charts (load dataviz skill), compare/sources/about, then author prose.

## Status (2026-12-13, evening)
- Research DONE: kz 23 src/19 q/78 f, kg 14/18/72, tj 16/26/84, tm 24/23/111, uz 14/20/66; images 18 (12 used; 6 unused moved to research/raw/unused-images: 2 Mazhilis photos with unconfirmable CC BY, Bukhara 1928 weak provenance, others unplaced).
- Content DONE: content/authoring/{home,kz,kg,tj,tm,uz,compare,about}.json. Built: 288 claims, 51 quotes, 91 sources (90 URLs; 67 with Wayback snapshot), 12 images.
- verify-quotes OK (51 quotes, 572 passages). check-writing: no dashes/banned words; FK grade overall 7.7 (pages 7.1-9.3). All 13 'unveil' uses are literal.
- GitHub: https://github.com/sachitkumar1/central-asia-womens-rights (public). Vercel project central-asia-womens-rights (scope sachit-kumar-s-projects), git-connected; pushes to main auto-deploy.
- LIVE: https://central-asia-womens-rights.vercel.app (all pages 200, public). Vercel build uses lock-file path of verify-quotes.
- NEXT: QA screenshots 390/768/1440 + fixes; link checker incl. text fragments; Lighthouse; OG share image; source guide docx+md (scripts/build-guide.py) to ~/Downloads; README URL + repo website field; final report.

## Status (2026-12-13, late)
- User feedback applied: About page removed; content notes removed; home "Every line has a source" section removed; footer description + GitHub + research links removed; Sources lede removed; eyebrows removed (hero "A chapter in five eras", Key moments/Then and now/In numbers/People, "Side by side", "Works Cited"); landing title centered; header hidden throughout landing intro (data-header="strict"); KZ/KG map-index links fixed (index map context overlapped list).
- Repo-local git identity set to sachitkumar1 (noreply) because Vercel blocked deploys authored by global identity sachitkumar2.
- Lighthouse mobile: home 100/100 (local prod build, after font + grain + content-visibility fixes; was 68), kyrgyzstan/compare/sources 100 on all categories (live).
- Guide builder: scripts/build-guide.mjs -> ~/Downloads/Women's Rights in Central Asia - Source Guide.docx/.md. Rerun after link recheck.
- Later feedback applied: compare intro sentence and "Or compare all five" line removed; footer credit line removed; citation chips merge same-work cites (MLA) with roomier wrapping; timeline pauses ~600px then moves at ~0.6px per px scrolled.
- MLA cleanup: title case, one entry per URL (90 sources), overrides in content/authoring/mla-overrides.json.
- Link check final (research/link-report.json): 114 ok; 7 block bots (World Bank data pages, CyberLeninka); 8 sites down at check time (countrystudies.us x5, adilet.zan.kz x2, dialnet); 31 Wayback links not retestable (archive.org refused our checker after many requests). Fragments: 188 confirmed; rest blocked/timed out.
- Guide regenerated (90 sources, 288 paragraphs, 51 quotes, 12 images); validates; no dashes.
- DONE except final report.
- Visuals: country silhouettes (components/CountryShape.tsx, lattice + suzani rosette fill) beside each chapter title and as chapter links on the home title. Intro uses a server-rendered pin spacer (stable LCP). Live home Lighthouse 100/100/100/100.
