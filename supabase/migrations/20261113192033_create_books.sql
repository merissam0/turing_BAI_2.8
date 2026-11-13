-- Books table: one row per book, owned by one user.
create table public.books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null,
  author text not null default '',
  link text not null default '',
  status text not null check (status in ('want-to-read', 'currently-reading', 'read')),
  description text not null default '',
  tags text[] not null default '{}',
  notes text not null default '',
  rating int check (rating between 1 and 5),
  review text not null default '',
  created_at timestamptz not null default now()
);

create index books_user_id_created_at_idx on public.books (user_id, created_at desc);

-- Row Level Security: each signed-in user can only reach their own rows.
alter table public.books enable row level security;

create policy "Users can read their own books"
  on public.books for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Users can add their own books"
  on public.books for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "Users can update their own books"
  on public.books for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Users can delete their own books"
  on public.books for delete to authenticated
  using (user_id = (select auth.uid()));
