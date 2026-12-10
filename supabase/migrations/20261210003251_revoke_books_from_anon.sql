-- Supabase default privileges can give the anon role (signed-out) access to new tables.
-- Revoke it explicitly so this table never depends on that default; only `authenticated` has grants.
revoke all on public.books from anon;
