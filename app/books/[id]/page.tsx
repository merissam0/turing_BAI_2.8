import { Suspense } from "react";
import type { Metadata } from "next";
import BookDetail from "@/components/BookDetail";

// Fallback; BookDetail replaces it with the book's own title once it loads from localStorage.
export const metadata: Metadata = { title: "Book" };

// The id is read on the client (useParams) because the item lives in localStorage.
export default function ItemPage() {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <BookDetail />
    </Suspense>
  );
}
