import { toItem, type Item } from "./items";

// Shape of the backup file. Bump `version` if it ever changes.
export type Backup = {
  app: "reading-list";
  version: 1;
  exportedAt: string;
  items: Item[];
};

export function buildBackup(items: Item[]): Backup {
  return { app: "reading-list", version: 1, exportedAt: new Date().toISOString(), items };
}

export function backupFilename(date = new Date()): string {
  return `reading-list-backup-${date.toISOString().slice(0, 10)}.json`;
}

export type ParsedBackup = { items: Item[]; invalid: number } | { error: string };

// Reads backup text. Entries that are not valid books are dropped and counted; a file that is
// not a Reading List backup at all is rejected.
export function parseBackup(text: string): ParsedBackup {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { error: "That file isn't valid JSON, so it can't be a Reading List backup." };
  }
  const d = data as Partial<Backup> | null;
  if (typeof d !== "object" || d === null || d.app !== "reading-list" || !Array.isArray(d.items)) {
    return { error: "That file isn't a Reading List backup." };
  }
  if (d.version !== 1) {
    return { error: "That backup was made by a different version of the app and can't be read." };
  }
  const items = d.items.flatMap((i) => toItem(i) ?? []);
  return { items, invalid: d.items.length - items.length };
}
