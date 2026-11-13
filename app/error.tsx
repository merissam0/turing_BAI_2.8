"use client"; // Error boundaries must be Client Components

import Link from "next/link";
import { useEffect } from "react";

export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section>
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="mt-4 text-muted">
        The page hit an unexpected problem. Your saved books are not affected.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-6">
        <button
          type="button"
          onClick={() => retry()}
          className="min-h-11 rounded-sm bg-foreground px-5 py-2 text-sm font-medium text-background transition-opacity hover:opacity-85"
        >
          Try again
        </button>
        <Link href="/" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">
          Back to your books
        </Link>
      </div>
    </section>
  );
}
