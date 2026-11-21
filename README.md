# Reading List

A small, single-user reading list for books, built with Next.js (App Router), TypeScript and Tailwind CSS. Each user signs in with email and password (Supabase Auth) and has a private list stored in Supabase. It runs locally (`npm run dev`).

**App chosen:** the existing Reading List app (not the notes app or a new one), extended from a browser-only app into a full-stack app with a database and authentication.

**Optional tasks delivered** (each on its own branch and merged pull request):

1. *Track database changes with migrations*: [PR #2](https://github.com/TuringCollegeSubmissions/mmolin-BAI.2.8/pull/2). See [Database migrations](#database-migrations).
2. *Server-side search*: [PR #4](https://github.com/TuringCollegeSubmissions/mmolin-BAI.2.8/pull/4). See [Server-side search](#server-side-search-optional-task).
3. *GitHub social login*: [PR #5](https://github.com/TuringCollegeSubmissions/mmolin-BAI.2.8/pull/5). See [GitHub login](#github-login-optional-task).
4. *Self-service sign-up*: [PR #8](https://github.com/TuringCollegeSubmissions/mmolin-BAI.2.8/pull/8). See [Self-service sign-up](#self-service-sign-up-optional-task).
5. *Password-reset email flow*: [PR #9](https://github.com/TuringCollegeSubmissions/mmolin-BAI.2.8/pull/9). See [Forgot password](#forgot-password-optional-task).

![Reading List screenshot: the signed-in home page](docs/screenshot.png)

## What it does

- **Add a book** with a title, author, link, status, description and tags (for example `nonfiction, science fiction`).
- **Statuses:** Want to read, Currently reading, Read.
- **Open a book** at its own address (`/books/<id>`) to edit its title, author, link, status, description, tags and notes. Once a book is marked Read you can also add a 1–5 star rating and a review.
- **Delete** a book from its page.
- **Find books** with a search box (matches title or author, searched in Supabase) and status and tag filters, which can be combined, and sort the list by newest, oldest or title A–Z.
- **At a glance:** each row shows the status, a star rating for read books, the tags and the date added. The top of the page summarises the list, for example "5 books · 1 read · 1 currently reading".
- **Sign in and out:** a sign-in page (email/password, or "Continue with GitHub"), a sign-up page, and a "Sign out" button in the header once signed in. Signed-out visitors are redirected to `/login` from every other page.
- **Show/hide password:** every password box has an eye button to reveal what you typed, so you can check it before submitting.
- **Private by account:** every book belongs to the user who created it, and a user only ever sees their own books.
- **Back up your list:** a "Download backup" button at the bottom of the home page saves your books as a JSON file. "Restore from backup" reads that file back into the signed-in account and adds any books not already there; it never overwrites or removes existing books.
- **Friendly empty and not-found states:** a message when the list is empty or no books match the filters, and a "not found" page for an unknown book or address.
- **Responsive layout:** a single centred column with large tap targets, designed for a laptop and a phone.

If you switch a book back from Read, its rating and review are hidden but kept, so nothing is lost by accident.

## Run it locally

1. Create a free project at [supabase.com](https://supabase.com).
2. Copy `.env.example` to `.env.local` and fill in two values from the Supabase dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL`: Project Settings → API (the Project URL).
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: Project Settings → API Keys (the `sb_publishable_…` key). Never put the secret/service-role key in this app.
3. Create the database with the migrations (see below): `supabase login`, `supabase link --project-ref <ref>`, `supabase db push --remote`.
4. Create a test account: dashboard → Authentication → Users → Add user → Create new user, with an email and password and "Auto Confirm User" ticked. (You can also register on the app's own `/sign-up` page.)
5. Run the app:

```bash
npm install
npm run dev
```

Then open http://localhost:3000 and sign in. Other scripts: `npm run build` (production build), `npm run lint`.

## How data is saved and kept private

- **Auth:** Supabase Auth handles email and password; the app never stores or checks passwords itself. The session lives in cookies.
- **Route protection:** `proxy.ts` redirects signed-out requests to `/login`, and the private layout (`app/(private)/layout.tsx`) checks the user again on the server before anything renders. Every server action also checks the user.
- **Data:** one table, `books`. Each row has a `user_id` column holding the owner's id (from Authentication → Users), filled in by the database from the signed-in session when a row is inserted. Other columns: `id` (the book's own unique id), `title`, `author`, `link`, `status`, `description`, `tags` (a list), `notes`, `rating` (1–5), `review`, `created_at`.
- **Row Level Security** is on for `books`: select/insert/update/delete policies only allow rows where `user_id` equals the signed-in user, so one user cannot reach another's rows even by calling Supabase's API directly. Signed-out (anon) requests have no access at all.
- **No browser storage:** no `localStorage` or `sessionStorage` is used; everything is in Supabase.

Check that each row belongs to the right user (SQL Editor, `select user_id, title from books order by user_id;`): the two accounts' books carry two different `user_id` values, matching the ids in Authentication → Users.

![SQL Editor showing books grouped by user_id for two accounts](docs/rls-query.png)

How a book is created: the add form calls the `addBook` server action, which checks you are signed in, validates the fields, and inserts a row; the database stamps it with your `user_id` and a `created_at`. The page then re-reads your rows from Supabase.

## Forgot password (optional task)

The sign-in page has a "Forgot your password?" link to `/forgot-password`. Enter your email and Supabase Auth sends a reset email (`auth.resetPasswordForEmail`, in `app/forgot-password/actions.ts`). The page always answers "If an account exists for this address, we sent a link", whether or not the address is registered, so it can't be used to find out who has an account.

The link in the email goes through Supabase and returns to `/auth/callback?next=/reset-password`. The callback swaps the one-time code for a short-lived session cookie and forwards to `/reset-password` (only `/reset-password` is accepted as a `next` destination). That page, which signed-out visitors can't open (`proxy.ts` and a server check both redirect them to `/login`), asks for a new password twice (at least 8 characters) and calls `auth.updateUser({ password })`. Afterwards the user is signed in and lands on `/`. The old password stops working.

Setup: the same Redirect URLs as sign-up (`http://localhost:3000/**`). To test locally, use a test account with an email address you can open, request the link, open it in the same browser, set a new password, then sign out and sign in with it. Supabase's built-in email sender is rate-limited, so wait a few minutes if you see "Too many emails were sent".

Delivered on its own branch (`forgot-password`) and merged through [pull request #9](https://github.com/TuringCollegeSubmissions/mmolin-BAI.2.8/pull/9).

## Self-service sign-up (optional task)

New users can register themselves at `/sign-up` with an email address and a password (at least 8 characters); the sign-in page links to it. Nothing is created by hand in the dashboard.

How it works: the form calls the `signUp` server action (`app/sign-up/actions.ts`), which uses Supabase Auth (`auth.signUp`). With **Confirm email** turned on (Authentication → Sign In / Providers → Email), Supabase sends a confirmation email and the page says "Check your inbox". The link in that email goes through Supabase and back to `/auth/callback` (the same route GitHub login uses), which swaps the one-time code for a session cookie and sends the new user to `/`. Until the link is opened the account can't sign in. If the address is already registered, the form says so, and a weak or too-short password is rejected. If Confirm email is off, sign-up signs the user in immediately.

Setup: Confirm email on, and Authentication → URL Configuration with Site URL `http://localhost:3000` and `http://localhost:3000/**` in Redirect URLs (the same entries GitHub login needs). Supabase's built-in email sender is rate-limited to a few emails per hour, so repeated sign-ups can show "Too many emails were sent"; wait a few minutes. Open the confirmation link in the same browser that submitted the form.

Delivered on its own branch (`sign-up`) and merged through [pull request #8](https://github.com/TuringCollegeSubmissions/mmolin-BAI.2.8/pull/8).

## GitHub login (optional task)

The sign-in page also has a "Continue with GitHub" button, next to email/password. Both methods end in the same private area, and each account sees only its own books (Row Level Security works on the user id, whichever way you signed in).

How it works: the button calls the `signInWithGitHub` server action (`app/login/actions.ts`), which asks Supabase Auth for a GitHub sign-in address and redirects there. After you approve, GitHub returns to Supabase, which returns to `/auth/callback` (`app/auth/callback/route.ts`) with a one-time code. That route swaps the code for a session cookie and sends you to `/`. `proxy.ts` leaves `/auth/callback` open because no session exists yet at that point; everything else in the private area is still protected. No GitHub secret lives in this app.

Setup (once):
1. On GitHub: Settings → Developer settings → OAuth Apps → New OAuth App. Homepage URL `http://localhost:3000`; Authorization callback URL `https://<your-project-ref>.supabase.co/auth/v1/callback`. Generate a client secret.
2. In the Supabase dashboard: Authentication → Sign In / Providers → GitHub: enable it and paste the Client ID and Client Secret.
3. Authentication → URL Configuration: set Site URL to `http://localhost:3000` and add `http://localhost:3000/**` to Redirect URLs.

Note: if the GitHub account's verified email matches an existing email/password user, Supabase links them to the same user, so they share one list. To check that accounts are separate, use a GitHub account with a different email.

Delivered on its own branch (`github-login`) and merged through [pull request #5](https://github.com/TuringCollegeSubmissions/mmolin-BAI.2.8/pull/5).

## Server-side search (optional task)

The search box on the home page queries Supabase directly. Typing (after a short pause) puts the text in the address (`/?q=dune`); the server then asks the database for only the matching rows with `title ILIKE '%dune%' OR author ILIKE '%dune%'` (`listBooks` in `lib/books.ts`), so the browser never filters books by text. Row Level Security still applies, so a search only ever sees the signed-in user's books. `%`, `_`, quotes and commas typed in the box are escaped so they are matched literally. The status and tag filters and the sort stay in the browser and work on the rows the search returned. The masthead counts and tag list come from a separate light query (`getSummary`), so they don't change while searching, and "Download backup" now fetches the full list when clicked.

Delivered on its own branch (`search-server-side`) and merged through [pull request #4](https://github.com/TuringCollegeSubmissions/mmolin-BAI.2.8/pull/4).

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

- `app/(private)/`: the protected area. `page.tsx` is the list, `books/[id]` the detail page, `actions.ts` the server actions (add, update, delete, restore), and `layout.tsx` the server-side sign-in check.
- `app/sign-up/`: the sign-up page and its `signUp` action.
- `app/forgot-password/` and `app/reset-password/`: request a reset email, then choose a new password.
- `app/login/`: the sign-in page and the sign-in/sign-out/GitHub actions. `app/auth/callback/route.ts`: finishes GitHub sign-in and email confirmation.
- `proxy.ts` and `lib/supabase/`: session refresh and redirect for signed-out visitors, plus the server Supabase client.
- `lib/books.ts`: reads books from Supabase. `lib/items.ts`: the Item type, statuses, tag parsing and link normalisation. `lib/backup.ts`: the backup file format.
- `components/`: the list with search, filters and sort (`Library`), the add form, the detail and edit form (`BookDetail`), the login form, the header wordmark and the home-page masthead, and small shared pieces such as the star rating.
- `supabase/migrations/`: the full history of the database structure.
- `app/icon.svg`: the favicon. `AGENTS.md`: project notes and rules for the coding agent.

## Built with Claude Code

The app was built one feature at a time with Claude Code, guided by `AGENTS.md`, with a commit at each stable state: shell and pages, create/edit/delete with persistence, search and filters, the "currently reading" status, the `/books` URL rename, date added and sorting, backup export and restore, and an author field (searchable). Two larger visual passes were done on their own branches: an editorial design pass (serif headings, small-caps labels, star ratings) and a polish pass (wordmark with a bookmark ornament, masthead, calmer add form, empty state, sectioned detail page, favicon).

## Design

An editorial look: Source Serif 4 for titles and headings, Geist for body text and controls, a warm paper background with ink-coloured text, hairline rules and a single oxblood accent. There is no dark mode yet.
