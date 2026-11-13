<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project: Reading List

A small single-user reading list for books. Add a book with a title, link and status
(author, description and tags can be added at creation or later); open its detail page to edit
title, author, link, status, description, tags, notes and (once read) a rating and review.

## Stack
- Next.js (App Router), TypeScript, Tailwind CSS

## Constraints
- Runs locally only: `npm run dev`, viewed at http://localhost:3000
- No deployment step and no public URL
- No backend and no user accounts
- Data persists in the browser via localStorage (chosen after comparing sessionStorage,
  IndexedDB and cookies; see Data below)

## Run and check
- `npm run dev` to run (http://localhost:3000); `npm run build` and `npm run lint` to check.
- Before committing, `npx tsc --noEmit`, `npm run lint` and `npm run build` should all pass.
  If `PageProps`/`LayoutProps` types are missing, run `npx next typegen`.

## Rules
- Use the App Router, not the Pages Router.
- Do not add new libraries without asking first.
- Build one feature at a time; commit at each stable state.
- All localStorage access goes through `lib/storage.ts` only, wrapped in try/catch.
- After each feature, update this file (pages, data, decisions, code layout) before committing.
  Keep the Next.js block above as it is.
- Risky or wide changes (e.g. the design pass) go on a branch; small verified ones can go
  straight to `main`.
- Merge each branch in one place only: push it, open a PR on GitHub, merge it there, then
  `git checkout main && git pull`. Do not also merge it locally (that caused extra merge
  commits earlier). Never force-push. Delete a branch, locally and on GitHub, once it is merged.

## Data
- Items are stored as a JSON array under one versioned localStorage key.
- Item: id, title, author, link, status (want-to-read | currently-reading | read), description, tags[], notes,
  rating (1-5, only when read), review, createdAt.
- Statuses live in one list (`STATUSES`/`STATUS_LABELS` in `lib/items.ts`); the type,
  validation and all dropdowns derive from it, so add a status there only.
- Stored data is validated on read; invalid entries are dropped and corrupt JSON gives an
  empty list. Additive changes keep the key `reading-list:v1`; a breaking shape change
  needs a new key version.
- `author` was added after the first release, so it is optional on read: stored books and
  backup files without it load with `author: ""` (via `toItem` in `lib/items.ts`). Never make a
  new field required in validation, or existing books silently disappear. Author is optional
  in the forms too (only the title is required).
- The backup file has its own format version (`version: 1` in `lib/backup.ts`), separate from
  the localStorage key version. Restore rejects any other version, so if either shape changes
  in a breaking way, bump the relevant version and handle old files deliberately.

## Pages
- `/` list page: add form, list, filters (status, title-or-author search, tag), sort, empty state.
- `/` also ends with a "Back up your list" section (`components/BackupSection.tsx`): a
  "Download backup" button (disabled when the list is empty) saving `reading-list-backup-<date>.json`,
  and a "Restore from backup" file picker. Restore merges by id: books already present are kept
  untouched and only new ids are added (never replaces). A file that is not a Reading List backup
  shows an error and changes nothing; invalid entries inside a good file are dropped and counted.
- `/books/[id]` detail page: edit all fields, delete; friendly "not found" for unknown ids.
- `app/not-found.tsx`: friendly 404 for any other unknown address.
- `app/error.tsx`: friendly fallback for unexpected render errors. In this Next version the
  recovery prop is `retry` (docs recommend it over `reset`); the app has no `global-error.tsx`.
- Tab titles: root layout uses a title template (`%s · Reading List`, default `Reading List`);
  `/books/[id]` exports a static "Book" title, and `BookDetail` sets `document.title` to the
  book's own title once it loads (the data only exists in the browser).
- The URL says `books`, but internal names (`lib/items.ts`, `useItems`, the `Item` type)
  still say "item". Leave them unless asked to rename.

## Decisions
- Title, author, link and status are editable on the detail page too.
- Only the title is required. Link is optional; `https://` is added if missing, and
  anything that is not an http(s) address is rejected.
- List filters: status, search (case-insensitive match on title or author), and tag.
- If status changes from read to anything else, hide rating/review but keep the stored
  values so nothing is lost by accident.
- Design direction: editorial. Source Serif 4 for titles and headings, Geist for body and
  controls; small-caps `label-caps` utility (in `globals.css`) for labels and status;
  ratings shown as stars (`components/Stars.tsx`); boxed inputs; 44px minimum tap targets;
  680px centred column; paper background `#faf7f2`, ink `#1f1b16`, muted `#6b6258`,
  hairline rules `#ddd5c8`, oxblood accent `#8a2d1f`. No status dots. No dark mode yet
  (deliberately left out). The add form stays always open on `/`.
- List rows show the author, tags and the added date (from `createdAt`, via `formatAdded`) on one muted
  italic second line; the detail page shows the date beside the status. Display only.
- Visual polish: wordmark ("Reading List", semibold serif, no italics) with a small bookmark-ribbon SVG ornament (`components/Wordmark.tsx`);
  home masthead with tagline and a live count summary (`components/Masthead.tsx`); the add
  form is a soft card with title/status and link/tags paired; the empty state is a small
  line-art book with "Your shelf is empty"; list rows tint on hover; the detail page is split
  into About / Notes / Your verdict sections. The favicon is `app/icon.svg` (paper bookmark on an oxblood square); the default `favicon.ico`
  and the unused starter SVGs (and so the `public/` folder) were removed.
- The list has a sort dropdown (newest first by default, oldest first, title A–Z). Sorting is
  display only and does not reorder stored data.
- Filter and sort state is plain React state, so it resets on reload (not in the URL).
- Persistence: localStorage, chosen after comparing the options below. Sources: MDN Web
  Storage API, Storage quotas and eviction, IndexedDB API and HTTP cookies pages.
- localStorage is read on the client only (server has none), to avoid hydration mismatches.

### Storage options considered

| Option | What it can do | Limits | Chosen? |
|---|---|---|---|
| sessionStorage | Key/value storage in the browser. Survives a reload. | Cleared when the tab closes; scoped to one tab. About 5 MiB. | No. Loses data when the tab closes. |
| localStorage | Same key/value storage. Survives closing and reopening the browser. | About 5 MiB per origin, synchronous, stores strings (we use JSON). Cleared if the user wipes site data; not kept in private windows. | Yes. Meets the requirement with no library. |
| Cookies | Small values the browser sends to a server. | About 4 KB each, sent with every request. | No. Too small, and there is no server. |
| IndexedDB | Full in-browser database with indexes, transactions and large capacity. | Asynchronous and more complex to code. | No. Works, but is more than a small list needs. |

Why localStorage: it is the simplest option that survives closing the tab, and it needs no
new library.

## Code layout
- `lib/backup.ts`: backup file shape (`{app, version, exportedAt, items}`), builder, filename and
  `parseBackup` (validates with `toItem`). No storage access; the download uses a Blob in the browser, not localStorage.
- `lib/items.ts`: Item type, `toItem` validator (fills in `author`), tag parsing, link normalisation (no storage access).
- `lib/storage.ts`: the only file touching localStorage (key `reading-list:v1`), try/catch
  everywhere; exposes getItems/subscribe/addItem/updateItem/deleteItem/mergeItems (used by restore). Writes return a
  failure value so the UI can show an error.
- `lib/useItems.ts`: `useSyncExternalStore` hook; returns `null` before hydration so pages
  show "Loading" rather than flashing the empty or not-found state.
- `components/`: `Library` (list + filters), `AddBookForm`, `BookDetail` (edit form, delete),
  `Field` (labelled input wrapper + shared input class), `Stars`, `NotFoundMessage`.
- `/books/[id]` reads the id with `useParams` inside `<Suspense>`; awaiting `params` in the
  server page breaks `next build` in this Next version.
