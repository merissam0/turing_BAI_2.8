-- The Data API only reaches a table if the role has table privileges.
-- Signed-in users get access (Row Level Security still limits them to their own rows);
-- the anon role (signed-out) gets none.
grant select, insert, update, delete on public.books to authenticated;
