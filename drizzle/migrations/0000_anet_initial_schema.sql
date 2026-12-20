create type public.app_role as enum ('admin', 'comercial', 'suporte');
create type public.request_kind as enum ('cobertura', 'contratacao', 'empresarial');
create type public.request_status as enum ('recebida', 'em_analise', 'em_contato', 'aprovada', 'instalacao_agendada', 'concluida', 'cancelada');
create type public.ticket_status as enum ('aberto', 'em_atendimento', 'respondido', 'encerrado');

create sequence public.protocol_seq start 1001;

create or replace function public.next_protocol(prefix text)
returns text language sql volatile set search_path = public as $$
  select prefix || to_char(now(), 'YYMMDD') || lpad(nextval('public.protocol_seq')::text, 5, '0')
$$;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

-- roles
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  email text,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select, insert, update, delete on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
create or replace function public.has_any_role(_user_id uuid, _roles public.app_role[])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = any(_roles))
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;
revoke execute on function public.has_any_role(uuid, public.app_role[]) from public, anon;
grant execute on function public.has_any_role(uuid, public.app_role[]) to authenticated, service_role;

create policy "roles_select" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "roles_insert" on public.user_roles for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "roles_delete" on public.user_roles for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  role public.app_role not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
create index invitations_email_idx on public.invitations (lower(email));
grant select, insert, update, delete on public.invitations to authenticated;
grant all on public.invitations to service_role;
alter table public.invitations enable row level security;
create policy "invitations_admin_select" on public.invitations for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "invitations_admin_insert" on public.invitations for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "invitations_admin_delete" on public.invitations for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- plans
create table public.plan_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.plans (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.plan_categories(id) on delete restrict,
  name text not null,
  speed_value numeric not null,
  speed_unit text not null default 'Mbps',
  price_cents integer not null,
  benefits text[] not null default '{}',
  equipment text not null default '',
  conditions text not null default '',
  featured boolean not null default false,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index plans_category_id_idx on public.plans (category_id);
create trigger plans_updated_at before update on public.plans for each row execute function public.set_updated_at();

create table public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  image_url text not null default '',
  cta_label text not null default '',
  link_url text not null default '',
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create table public.instagram_posts (
  id uuid primary key default gen_random_uuid(),
  post_url text not null,
  caption text not null default '',
  image_url text not null default '',
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create table public.site_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);
create trigger site_settings_updated_at before update on public.site_settings for each row execute function public.set_updated_at();

grant select on public.plan_categories, public.plans, public.banners, public.instagram_posts, public.site_settings to anon;
grant select, insert, update, delete on public.plan_categories, public.plans, public.banners, public.instagram_posts, public.site_settings to authenticated;
grant all on public.plan_categories, public.plans, public.banners, public.instagram_posts, public.site_settings to service_role;
alter table public.plan_categories enable row level security;
alter table public.plans enable row level security;
alter table public.banners enable row level security;
alter table public.instagram_posts enable row level security;
alter table public.site_settings enable row level security;

create policy "cat_anon_select" on public.plan_categories for select to anon using (active);
create policy "cat_auth_select" on public.plan_categories for select to authenticated using (active or (select public.has_role((select auth.uid()), 'admin')));
create policy "cat_admin_insert" on public.plan_categories for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "cat_admin_update" on public.plan_categories for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "cat_admin_delete" on public.plan_categories for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create policy "plans_anon_select" on public.plans for select to anon using (active);
create policy "plans_auth_select" on public.plans for select to authenticated using (active or (select public.has_role((select auth.uid()), 'admin')));
create policy "plans_admin_insert" on public.plans for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "plans_admin_update" on public.plans for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "plans_admin_delete" on public.plans for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create policy "banners_anon_select" on public.banners for select to anon using (active);
create policy "banners_auth_select" on public.banners for select to authenticated using (active or (select public.has_role((select auth.uid()), 'admin')));
create policy "banners_admin_insert" on public.banners for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "banners_admin_update" on public.banners for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "banners_admin_delete" on public.banners for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create policy "ig_anon_select" on public.instagram_posts for select to anon using (active);
create policy "ig_auth_select" on public.instagram_posts for select to authenticated using (active or (select public.has_role((select auth.uid()), 'admin')));
create policy "ig_admin_insert" on public.instagram_posts for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "ig_admin_update" on public.instagram_posts for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "ig_admin_delete" on public.instagram_posts for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create policy "settings_anon_select" on public.site_settings for select to anon using (true);
create policy "settings_auth_select" on public.site_settings for select to authenticated using (true);
create policy "settings_admin_insert" on public.site_settings for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "settings_admin_update" on public.site_settings for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "settings_admin_delete" on public.site_settings for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- requests (cobertura, contratacao, empresarial)
create table public.requests (
  id uuid primary key default gen_random_uuid(),
  protocol text not null unique default public.next_protocol('AN'),
  kind public.request_kind not null,
  status public.request_status not null default 'recebida',
  full_name text not null,
  phone text not null,
  email text not null default '',
  cpf text not null default '',
  company text not null default '',
  cep text not null default '',
  city text not null default '',
  neighborhood text not null default '',
  street text not null default '',
  number text not null default '',
  complement text not null default '',
  plan_id uuid references public.plans(id) on delete set null,
  plan_name text not null default '',
  message text not null default '',
  internal_notes text not null default '',
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index requests_plan_id_idx on public.requests (plan_id);
create index requests_kind_created_idx on public.requests (kind, created_at desc);
create index requests_status_idx on public.requests (status);
create trigger requests_updated_at before update on public.requests for each row execute function public.set_updated_at();
grant select, update, delete on public.requests to authenticated;
grant all on public.requests to service_role;
alter table public.requests enable row level security;
create policy "requests_staff_select" on public.requests for select to authenticated using ((select public.has_any_role((select auth.uid()), array['admin','comercial']::public.app_role[])));
create policy "requests_staff_update" on public.requests for update to authenticated using ((select public.has_any_role((select auth.uid()), array['admin','comercial']::public.app_role[]))) with check ((select public.has_any_role((select auth.uid()), array['admin','comercial']::public.app_role[])));
create policy "requests_admin_delete" on public.requests for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.tickets (
  id uuid primary key default gen_random_uuid(),
  protocol text not null unique default public.next_protocol('AT'),
  status public.ticket_status not null default 'aberto',
  name text not null,
  phone text not null,
  email text not null default '',
  category text not null,
  description text not null,
  response text not null default '',
  responded_at timestamptz,
  internal_notes text not null default '',
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tickets_status_created_idx on public.tickets (status, created_at desc);
create trigger tickets_updated_at before update on public.tickets for each row execute function public.set_updated_at();
grant select, update, delete on public.tickets to authenticated;
grant all on public.tickets to service_role;
alter table public.tickets enable row level security;
create policy "tickets_staff_select" on public.tickets for select to authenticated using ((select public.has_any_role((select auth.uid()), array['admin','suporte']::public.app_role[])));
create policy "tickets_staff_update" on public.tickets for update to authenticated using ((select public.has_any_role((select auth.uid()), array['admin','suporte']::public.app_role[]))) with check ((select public.has_any_role((select auth.uid()), array['admin','suporte']::public.app_role[])));
create policy "tickets_admin_delete" on public.tickets for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- audit log
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  action text not null,
  entity text not null,
  entity_id text not null default '',
  summary text not null default '',
  created_at timestamptz not null default now()
);
create index audit_logs_created_idx on public.audit_logs (created_at desc);
grant select on public.audit_logs to authenticated;
grant all on public.audit_logs to service_role;
alter table public.audit_logs enable row level security;
create policy "audit_admin_select" on public.audit_logs for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create or replace function public.log_audit()
returns trigger language plpgsql security definer set search_path = public as $$
declare r jsonb;
begin
  if tg_op = 'DELETE' then r := to_jsonb(old); else r := to_jsonb(new); end if;
  if auth.uid() is not null then
    insert into public.audit_logs (user_id, action, entity, entity_id, summary)
    values (auth.uid(), tg_op, tg_table_name, coalesce(r->>tg_argv[0], ''), coalesce(r->>tg_argv[1], ''));
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;
revoke execute on function public.log_audit() from public, anon, authenticated;

create trigger plans_audit after insert or update or delete on public.plans for each row execute function public.log_audit('id', 'name');
create trigger categories_audit after insert or update or delete on public.plan_categories for each row execute function public.log_audit('id', 'name');
create trigger banners_audit after insert or update or delete on public.banners for each row execute function public.log_audit('id', 'title');
create trigger ig_audit after insert or update or delete on public.instagram_posts for each row execute function public.log_audit('id', 'post_url');
create trigger settings_audit after insert or update or delete on public.site_settings for each row execute function public.log_audit('key', 'key');
create trigger requests_audit after update or delete on public.requests for each row execute function public.log_audit('id', 'protocol');
create trigger tickets_audit after update or delete on public.tickets for each row execute function public.log_audit('id', 'protocol');
create trigger roles_audit after insert or delete on public.user_roles for each row execute function public.log_audit('user_id', 'role');
create trigger invitations_audit after insert or delete on public.invitations for each row execute function public.log_audit('id', 'email');

-- seed
insert into public.plan_categories (name, slug, description, sort_order) values
  ('Internet Residencial', 'residencial', 'Conexão para a sua casa e a sua família.', 1),
  ('Internet Empresarial', 'empresarial', 'Conexão para o seu negócio.', 2),
  ('Planos Especiais', 'especiais', 'Ofertas e condições especiais.', 3),
  ('Combos e Adicionais', 'combos', 'Serviços adicionais e combinações.', 4);

insert into public.site_settings (key, value) values
  ('phone', '(75) 99891-2061'),
  ('whatsapp', '5575998912061'),
  ('email', 'a_net@outlook.com.br'),
  ('instagram', 'anettelecom_oficial'),
  ('address', ''),
  ('hours', ''),
  ('customer_portal_url', ''),
  ('hero_title', 'Sua vida conectada merece uma internet melhor.'),
  ('hero_subtitle', 'Mais velocidade, estabilidade e conexão para acompanhar você em todos os momentos.'),
  ('about_intro', 'A A-NET Telecom nasceu para aproximar pessoas, famílias e empresas por meio de uma internet de qualidade, com atendimento próximo e respeito por cada cliente.'),
  ('about_history', ''),
  ('about_commitment', 'Nosso compromisso é simples: entregar uma conexão em que você possa confiar e estar por perto sempre que precisar da gente.'),
  ('footer_description', 'Internet por fibra óptica para sua casa e sua empresa, com atendimento próximo e humano.'),
  ('accent_color', '#FF6A00');