import { getQuote } from "@/lib/content";
import { CiteButton } from "./Cite";
import { Words } from "./Words";

/** A large pull quote that reveals word by word as it scrolls through the viewport. */
export function PullQuote({ id, size = "large", tone = "felt" }: { id: string; size?: "large" | "medium"; tone?: "felt" | "night" }) {
  const q = getQuote(id);
  return (
    <figure className={`pull pull--${size} pull--${tone}`} data-fx="words">
      <blockquote cite={q.deep_link ?? undefined}>
        <p>
          <span className="pull__mark" aria-hidden="true">
            &ldquo;
          </span>
          <Words text={q.text} />
          <span aria-hidden="true">&rdquo;</span>
        </p>
      </blockquote>
      <figcaption>
        <span className="pull__speaker">{q.speaker}</span>
        {q.speaker_role ? <span className="pull__role">, {q.speaker_role}</span> : null}
        <CiteButton id={`q-${q.id}`} items={[q]} />
      </figcaption>
    </figure>
  );
}
