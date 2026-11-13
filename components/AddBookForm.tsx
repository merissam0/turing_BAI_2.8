"use client";

import { useState } from "react";
import Field, { inputClass } from "./Field";
import { normaliseLink, parseTags, STATUS_LABELS, STATUSES, type Status } from "@/lib/items";
import { addItem } from "@/lib/storage";

export default function AddBookForm() {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [link, setLink] = useState("");
  const [status, setStatus] = useState<Status>("want-to-read");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [error, setError] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return setError("Please enter a title.");
    const cleanLink = normaliseLink(link);
    if (cleanLink === null) return setError("That link doesn't look like a web address.");
    const saved = addItem({
      title: cleanTitle,
      author: author.trim(),
      link: cleanLink,
      status,
      description: description.trim(),
      tags: parseTags(tags),
    });
    if (!saved) return setError("Your browser wouldn't save this book (storage may be full or blocked).");
    setTitle("");
    setAuthor("");
    setLink("");
    setStatus("want-to-read");
    setDescription("");
    setTags("");
    setError("");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-sm border border-rule bg-white/40 p-5 sm:p-7">
      <h2 className="font-serif text-xl font-semibold italic">Add a book</h2>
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
          <input className={inputClass} value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" />
        </Field>
      </div>
      <Field label="Tags" hint="Comma-separated, e.g. nonfiction, science fiction">
        <input className={inputClass} value={tags} onChange={(e) => setTags(e.target.value)} />
      </Field>
      <Field label="Description">
        <textarea className={inputClass} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
      </Field>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="min-h-11 rounded-sm bg-foreground px-5 py-2 text-sm font-medium text-background transition-opacity hover:opacity-85">
          Add book
        </button>
        {error && <p role="alert" className="text-sm text-accent">{error}</p>}
      </div>
    </form>
  );
}
