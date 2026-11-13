"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { listBooks } from "@/lib/books";
import { normaliseLink, parseTags, STATUSES, toItem, type Item, type ItemInput, type Status } from "@/lib/items";

type Result = { error?: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Every action checks the user itself; the user_id column is filled by the database from the session.
async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user ? { supabase } : null;
}

function refresh() {
  revalidatePath("/", "layout");
}

type Fields = Pick<Item, "title" | "author" | "link" | "status" | "description" | "notes" | "review" | "rating">;

function clean(input: Partial<Fields> & { tags?: string[] }): { value: Record<string, unknown> } | { error: string } {
  const value: Record<string, unknown> = {};
  if (input.title !== undefined) {
    const title = String(input.title).trim();
    if (!title) return { error: "Please enter a title." };
    value.title = title;
  }
  if (input.link !== undefined) {
    const link = normaliseLink(String(input.link));
    if (link === null) return { error: "That link doesn't look like a web address." };
    value.link = link;
  }
  if (input.status !== undefined) {
    if (!(STATUSES as readonly string[]).includes(input.status)) return { error: "Unknown status." };
    value.status = input.status as Status;
  }
  if (input.rating !== undefined) {
    if (input.rating !== null && !(Number.isInteger(input.rating) && input.rating >= 1 && input.rating <= 5)) {
      return { error: "Rating must be 1 to 5." };
    }
    value.rating = input.rating;
  }
  if (input.tags !== undefined) value.tags = parseTags(input.tags.join(","));
  for (const k of ["author", "description", "notes", "review"] as const) {
    if (input[k] !== undefined) value[k] = String(input[k]);
  }
  return { value };
}

// Reads the whole list on demand for "Download backup".
export async function exportBooks(): Promise<{ error: string } | { items: Item[] }> {
  if (!(await requireUser())) return { error: "You are signed out. Please sign in again." };
  try {
    return { items: await listBooks() };
  } catch {
    return { error: "Couldn't read your books. Please try again." };
  }
}

export async function addBook(input: ItemInput): Promise<Result> {
  const auth = await requireUser();
  if (!auth) return { error: "You are signed out. Please sign in again." };
  const cleaned = clean(input);
  if ("error" in cleaned) return cleaned;
  const { error } = await auth.supabase.from("books").insert(cleaned.value);
  if (error) return { error: "Couldn't save this book. Please try again." };
  refresh();
  return {};
}

export async function updateBook(id: string, patch: Partial<Fields> & { tags?: string[] }): Promise<Result> {
  const auth = await requireUser();
  if (!auth) return { error: "You are signed out. Please sign in again." };
  if (!UUID.test(id)) return { error: "Couldn't find that book." };
  const cleaned = clean(patch);
  if ("error" in cleaned) return cleaned;
  const { data, error } = await auth.supabase.from("books").update(cleaned.value).eq("id", id).select("id");
  if (error) return { error: "Couldn't save your changes. Please try again." };
  if (!data || data.length === 0) return { error: "Couldn't find that book." };
  refresh();
  return {};
}

export async function deleteBook(id: string): Promise<Result> {
  const auth = await requireUser();
  if (!auth) return { error: "You are signed out. Please sign in again." };
  if (!UUID.test(id)) return { error: "Couldn't find that book." };
  const { error } = await auth.supabase.from("books").delete().eq("id", id);
  if (error) return { error: "Couldn't delete this book. Please try again." };
  refresh();
  return {};
}

// Adds backup books whose id is not already in the database; existing books are never changed.
export async function restoreBooks(
  incoming: unknown[],
): Promise<{ error: string } | { added: number; skipped: number; invalid: number }> {
  const auth = await requireUser();
  if (!auth) return { error: "You are signed out. Please sign in again." };
  const seen = new Set<string>();
  const rows: Record<string, unknown>[] = [];
  let invalid = 0;
  for (const raw of incoming) {
    const item = toItem(raw);
    if (!item || !UUID.test(item.id) || !item.title.trim() || seen.has(item.id)) {
      invalid++;
      continue;
    }
    seen.add(item.id);
    const date = new Date(item.createdAt);
    rows.push({
      id: item.id,
      title: item.title.trim(),
      author: item.author,
      link: item.link,
      status: item.status,
      description: item.description,
      tags: item.tags,
      notes: item.notes,
      rating: item.rating !== null && Number.isInteger(item.rating) && item.rating >= 1 && item.rating <= 5 ? item.rating : null,
      review: item.review,
      created_at: Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString(),
    });
  }
  let added = 0;
  if (rows.length > 0) {
    const { data, error } = await auth.supabase
      .from("books")
      .upsert(rows, { onConflict: "id", ignoreDuplicates: true })
      .select("id");
    if (error) return { error: "Couldn't save the restored books. Please try again." };
    added = data?.length ?? 0;
    refresh();
  }
  return { added, skipped: rows.length - added, invalid };
}
