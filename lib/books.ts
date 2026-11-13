import { createClient } from "./supabase/server";
import { BOOK_COLUMNS, fromRow, type BookRow, type Item } from "./items";

// Reads go through the server client; Row Level Security limits them to the signed-in user's rows.
export async function listBooks(): Promise<Item[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("books")
    .select(BOOK_COLUMNS)
    .order("created_at", { ascending: false });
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
