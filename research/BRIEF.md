# Research brief for country agents

Project: a sourced, interactive website "Women's Rights in Central Asia" (Kazakhstan, Kyrgyzstan,
Tajikistan, Turkmenistan, Uzbekistan). Citation style MLA 9. Accuracy is the top priority:
**never invent a fact, date, number, quote, page number, author or URL.** If you cannot confirm a
thing from text you fetched and saved, leave it out.

Project root: `/Users/sachitisawesome/Downloads/Central Asian History Project` (run commands from here,
quote the path, it has spaces). Python: `.venv/bin/python`.

## Tools you must use

1. Find sources with web search. A search result or a WebFetch summary is NOT a source: WebFetch
   paraphrases. Every source you use must be downloaded with:

       .venv/bin/python scripts/fetch_source.py <source_id> "<url>"
       .venv/bin/python scripts/fetch_source.py <source_id> "<url>" --browser   # if blocked / JS page

   It saves `research/sources/<source_id>.txt` (PDF pages marked `=== PDF PAGE N ===`; web pages keep
   `#` headings) and `research/sources/<source_id>.meta.json`. If it prints the "very little text" warning,
   open the .txt: it is probably a 404, cookie wall or bot block. Try `--browser`, then a different URL.
   Delete the files of failed or unused fetches (`rm research/sources/<id>.* research/raw/<id>.*`).
   Read the saved text with `grep -n` / `sed -n` to find passages. Do not read whole 100-page files into context.
2. UN documents: `https://documents.un.org/api/symbol/access?s=<SYMBOL>&l=en&t=pdf`
   (for example `s=CEDAW/C/KGZ/CO/5`). Concluding observations, state reports and shadow/alternative
   reports are excellent. Printed page numbers in UN docs appear in running headers like `2/17`.
3. Library of Congress Country Studies (1989-1996, public domain) cover customs and the Soviet period for
   each country and are fine to use, e.g. `https://www.loc.gov/item/...` or the text on `countrystudies.us`.
4. World Bank, IPU, ADB, UNDP, UN Women, UNFPA, OSCE, HRW, Amnesty, RFE/RL, Eurasianet, The Diplomat,
   open-access journal articles and university repositories are all good. Avoid Wikipedia as a cited source
   (you may use it to find leads). Academic books only via text you can actually fetch.
5. After choosing every quote or supporting passage, confirm it with:

       .venv/bin/python scripts/locate.py <source_id> "<exact text>"

   Only keep items where `found` is true. Use its `pdf_page`, `heading` and `paragraph_in_section`
   output for the locator fields. Matching ignores only whitespace and curly-vs-straight quote marks.

## Rules for quotes and passages

- Copy text exactly from the saved .txt. One contiguous span. No ellipses, no brackets, no edits.
- **No em dash (U+2014) or en dash (U+2013) characters inside any quote or passage.** Pick a span that
  avoids them (the site bans those characters). Also avoid spans containing a PDF page break or a
  running header/footer.
