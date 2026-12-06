create table if not exists public.blogs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null,
  content text not null,
  image text not null default '',
  video text not null default '',
  category text not null default 'Technology',
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

alter table public.blogs enable row level security;

grant select, insert, update, delete on table public.blogs to service_role;
