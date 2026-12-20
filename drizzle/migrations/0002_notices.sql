create table public.notices (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index notices_created_idx on public.notices (created_at desc);
grant select on public.notices to anon;
grant select, insert, update, delete on public.notices to authenticated;
grant all on public.notices to service_role;
alter table public.notices enable row level security;
create policy "notices_anon_select" on public.notices for select to anon using (active);
create policy "notices_auth_select" on public.notices for select to authenticated using (active or (select public.has_role((select auth.uid()), 'admin')));
create policy "notices_admin_insert" on public.notices for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "notices_admin_update" on public.notices for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "notices_admin_delete" on public.notices for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create trigger notices_audit after insert or update or delete on public.notices for each row execute function public.log_audit('id', 'title');