- Quotes: 8 to 45 words, vivid, said or written by a named person or organization. Strongly prefer the
  voices of Central Asian women, activists, survivors, lawyers and local NGOs (e.g. a woman quoted in an
  HRW report: the speaker is her, as named or described in the source, e.g. "Aigul (pseudonym), survivor,
  quoted by Human Rights Watch"). Also good: official texts of laws, CEDAW Committee wording, historical
  figures quoted in scholarship.
- Facts: each is one specific claim with a verbatim supporting passage (15 to 70 words) that plainly
  supports it. Prefer passages with concrete dates, names, numbers.
- Where sources disagree or a number is an estimate, record it in `disagreements`.
- Treat violence, bride kidnapping, forced marriage and sterilization with care. No sensationalism.

## Output: `research/notes/<cc>.json` (cc = kz, kg, tj, tm, uz)

Write valid JSON (check with `.venv/bin/python -m json.tool research/notes/<cc>.json > /dev/null`).
Source ids are `<cc>-<short-slug>` (e.g. `kg-hrw-2006`, `uz-cedaw-co-2022`). Shape:

```json
{
  "country": "Kyrgyzstan",
  "sources": [{
    "id": "kg-cedaw-co-2021",
    "kind": "pdf | html",
    "title": "Concluding Observations on the Fifth Periodic Report of Kyrgyzstan",
    "authors": ["Last, First"],            // people, if any; [] for organizations
    "org": "UN Committee on the Elimination of Discrimination against Women",
    "container": "United Nations Digital Library / website / journal name, vol., no.",
    "publisher": "United Nations",
    "date": "2021-11-29",                  // as precise as the source states: YYYY, YYYY-MM or YYYY-MM-DD
    "doc_symbol": "CEDAW/C/KGZ/CO/5",      // optional
    "pages": "17",                          // optional, PDF page count
    "url": "the URL you fetched (stable public URL; for UN use the final .pdf URL from meta.json)",
    "type": "UN treaty body | NGO report | journal article | news | government/law | book excerpt | data | intergovernmental report | country study",
    "notes": "one line on what it covers and why it is reliable"
  }],
  "quotes": [{
    "id": "kg-q01",
    "text": "exact text",
    "speaker": "who said or wrote it",
    "speaker_role": "e.g. 'Kyrgyz women's rights lawyer' or 'CEDAW Committee'",
    "source_id": "kg-...",
    "pdf_page": 5,                          // from locate.py; null for web pages
    "printed_page": "3",                    // as printed on the page if different; else null
    "section": "heading the passage sits under (from locate.py for web; read the PDF for PDFs)",
    "paragraph": "e.g. '23' for UN numbered paragraphs, or paragraph_in_section from locate.py",
    "era": "pre-soviet | early-soviet | late-soviet | independence | today",
    "topic": "short tag, e.g. bride-kidnapping, domestic-violence, unveiling, parliament, education, labor, dress, sterilization, marriage-age",
    "context": "one sentence: when/why it was said"
  }],
  "facts": [{
    "id": "kg-f01",
    "era": "...",
    "topic": "...",
    "date": "YYYY or YYYY-MM-DD if the fact is an event, else null",
    "claim": "the fact in plain words",
    "source_id": "kg-...",
    "passage": "exact supporting text",
    "pdf_page": null, "printed_page": null, "section": "...", "paragraph": "..."
  }],
  "timeline": [{"date": "YYYY or YYYY-MM-DD", "event": "short plain label", "fact_ids": ["kg-f03"]}],
  "people": [{"name": "...", "dates": "...", "summary": "2 to 3 sentences in plain words",
              "fact_ids": ["kg-f10", "kg-f11"]}],
  "then_and_now": [{"theme": "e.g. marriage age", "then_fact_ids": [], "now_fact_ids": [], "note": ""}],
  "data_points": [{"indicator": "...", "year": 2023, "value": 0, "unit": "...", "fact_id": "kg-f.."}],
  "disagreements": [{"note": "what sources disagree on or what is an estimate", "fact_ids": []}],
  "dropped_leads": [{"lead": "...", "why": "could not verify / no accessible source"}]
}
```

`people` only for real women (activists, lawmakers, historical figures, victims whose cases shaped law)
who are documented in your saved sources. Victims: only facts already reported publicly, stated with care.

## Coverage targets per country

- 10 to 14 sources successfully saved (aim for variety: at least one UN treaty body doc, one NGO report,
  one regional journalism piece, one scholarly or historical source).
- 12+ quotes, 30+ facts, spread across all five eras:
  1. pre-soviet: nomadic/settled life, adat and sharia, kalym (bride price), marriage customs, Jadid reformers
  2. early-soviet (1917-1930s): legal equality, bans on polygamy/kalym/child marriage, Zhenotdel, the 1927
     hujum and violence against unveiled women, how it differed in this country
  3. late-soviet: literacy, education, workforce (cotton), Soviet legislatures, family policy
  4. independence (1990s): economic collapse, revival of "tradition", bride kidnapping, migration, women's NGOs
  5. today (2000s-now): DV and gender equality laws, CEDAW reviews, quotas and parliament, landmark cases, activism and restrictions
- 8+ timeline entries; 2 to 4 people; 2+ then-and-now pairs.

When done, reply with a short summary: counts, any eras that are thin, and dropped leads. Do not paste the JSON.
