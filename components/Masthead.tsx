import type { Summary } from "@/lib/books";

export default function Masthead({ summary: s }: { summary: Summary }) {
  const summary =
    s.total === 0
      ? "No books yet"
      : [`${s.total} ${s.total === 1 ? "book" : "books"}`, `${s.read} read`, `${s.current} currently reading`].join(" · ");
  return (
    <div className="mb-12">
      <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">Your books</h1>
      <p className="mt-3 max-w-[46ch] font-serif text-lg italic text-muted">
        A quiet place to keep what you&rsquo;ve read, what you&rsquo;re reading, and what&rsquo;s next.
      </p>
      <p className="label-caps mt-5 border-t border-rule pt-4" aria-live="polite">{summary}</p>
    </div>
  );
}
