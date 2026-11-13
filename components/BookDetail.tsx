"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Field, { inputClass } from "./Field";
import Stars from "./Stars";
import { formatAdded, normaliseLink, parseTags, STATUS_LABELS, STATUSES, type Item, type Status } from "@/lib/items";
import { deleteBook, updateBook } from "@/app/(private)/actions";

export default function BookDetail({ item }: { item: Item }) {
  const [deleted, setDeleted] = useState(false);
  if (deleted) return <p className="text-muted">Book deleted. Returning to your list…</p>;
  return <EditForm item={item} onDeleted={() => setDeleted(true)} />;
}

function EditForm({ item, onDeleted }: { item: Item; onDeleted: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [title, setTitle] = useState(item.title);
  const [author, setAuthor] = useState(item.author);
  const [link, setLink] = useState(item.link);
  const [status, setStatus] = useState<Status>(item.status);
  const [description, setDescription] = useState(item.description);
  const [tags, setTags] = useState(item.tags.join(", "));
  const [notes, setNotes] = useState(item.notes);
  const [rating, setRating] = useState<number | null>(item.rating);
  const [review, setReview] = useState(item.review);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return setMessage({ text: "Please enter a title.", ok: false });
    const cleanLink = normaliseLink(link);
    if (cleanLink === null) return setMessage({ text: "That link doesn't look like a web address.", ok: false });
    // rating/review are saved as-is even when status is want-to-read, so nothing is lost.
    startTransition(async () => {
      const result = await updateBook(item.id, {
        title: cleanTitle,
        author: author.trim(),
        link: cleanLink,
        status,
        description: description.trim(),
        tags: parseTags(tags),
        notes,
        rating,
        review,
      });
      setMessage(result.error ? { text: result.error, ok: false } : { text: "Saved.", ok: true });
    });
  }

  function onDelete() {
    if (!window.confirm(`Delete "${item.title}"? This can't be undone.`)) return;
    startTransition(async () => {
      const result = await deleteBook(item.id);
      if (result.error) return setMessage({ text: result.error, ok: false });
      onDeleted();
      router.push("/");
    });
  }

  const sectionHeading = "font-serif text-xl font-semibold italic";
  return (
    <form onSubmit={onSubmit} className="space-y-10">
      <div className="space-y-5">
        <Link href="/" className="inline-flex min-h-11 items-center text-sm text-accent underline underline-offset-4">
          ← All books
        </Link>
        <div>
          <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">{item.title}</h1>
          {item.author && <p className="mt-2 font-serif text-xl italic text-muted">by {item.author}</p>}
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="label-caps">{STATUS_LABELS[item.status]}</span>
            {item.status === "read" && item.rating ? <Stars rating={item.rating} /> : null}
            {formatAdded(item.createdAt) && (
              <span className="font-serif text-sm italic text-muted">added {formatAdded(item.createdAt)}</span>
            )}
          </p>
          {item.link && (
            <a href={item.link} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm text-accent underline underline-offset-4">
              Open link ↗
            </a>
          )}
        </div>
      </div>

      <section className="space-y-5 border-t border-rule pt-8">
        <h2 className={sectionHeading}>About</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Title">
            <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <Field label="Author">
            <input className={inputClass} value={author} onChange={(e) => setAuthor(e.target.value)} />
          </Field>
        </div>
        <div className="grid gap-5 sm:grid-cols-[1fr_2fr]">
          <Field label="Status">
            <select className={inputClass} value={status} onChange={(e) => setStatus(e.target.value as Status)}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{STATUS_LABELS[s]}</option>
              ))}
            </select>
          </Field>
          <Field label="Link">
            <input className={inputClass} value={link} onChange={(e) => setLink(e.target.value)} />
          </Field>
        </div>
        <Field label="Tags" hint="Separate with commas">
          <input className={inputClass} value={tags} onChange={(e) => setTags(e.target.value)} />
        </Field>
        <Field label="Description">
          <textarea className={inputClass} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
        </Field>
      </section>

      <section className="space-y-5 border-t border-rule pt-8">
        <h2 className={sectionHeading}>Notes</h2>
        <Field label="Your notes">
          <textarea className={inputClass} rows={5} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>
      </section>

      {status === "read" && (
        <section className="space-y-5 border-t border-rule pt-8">
          <h2 className={sectionHeading}>Your verdict</h2>
          <Field label="Rating">
            <select
              className={inputClass}
              value={rating ?? ""}
              onChange={(e) => setRating(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">Not rated</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>{"★".repeat(n)} ({n} / 5)</option>
              ))}
            </select>
          </Field>
          <Field label="Review">
            <textarea className={inputClass} rows={5} value={review} onChange={(e) => setReview(e.target.value)} />
          </Field>
        </section>
      )}

      <div className="space-y-3 border-t border-rule pt-6">
        {message && (
          <p role={message.ok ? "status" : "alert"} className={message.ok ? "label-caps" : "text-sm text-accent"}>
            {message.text}
          </p>
        )}
        <div className="flex items-center justify-between">
          <button type="submit" disabled={pending} className="min-h-11 rounded-sm bg-foreground px-5 py-2 text-sm font-medium text-background transition-opacity hover:opacity-85 disabled:opacity-60">
            {pending ? "Saving…" : "Save changes"}
          </button>
          <button type="button" onClick={onDelete} disabled={pending} className="min-h-11 px-2 text-sm text-accent underline underline-offset-4">
            Delete book
          </button>
        </div>
      </div>
    </form>
  );
}
