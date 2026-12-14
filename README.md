# Women's Rights in Central Asia

An interactive, fully sourced history of women's rights in Kazakhstan, Kyrgyzstan, Tajikistan,
Turkmenistan and Uzbekistan, from customary law before 1917 to the laws of today.

**Live site:** https://central-asia-womens-rights.vercel.app

Every factual paragraph on the site links to the source it rests on, in MLA style, down to the page,
section and paragraph, with the supporting passage quoted word for word and a deep link to that spot.

## How the content works

| Step | Command | What it does |
| --- | --- | --- |
| Fetch a source | `.venv/bin/python scripts/fetch_source.py <id> <url>` | Saves the original and a plain-text copy in `research/` (not committed) |
| Find a passage | `.venv/bin/python scripts/locate.py <id> "<text>"` | Reports the PDF page, heading and paragraph |
| Build content | `npm run content` | Turns `research/notes/*.json` and `content/authoring/*.json` into `content/*.json` with MLA citations, locators and deep links |
| Verify quotes | `npm run verify` (also runs before every build) | Fails unless every quote and supporting passage is found word for word in its saved source |
| Check writing | `npm run check:writing` | No em or en dashes, no banned words, readability report |
| Chart data | `.venv/bin/python scripts/build-data.py` | World Bank indicators into `content/data/indicators.json` |

The saved source texts are kept out of git. On Vercel, `verify-quotes` checks
`content/verification.lock.json` instead: the build fails if the content changed since it was last
verified against the sources locally.

## Stack

Next.js (App Router, static), TypeScript, Tailwind CSS, GSAP ScrollTrigger, Lenis, d3 (maps and charts
rendered on the server from `world-atlas` TopoJSON), React view transitions. Fonts: Spectral and
Ysabeau Office via `next/font`.

## Images

Only public domain or openly licensed photographs and museum images. Credits are on each image and on
the Sources page.
