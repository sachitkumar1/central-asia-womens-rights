import { Fragment } from "react";
import { getClaim, getSource, type Cite as CiteT, type Locator } from "@/lib/content";

/** Renders MLA text where *asterisks* mark italics (titles of standalone works). */
export function Mla({ text }: { text: string }) {
  const parts = text.split(/\*([^*]+)\*/g);
  return (
    <>
      {parts.map((p, i) => (i % 2 ? <em key={i}>{p}</em> : <Fragment key={i}>{p}</Fragment>))}
    </>
  );
}

/**
 * MLA parenthetical for one or more citations. Citations of the same work are merged, as MLA does:
 * (Reconciled to Violence 119, 89) rather than repeating the title.
 */
function label(items: Locator[], max: number) {
  const groups = new Map<string, { base: string; locs: string[] }>();
  for (const c of items) {
    const base = getSource(c.source_id).intext.replace(/^\(|\)$/g, "");
    const full = c.intext.replace(/^\(|\)$/g, "");
    const loc = full.startsWith(base) ? full.slice(base.length).replace(/^,?\s*/, "") : "";
    const g = groups.get(c.source_id) ?? { base, locs: [] };
    if (loc && !g.locs.includes(loc)) g.locs.push(loc);
    groups.set(c.source_id, g);
  }
  const parts = [...groups.values()].map((g) => {
    if (!g.locs.length) return g.base;
    const sep = g.base.includes(", ") || g.locs[0].startsWith("par.") ? ", " : " ";
    const pars = g.locs.every((l) => l.startsWith("par. "));
    const locs = pars && g.locs.length > 1 ? `pars. ${g.locs.map((l) => l.slice(5)).join(", ")}` : g.locs.join(", ");
    return `${g.base}${sep}${locs}`;
  });
  const shown = parts.slice(0, max).join("; ");
  return parts.length > max ? `(${shown}; +${parts.length - max} more)` : `(${shown})`;
}

/**
 * The small source button after a paragraph or quote. It opens a source card (native
 * popover, no JavaScript) with the full MLA entry, the exact spot, the supporting passage
 * and a deep link that jumps to that spot.
 */
export function CiteButton({
  id,
  items,
  passageLabel = "What the source says",
  compact = false,
}: {
  id: string;
  items: (Locator & { passage?: string })[];
  passageLabel?: string;
  compact?: boolean;
}) {
  if (!items.length) return null;
  const pid = `src-${id.replace(/[^a-zA-Z0-9-]/g, "-")}`;
  const text = label(items, compact ? 1 : 2);
  return (
    <>
      <button type="button" className="cite-btn" popoverTarget={pid} aria-label={`Source ${text}. Open the citation.`}>
        <Mla text={text} />
      </button>
      {/* Built from spans so the card is valid inside a paragraph; CSS makes them blocks. */}
      <span id={pid} popover="auto" className="cite-card" data-lenis-prevent role="dialog" aria-label="Source details">
        <span className="cc-head">
          <span className="h4">{items.length > 1 ? `${items.length} sources` : "Source"}</span>
          <button type="button" className="cc-close" popoverTarget={pid} popoverTargetAction="hide">
            Close
          </button>
        </span>
        {items.map((c, i) => {
          const s = getSource(c.source_id);
          return (
            <span className="cc-item" key={`${c.source_id}-${i}`}>
              <span className="cc-mla">
                <Mla text={s.mla} />
              </span>
              {c.locator ? <span className="cc-loc">Where: {c.locator}</span> : null}
              {c.passage ? (
                <span className="cc-quote">
                  <span className="sr-only">{passageLabel}: </span>
                  {c.passage}
                </span>
              ) : null}
              <span className="cc-links">
                {c.deep_link ? (
                  <a href={c.deep_link} target="_blank" rel="noopener noreferrer">
                    Open the source at this spot<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : null}
                {s.archive_url ? (
                  <a href={s.archive_url} target="_blank" rel="noopener noreferrer">
                    Archived copy<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : null}
                <a href={`/sources#${s.id}`}>In the bibliography</a>
              </span>
            </span>
          );
        })}
      </span>
    </>
  );
}

/** A factual sentence or paragraph, followed by its source button. */
export function ClaimText({ id, as: Tag = "p", className }: { id: string; as?: "p" | "span" | "div"; className?: string }) {
  const c = getClaim(id);
  return (
    <Tag className={className}>
      {c.text}
      <CiteButton id={c.id} items={c.cites as CiteT[]} />
    </Tag>
  );
}
