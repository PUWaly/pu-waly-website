create table if not exists public.community133 (
 id uuid primary key, item jsonb not null, attachment jsonb
);
alter table public.community133 enable row level security;
revoke all on public.community133 from public, anon, authenticated;
grant select,insert,update,delete on public.community133 to service_role;
