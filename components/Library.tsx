"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AddBookForm from "./AddBookForm";
import Stars from "./Stars";
import { inputClass } from "./Field";
import type { Summary } from "@/lib/books";
import { formatAdded, STATUS_LABELS, STATUSES, type Item, type Status } from "@/lib/items";

type Sort = "newest" | "oldest" | "title";

const SORT_LABELS: Record<Sort, string> = {
  newest: "Newest first",
  oldest: "Oldest first",
  title: "Title A–Z",
};

export default function Library({ items, query: searchedFor, summary }: { items: Item[]; query: string; summary: Summary }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // The search text goes to the server (as ?q=) and Supabase returns only the matching books.
  const [query, setQuery] = useState(searchedFor);
  const [status, setStatus] = useState<Status | "all">("all");
  const [tag, setTag] = useState("all");
  const [sort, setSort] = useState<Sort>("newest");

  const allTags = summary.tags;
  // A tag filter pointing at a tag that no longer exists (book edited or deleted) matches everything.
  const activeTag = allTags.includes(tag) ? tag : "all";
  const visible = items.filter(
    (i) =>
      (status === "all" || i.status === status) &&
      (activeTag === "all" || i.tags.includes(activeTag)),
  );
  visible.sort((a, b) =>
    sort === "title"
      ? a.title.localeCompare(b.title, undefined, { sensitivity: "base" })
      : sort === "oldest"
        ? a.createdAt.localeCompare(b.createdAt)
        : b.createdAt.localeCompare(a.createdAt),
  );
  const searching = searchedFor.trim() !== "";
  const filtering = searching || status !== "all" || activeTag !== "all";

  useEffect(() => {
    if (query === searchedFor) return;
    const t = setTimeout(() => {
      startTransition(() =>
        router.replace(query.trim() ? `/?q=${encodeURIComponent(query.trim())}` : "/", { scroll: false }),
      );
    }, 300);
    return () => clearTimeout(t);
  }, [query, searchedFor, router]);

  function clearFilters() {
    setQuery("");
    setStatus("all");
    setTag("all");
  }

  return (
    <div className="space-y-12">
      <AddBookForm />
      {summary.total === 0 ? (
        <div className="flex flex-col items-center py-10 text-center">
          <svg width="64" height="48" viewBox="0 0 64 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true" className="text-accent">
            <path d="M32 10C25 6 14 5 4 7v33c10-2 21-1 28 3 7-4 18-5 28-3V7c-10-2-21-1-28 3z" />
            <path d="M32 10v33" />
            <path d="M44 4v14l4-3 4 3V5" fill="currentColor" fillOpacity="0.15" />
          </svg>
          <p className="mt-5 font-serif text-2xl italic">Your shelf is empty</p>
          <p className="mt-2 max-w-[38ch] text-muted">
            Add your first book above and it will appear here, ready to filter, sort and rate.
          </p>
        </div>
      ) : (
        <div className={`space-y-4 transition-opacity ${pending ? "opacity-60" : ""}`}>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="search"
              aria-label="Search by title or author"
              placeholder="Search by title or author"
              className={`${inputClass} sm:col-span-3`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              aria-label="Filter by status"
              className={inputClass}
              value={status}
              onChange={(e) => setStatus(e.target.value as Status | "all")}
            >
              <option value="all">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{STATUS_LABELS[s]}</option>
              ))}
            </select>
            <select
              aria-label="Filter by tag"
              className={inputClass}
              value={activeTag}
              onChange={(e) => setTag(e.target.value)}
            >
              <option value="all">All tags</option>
              {allTags.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <select
              aria-label="Sort books"
              className={inputClass}
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
            >
              {(Object.keys(SORT_LABELS) as Sort[]).map((s) => (
                <option key={s} value={s}>{SORT_LABELS[s]}</option>
              ))}
            </select>
          </div>
          <p className="min-h-5 text-sm text-muted" aria-live="polite">
            {filtering ? `Showing ${visible.length} of ${summary.total} books` : ""}
          </p>
          {visible.length === 0 ? (
            <p className="border-t border-rule pt-4 text-muted">
              No books match these filters.{" "}
              <button type="button" onClick={clearFilters} className="text-accent underline underline-offset-4">
                Clear filters
              </button>
            </p>
          ) : (
            <ul className="divide-y divide-rule border-y border-rule">
              {visible.map((item) => (
                <li key={item.id}>
                  <Link href={`/books/${item.id}`} className="group -mx-3 block rounded-sm px-3 py-5 transition-colors hover:bg-white/60">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                      <span className="font-serif text-[22px] font-semibold leading-snug transition-colors group-hover:text-accent">
                        {item.title}
                      </span>
                      <span className="flex shrink-0 items-center gap-3">
                        <span className="label-caps">{STATUS_LABELS[item.status]}</span>
                        {item.status === "read" && item.rating ? <Stars rating={item.rating} /> : null}
                      </span>
                    </div>
                    <p className="mt-1 font-serif text-sm italic text-muted">
                      {[
                        item.author,
                        item.tags.join(", "),
                        formatAdded(item.createdAt) &&
                          `${item.author || item.tags.length > 0 ? "added" : "Added"} ${formatAdded(item.createdAt)}`,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
