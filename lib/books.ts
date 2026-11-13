import { createClient } from "./supabase/server";
import { BOOK_COLUMNS, fromRow, type BookRow, type Item } from "./items";

// Reads go through the server client; Row Level Security limits them to the signed-in user's rows.
// With `search`, the database returns only books whose title or author contains the text
// (case-insensitive); the browser does no matching.
export async function listBooks(search = ""): Promise<Item[]> {
  const supabase = await createClient();
  let query = supabase.from("books").select(BOOK_COLUMNS).order("created_at", { ascending: false });
  const term = search.trim();
  if (term) {
    // Escape LIKE wildcards, then quote the pattern so commas/parentheses can't break the filter.
    const pattern = `%${term.replace(/[\\%_]/g, "\\$&")}%`.replace(/[\\"]/g, "\\$&");
    query = query.or(`title.ilike."${pattern}",author.ilike."${pattern}"`);
  }
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data as BookRow[]).map(fromRow);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getBook(id: string): Promise<Item | null> {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("books").select(BOOK_COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? fromRow(data as BookRow) : null;
}

export type Summary = { total: number; read: number; current: number; tags: string[] };

// Whole-list numbers for the masthead and tag filter, read from two light columns only so they
// don't change while a search is active.
export async function getSummary(): Promise<Summary> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("books").select("status,tags");
  if (error) throw new Error(error.message);
  const rows = data as { status: string; tags: string[] }[];
  return {
    total: rows.length,
    read: rows.filter((r) => r.status === "read").length,
    current: rows.filter((r) => r.status === "currently-reading").length,
    tags: [...new Set(rows.flatMap((r) => r.tags))].sort(),
  };
}
