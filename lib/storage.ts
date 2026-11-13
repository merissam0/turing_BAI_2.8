import { toItem, type Item, type ItemInput } from "./items";

// Versioned key: bump the suffix if the stored shape ever changes.
const STORAGE_KEY = "reading-list:v1";

type Listener = () => void;
const listeners = new Set<Listener>();

// getSnapshot must return a stable reference while nothing changed, so cache by raw string.
let cachedRaw: string | null | undefined;
let cachedItems: Item[] = [];

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function parse(raw: string | null): Item[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? data.flatMap((d) => toItem(d) ?? []) : [];
  } catch {
    return [];
  }
}

export function getItems(): Item[] {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedItems = parse(raw);
  }
  return cachedItems;
}

// Returns false if the browser refused the write (quota, private mode, blocked storage).
function writeItems(items: Item[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    return false;
  }
  listeners.forEach((l) => l());
  return true;
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  // Other tabs fire "storage"; keep this tab in sync with them.
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function addItem(input: ItemInput): Item | null {
  const item: Item = {
    ...input,
    id: crypto.randomUUID(),
    notes: "",
    rating: null,
    review: "",
    createdAt: new Date().toISOString(),
  };
  return writeItems([item, ...getItems()]) ? item : null;
}

export function updateItem(id: string, patch: Partial<Omit<Item, "id" | "createdAt">>): boolean {
  const items = getItems();
  if (!items.some((i) => i.id === id)) return false;
  return writeItems(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));
}

export function deleteItem(id: string): boolean {
  return writeItems(getItems().filter((i) => i.id !== id));
}

// Adds backup items whose id is not already in the list; existing books are never changed.
// Returns null if the browser refused the write.
export function mergeItems(incoming: Item[]): { added: number; skipped: number } | null {
  const existing = getItems();
  const have = new Set(existing.map((i) => i.id));
  const fresh: Item[] = [];
  for (const item of incoming) {
    if (have.has(item.id)) continue;
    have.add(item.id);
    fresh.push(item);
  }
  if (fresh.length > 0 && !writeItems([...existing, ...fresh])) return null;
  return { added: fresh.length, skipped: incoming.length - fresh.length };
}
