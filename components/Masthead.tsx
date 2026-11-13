"use client";

import { useItems } from "@/lib/useItems";

export default function Masthead() {
  const items = useItems();
  let summary = " "; // keeps the line's height while storage loads
  if (items) {
    if (items.length === 0) summary = "No books yet";
    else {
      const read = items.filter((i) => i.status === "read").length;
      const current = items.filter((i) => i.status === "currently-reading").length;
      summary = [`${items.length} ${items.length === 1 ? "book" : "books"}`, `${read} read`, `${current} currently reading`].join(" · ");
    }
  }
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
