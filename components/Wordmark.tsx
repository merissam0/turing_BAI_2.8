import Link from "next/link";

// Text wordmark with a small bookmark-ribbon ornament in the accent colour.
export default function Wordmark() {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label="Reading List, home">
      <svg width="14" height="22" viewBox="0 0 14 22" aria-hidden="true" className="-mt-1.5 text-accent transition-transform group-hover:translate-y-0.5">
        <path d="M1 0h12v21l-6-5-6 5z" fill="currentColor" />
      </svg>
      <span className="font-serif text-2xl font-semibold tracking-tight">Reading List</span>
    </Link>
  );
}
