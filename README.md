# Reading List

A small, single-user reading list for books, built with Next.js (App Router), TypeScript and Tailwind CSS. It runs locally only, with no backend and no accounts. Your list is saved in your browser.

![Reading List screenshot](docs/screenshot.png)

On a phone-width screen (393 px wide, the iPhone 16 size in the browser's device mode) the form fields stack into a single column:

<img src="docs/screenshot-phone.png" width="300" alt="Reading List on a phone-width screen: the add-book form with fields stacked in one column">

## What it does

- **Add a book** with a title, author, link, status, description and tags (for example `nonfiction, science fiction`).
- **Statuses:** Want to read, Currently reading, Read.
- **Open a book** at its own address (`/books/<id>`) to edit its title, author, link, status, description, tags and notes. Once a book is marked Read you can also add a 1–5 star rating and a review.
- **Delete** a book from its page.
- **Find books** with a search box (matches title or author) and status and tag filters, which can be combined, and sort the list by newest, oldest or title A–Z.
- **At a glance:** each row shows the status, a star rating for read books, the tags and the date added. The top of the page summarises the list, for example "5 books · 1 read · 1 currently reading".
- **Back up your list:** a "Download backup" button at the bottom of the home page saves your books as a JSON file, since browser storage can be cleared. "Restore from backup" reads that file back and adds any books not already in the list; it never overwrites or removes existing books.
- **Friendly empty and not-found states:** a message when the list is empty or no books match the filters, and a "not found" page for an unknown book or address.
- **Responsive layout:** a single centred column with large tap targets, designed for a laptop and a phone.

If you switch a book back from Read, its rating and review are hidden but kept, so nothing is lost by accident.

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

Other scripts: `npm run build` (production build), `npm run lint`.

## How data is saved

Books are stored in the browser's `localStorage` as one JSON array under a single versioned key (`reading-list:v1`). Created books, edits and deletions are still there after a reload and after closing and reopening the tab.

I compared the options with sources from MDN (Web Storage API, Storage quotas and eviction criteria, IndexedDB API, HTTP cookies):

| Option | Why it was / wasn't chosen |
|---|---|
| **localStorage** (chosen) | Survives closing the tab, about 5 MiB per origin (plenty for a personal list), no library needed, and simple JSON in and out. |
| sessionStorage | Cleared when the tab closes, so it fails the persistence requirement. |
| IndexedDB | Works, but is asynchronous and transactional, and is meant for larger structured data than this app has. |
| Cookies | About 4 KB each and sent with every request, so unsuitable for a list of books. |

Caveats: browsers can evict site data under disk pressure or if you clear it, and private windows don't keep localStorage. All storage access lives in `lib/storage.ts` and is wrapped in try/catch, so a blocked or full store shows an error instead of crashing.

## Database migrations

Every change to the database structure is a migration file in `supabase/migrations/`, not a manual edit in the Supabase dashboard. The history so far:

| Migration | What it does |
|---|---|
| `20261113192033_create_books.sql` | Creates the `books` table (each row has a `user_id` owner), turns on Row Level Security, and adds select/insert/update/delete policies so a user can only reach their own rows. |

Apply them to your linked project with the Supabase CLI:

```bash
supabase login
supabase link --project-ref <your-project-ref>
supabase db push --remote
```

`--remote` is needed with this CLI version; without it the command targets a local Docker database. To change the schema, create a new file with `supabase migration new <name>`, write the SQL, and push it the same way.

## Project layout

- `app/`: routes. `/` is the list, `/books/[id]` is the detail page, and `not-found.tsx` handles unknown addresses.
- `app/icon.svg`: the favicon (a bookmark on an oxblood square).
- `components/`: the list with search, filters and sort (`Library`), the add form, the detail and edit form (`BookDetail`), the header wordmark and the home-page masthead, and small shared pieces such as the star rating.
- `lib/items.ts`: the Item type, statuses, tag parsing and link normalisation.
- `lib/storage.ts`: the only code that touches `localStorage`.
- `lib/useItems.ts`: a React hook that reads the stored list without server/client mismatches.
- `AGENTS.md`: project notes and rules for the coding agent.

## Built with Claude Code

The app was built one feature at a time with Claude Code, guided by `AGENTS.md`, with a commit at each stable state: shell and pages, create/edit/delete with persistence, search and filters, the "currently reading" status, the `/books` URL rename, date added and sorting, backup export and restore, and an author field (searchable). Two larger visual passes were done on their own branches: an editorial design pass (serif headings, small-caps labels, star ratings) and a polish pass (wordmark with a bookmark ornament, masthead, calmer add form, empty state, sectioned detail page, favicon).

## Design

An editorial look: Source Serif 4 for titles and headings, Geist for body text and controls, a warm paper background with ink-coloured text, hairline rules and a single oxblood accent. There is no dark mode yet.
