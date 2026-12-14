/**
 * Splits text into word spans for word-by-word reveals. Screen readers get the
 * sentence whole (sr-only copy); the animated spans are hidden from them.
 */
export function Words({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i} className="word">
            {i < words.length - 1 ? `${w} ` : w}
          </span>
        ))}
      </span>
    </>
  );
}
