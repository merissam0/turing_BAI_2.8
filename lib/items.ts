export const STATUSES = ["want-to-read", "currently-reading", "read"] as const;
export type Status = (typeof STATUSES)[number];

export type Item = {
  id: string;
  title: string;
  // Added after v1 shipped: books saved before it have none, so reading fills in "".
  author: string;
  link: string;
  status: Status;
  description: string;
  tags: string[];
  notes: string;
  // Kept in storage even when status is want-to-read; the UI only shows them when read.
  rating: number | null;
  review: string;
  createdAt: string;
};

export type ItemInput = Pick<
  Item,
  "title" | "author" | "link" | "status" | "description" | "tags"
>;

export const STATUS_LABELS: Record<Status, string> = {
  "want-to-read": "Want to read",
  "currently-reading": "Currently reading",
  read: "Read",
};

export function parseTags(raw: string): string[] {
  const seen = new Set<string>();
  for (const part of raw.split(",")) {
    const tag = part.trim().toLowerCase();
    if (tag) seen.add(tag);
  }
  return [...seen];
}

// Empty is allowed. Otherwise returns a normalised http(s) URL, or null if invalid.
export function normaliseLink(raw: string): string | null {
  const value = raw.trim();
  if (!value) return "";
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

// "12 Oct 2026" in the browser's locale; empty if the stored value isn't a valid date.
export function formatAdded(createdAt: string): string {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

// Validates one stored/imported entry and returns it as an Item, or null if it is not a book.
// `author` is optional on input (older data lacks it) and defaults to "".
export function toItem(value: unknown): Item | null {
  if (typeof value !== "object" || value === null) return null;
  const v = value as Record<string, unknown>;
  const valid =
    typeof v.id === "string" &&
    typeof v.title === "string" &&
    (v.author === undefined || typeof v.author === "string") &&
    typeof v.link === "string" &&
    (STATUSES as readonly unknown[]).includes(v.status) &&
    typeof v.description === "string" &&
    Array.isArray(v.tags) &&
    v.tags.every((t) => typeof t === "string") &&
    typeof v.notes === "string" &&
    (v.rating === null || typeof v.rating === "number") &&
    typeof v.review === "string" &&
    typeof v.createdAt === "string";
  if (!valid) return null;
  return { ...(v as Omit<Item, "author">), author: typeof v.author === "string" ? v.author : "" };
}

// A row of the Supabase `books` table (snake_case columns).
export type BookRow = {
  id: string;
  title: string;
  author: string;
  link: string;
  status: Status;
  description: string;
  tags: string[];
  notes: string;
  rating: number | null;
  review: string;
  created_at: string;
};

export function fromRow(row: BookRow): Item {
  const { created_at, ...rest } = row;
  return { ...rest, createdAt: created_at };
}

export const BOOK_COLUMNS = "id,title,author,link,status,description,tags,notes,rating,review,created_at";
