-- Run this once in the Supabase SQL Editor, on a new project.
-- Every signed-in team lead has a separate private project workspace.
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 250),
  client text not null default '',
  owner text not null default 'Unassigned',
  status text not null default 'To do' check (status in ('To do','In progress','In review','Completed')),
  priority text not null default 'Normal' check (priority in ('Urgent','High','Normal','Low')),
  progress integer not null default 0 check (progress between 0 and 100),
  due text not null default '',
  start text not null check (start ~ '^\d{4}-\d{2}-\d{2}$'),
  notes text not null default '',
  updated timestamptz not null default now(),
  completed text not null default '',
  constraint status_progress_consistency check ((status = 'Completed' and progress = 100) or (status <> 'Completed' and progress < 100))
);
create index if not exists projects_user_updated_idx on public.projects(user_id, updated desc);
alter table public.projects enable row level security;
revoke all on table public.projects from anon;
grant select, insert, update, delete on table public.projects to authenticated;
drop policy if exists "Read own projects" on public.projects;
create policy "Read own projects" on public.projects for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Create own projects" on public.projects;
create policy "Create own projects" on public.projects for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Update own projects" on public.projects;
create policy "Update own projects" on public.projects for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Delete own projects" on public.projects;
create policy "Delete own projects" on public.projects for delete to authenticated using ((select auth.uid()) = user_id);
