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
- Supabase for auth (email/password via `/sign-up` or the dashboard, plus GitHub) and data.
  Env vars in `.env.local` (gitignored; see `.env.example`): `NEXT_PUBLIC_SUPABASE_URL`,
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Never use the service-role key in the app.
- No user data in localStorage or sessionStorage.

## Run and check
- `npm run dev` to run (http://localhost:3000); `npm run build` and `npm run lint` to check.
- Before committing, `npx tsc --noEmit`, `npm run lint` and `npm run build` should all pass.
  If `PageProps`/`LayoutProps` types are missing, run `npx next typegen`.

## Rules
- Use the App Router, not the Pages Router.
- Do not add new libraries without asking first.
- Build one feature at a time; commit at each stable state.
- Every database change is a new file in `supabase/migrations/` (`supabase migration new <name>`),
  applied with `supabase db push --remote` (without `--remote` this CLI targets a local Docker DB).
  Any new table holding user data must enable RLS with owner-only policies and grant only to `authenticated`.
- After each feature, update this file (pages, data, decisions, code layout) before committing.
  Keep the Next.js block above as it is.
- Risky or wide changes (e.g. the design pass) go on a branch; small verified ones can go
  straight to `main`.
- Merge each branch in one place only: push it, open a PR on GitHub, merge it there, then
  `git checkout main && git pull`. Do not also merge it locally (that caused extra merge
  commits earlier). Never force-push. Delete a branch, locally and on GitHub, once it is merged.

## Data
- Books live in the Supabase table `public.books` (see `supabase/migrations/`), one row per book,
  owned by `user_id` (defaults to `auth.uid()`; the app never sends it). RLS is on with
  select/insert/update/delete policies `user_id = auth.uid()`; only `authenticated` has table grants.
- Item (app type, camelCase): id, title, author, link, status (want-to-read | currently-reading | read),
  description, tags[], notes, rating (1-5, only when read), review, createdAt. DB columns are
  snake_case (`created_at`); `fromRow` in `lib/items.ts` maps rows to Items.
- Statuses live in one list (`STATUSES`/`STATUS_LABELS` in `lib/items.ts`); the type,
  validation, the DB check constraint and all dropdowns derive from it, so add a status there and in a new migration.
- Writes go through server actions in `app/(private)/actions.ts`, which re-check the user and re-validate input.
- The backup file has its own format version (`version: 1` in `lib/backup.ts`). Restore rejects any
  other version. `toItem` still treats `author` as optional so old backup files load with `author: ""`.
  Restore inserts only ids not already in the database (ids must be UUIDs).

## Pages
- `/login` also has "Continue with GitHub" (`signInWithGitHub` -> Supabase OAuth -> `app/auth/callback/route.ts` exchanges the code for a session).
  `proxy.ts` keeps `/auth/callback` public. GitHub OAuth app + provider are configured in the GitHub/Supabase dashboards, not in code.
- `/forgot-password` (public, `requestPasswordReset` -> `auth.resetPasswordForEmail`, same answer for any address) emails a link to
  `/auth/callback?next=/reset-password`; the callback only accepts that one `next`. `/reset-password` is NOT public: it needs the recovery
  session (proxy + server check) and `updatePassword` calls `auth.updateUser`. `lib/origin.ts` `getOrigin()` builds email/redirect URLs.
- `/sign-up`: self-service registration (`components/SignUpForm.tsx`, `signUp` in `app/sign-up/actions.ts`, Supabase `auth.signUp`, min 8 chars).
  "Confirm email" is ON: the emailed link returns to `/auth/callback`, which exchanges the code for a session. `proxy.ts` treats `/login`,
  `/sign-up` and `/forgot-password` as public auth pages (signed-in visitors are sent to `/`); the callback failure goes to `/login?error=callback`.
- `/login`: email/password sign-in (`components/LoginForm.tsx`, actions in `app/login/actions.ts`). `proxy.ts` redirects
  every signed-out request to `/login` (and signed-in visitors away from it); `app/(private)/layout.tsx` re-checks
  the user on the server. `SignOutButton` (header, in `<Suspense>`) shows the email and signs out.
- `/` and `/books/[id]` live in the `app/(private)/` route group and are server components that read from Supabase
  and pass `items` as props to the client components. `(private)/layout.tsx` sets `export const instant = false`
  (cacheComponents is on and the route depends on the user's cookies).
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
  `/books/[id]` sets the book's own title server-side in `generateMetadata` (falls back to "Book").
- The URL says `books`, but internal names (`lib/items.ts`, the `Item` type)
  still say "item". Leave them unless asked to rename.

## Decisions
- Title, author, link and status are editable on the detail page too.
- Only the title is required. Link is optional; `https://` is added if missing, and
  anything that is not an http(s) address is rejected.
- Search is server-side: `/?q=` -> `listBooks(q)` uses `ilike` on title/author in Supabase (wildcards escaped); status, tag and sort stay
  client-side over the returned rows. `getSummary()` supplies whole-list counts and tags; backup download uses the `exportBooks` action.
- If status changes from read to anything else, hide rating/review but keep the stored
  values so nothing is lost by accident.
- Design direction: editorial. Source Serif 4 for titles and headings, Geist for body and
  controls; small-caps `label-caps` utility (in `globals.css`) for labels and status;
  ratings shown as stars (`components/Stars.tsx`); boxed inputs; 44px minimum tap targets;
  680px centred column; paper background `#faf7f2`, ink `#1f1b16`, muted `#6b6258`,
  hairline rules `#ddd5c8`, oxblood accent `#8a2d1f`. No status dots. Dark mode: `[data-theme="dark"]` overrides the colour variables in `globals.css` (bg `#171410`, ink `#ece6db`, muted `#a39a8d`, rule `#4a4237`, accent `#e0826e`);
  `--surface`/`--surface-soft` replace the old white tints. The add form stays always open on `/`.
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
- Status/tag filter and sort state is plain React state, so it resets on reload; the search text lives in the URL (`?q=`).
- Theme: light/dark only, default follows the system until the toggle is used. Stored in a `theme` cookie (not localStorage; read client-side only, never in the root layout, which would make every page dynamic).
- Persistence: Supabase (Postgres) with Row Level Security, replacing the earlier localStorage version
  (which was chosen over sessionStorage, IndexedDB and cookies). Accounts come from `/sign-up`, the Supabase dashboard, or GitHub.

## Code layout
- `proxy.ts` + `lib/supabase/proxy.ts`: session refresh and redirect. `lib/supabase/server.ts`: cookie-based server client.
- `lib/books.ts`: `listBooks(search)`/`getBook`/`getSummary` (reads). `app/(private)/actions.ts`: add/update/delete/restore/`exportBooks`.
- `lib/origin.ts`: `getOrigin()` for links in emails and OAuth redirects.
- Auth pages: `app/login/` (+ `signIn`/`signOut`/`signInWithGitHub`), `app/sign-up/`, `app/forgot-password/`, `app/reset-password/`,
  each with an `actions.ts`; `app/auth/callback/route.ts` finishes GitHub, email-confirmation and reset links.
- `lib/items.ts`: Item type, `fromRow`, `toItem` validator, tag parsing, link normalisation.
- `lib/backup.ts`: backup file shape, builder, filename and `parseBackup`. No storage access.
- `components/`: `ThemeToggle` (header light/dark button; sets `data-theme` on `<html>`, saves a `theme` cookie; an inline script in `app/layout.tsx` applies cookie-or-system theme before first paint, so the layout stays static), `Library` (list + filters), `AddBookForm`, `BookDetail` (edit form, delete), `BackupSection`,
  `PasswordInput` (password box with a show/hide eye button, used by every password field), `LoginForm`, `SignUpForm`, `ForgotPasswordForm`, `ResetPasswordForm`, `SignOutButton`, `Masthead`, `Field`, `Stars`, `NotFoundMessage`, `Wordmark`.
- `supabase/migrations/`: schema history (create_books, grant_books_to_authenticated).
