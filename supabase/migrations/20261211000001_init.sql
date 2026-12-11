-- =====================================================================
--  Orta Doğu Kültür Birliği / اتحاد ثقافة الشرق الأوسط
--  Initial schema: content, forms engine, responses, settings, audit log
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- Admins
-- ---------------------------------------------------------------------
create table public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  member_id  text not null unique,
  full_name  text not null,
  title      jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()));
$$;

-- generic updated_at
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------------------------------------------------------------------
-- Forms engine (Google-Forms-like, multilingual)
-- ---------------------------------------------------------------------
create table public.forms (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,80}$'),
  title       jsonb not null default '{}'::jsonb,
  description jsonb not null default '{}'::jsonb,
  cover_url   text,
  fields      jsonb not null default '[]'::jsonb,
  settings    jsonb not null default '{}'::jsonb,
  is_active   boolean not null default true,
  created_by  uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger forms_touch before update on public.forms
  for each row execute function public.touch_updated_at();

create table public.form_responses (
  id         uuid primary key default gen_random_uuid(),
  form_id    uuid not null references public.forms(id) on delete cascade,
  ref_code   text not null unique,
  data       jsonb not null default '{}'::jsonb,
  email      text,
  lang       text,
  status     text not null default 'new'
             check (status in ('new','accepted','rejected','waitlist','attended','cancelled')),
  starred    boolean not null default false,
  notes      text,
  created_at timestamptz not null default now()
);
create index form_responses_form_idx on public.form_responses(form_id, created_at desc);
create index form_responses_email_idx on public.form_responses(form_id, lower(email));

create table public.form_templates (
  id          uuid primary key default gen_random_uuid(),
  name        jsonb not null default '{}'::jsonb,
  description jsonb not null default '{}'::jsonb,
  icon        text not null default 'file-text',
  fields      jsonb not null default '[]'::jsonb,
  settings    jsonb not null default '{}'::jsonb,
  created_by  uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Content: news / events / activities
-- ---------------------------------------------------------------------
create type public.post_type as enum ('news','event','activity');

create table public.posts (
  id            uuid primary key default gen_random_uuid(),
  type          public.post_type not null,
  slug          text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,120}$'),
  title         jsonb not null default '{}'::jsonb,
  excerpt       jsonb not null default '{}'::jsonb,
  body          jsonb not null default '{}'::jsonb,
  category      jsonb not null default '{}'::jsonb,
  cover_url     text,
  gallery       jsonb not null default '[]'::jsonb,
  location      jsonb not null default '{}'::jsonb,
  location_url  text,
  starts_at     timestamptz,
  ends_at       timestamptz,
  tags          text[] not null default '{}',
  featured      boolean not null default false,
  published     boolean not null default true,
  published_at  timestamptz not null default now(),
  form_id       uuid references public.forms(id) on delete set null,
  register_url  text,
  views         integer not null default 0,
  created_by    uuid references auth.users(id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index posts_type_idx on public.posts(type, published, published_at desc);
create index posts_starts_idx on public.posts(starts_at);
create index posts_form_idx on public.posts(form_id);
create trigger posts_touch before update on public.posts
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Site settings (key/value JSON, fully editable from admin)
-- ---------------------------------------------------------------------
create table public.site_settings (
  key        text primary key,
  value      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create trigger site_settings_touch before update on public.site_settings
  for each row execute function public.touch_updated_at();

create table public.team_members (
  id         uuid primary key default gen_random_uuid(),
  name       jsonb not null default '{}'::jsonb,
  role       jsonb not null default '{}'::jsonb,
  bio        jsonb not null default '{}'::jsonb,
  photo_url  text,
  socials    jsonb not null default '{}'::jsonb,
  sort       integer not null default 0,
  visible    boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.partners (
  id         uuid primary key default gen_random_uuid(),
  name       jsonb not null default '{}'::jsonb,
  logo_url   text,
  url        text,
  sort       integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 200),
  email      text not null check (char_length(email) between 3 and 320),
  phone      text check (char_length(phone) <= 50),
  subject    text check (char_length(subject) <= 300),
  message    text not null check (char_length(message) between 1 and 8000),
  is_read    boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.subscribers (
  id         uuid primary key default gen_random_uuid(),
  email      text not null unique check (char_length(email) between 3 and 320),
  lang       text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Audit log
-- ---------------------------------------------------------------------
create table public.activity_log (
  id          bigint generated always as identity primary key,
  user_id     uuid,
  actor_name  text,
  action      text not null,
  entity      text not null,
  entity_id   text,
  summary     text,
  created_at  timestamptz not null default now()
);
create index activity_log_created_idx on public.activity_log(created_at desc);

create or replace function public.log_change()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_uid   uuid := (select auth.uid());
  v_name  text;
  v_row   jsonb;
  v_sum   text;
begin
  if v_uid is null then
    return coalesce(new, old);
  end if;
  select full_name into v_name from public.admins where user_id = v_uid;
  v_row := to_jsonb(coalesce(new, old));
  v_sum := coalesce(v_row->'title'->>'ar', v_row->'name'->>'ar', v_row->>'key', v_row->>'slug', '');
  insert into public.activity_log(user_id, actor_name, action, entity, entity_id, summary)
  values (v_uid, v_name, lower(tg_op), tg_table_name,
          coalesce(v_row->>'id', v_row->>'key'), left(v_sum, 300));
  return coalesce(new, old);
end $$;

create trigger posts_log after insert or update or delete on public.posts
  for each row execute function public.log_change();
create trigger forms_log after insert or update or delete on public.forms
  for each row execute function public.log_change();
create trigger settings_log after insert or update or delete on public.site_settings
  for each row execute function public.log_change();
create trigger team_log after insert or update or delete on public.team_members
  for each row execute function public.log_change();
create trigger partners_log after insert or update or delete on public.partners
  for each row execute function public.log_change();
create trigger templates_log after insert or update or delete on public.form_templates
  for each row execute function public.log_change();

-- ---------------------------------------------------------------------
-- Public RPCs
-- ---------------------------------------------------------------------

-- Submit a response: all rules are enforced server-side
create or replace function public.submit_form_response(
  p_slug  text,
  p_data  jsonb,
  p_lang  text default 'ar',
  p_email text default null
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  f        public.forms%rowtype;
  v_count  integer;
  v_max    integer;
  v_status text := 'new';
  v_code   text;
  v_prefix text;
  v_email  text := nullif(lower(trim(p_email)), '');
begin
  select * into f from public.forms where slug = p_slug;
  if not found or not f.is_active then
    raise exception 'form_closed' using errcode = 'P0001';
  end if;

  if jsonb_typeof(p_data) <> 'object' or pg_column_size(p_data) > 200000 then
    raise exception 'invalid_data' using errcode = 'P0001';
  end if;

  if nullif(f.settings->>'opens_at', '') is not null
     and now() < (f.settings->>'opens_at')::timestamptz then
    raise exception 'form_not_open' using errcode = 'P0001';
  end if;
  if nullif(f.settings->>'closes_at', '') is not null
     and now() > (f.settings->>'closes_at')::timestamptz then
    raise exception 'form_closed' using errcode = 'P0001';
  end if;

  if coalesce((f.settings->>'one_per_email')::boolean, false) and v_email is not null then
    if exists (select 1 from public.form_responses r
               where r.form_id = f.id and lower(r.email) = v_email
                 and r.status <> 'cancelled') then
      raise exception 'duplicate' using errcode = 'P0001';
    end if;
  end if;

  v_max := nullif(f.settings->>'max_responses', '')::integer;
  if v_max is not null and v_max > 0 then
    -- serialize concurrent submissions for this form
    perform pg_advisory_xact_lock(hashtext(f.id::text));
    select count(*) into v_count from public.form_responses r
      where r.form_id = f.id and r.status not in ('waitlist','cancelled','rejected');
    if v_count >= v_max then
      if coalesce((f.settings->>'waitlist')::boolean, false) then
        v_status := 'waitlist';
      else
        raise exception 'form_full' using errcode = 'P0001';
      end if;
    end if;
  end if;

  v_prefix := upper(left(regexp_replace(coalesce(nullif(f.settings->>'ref_prefix',''), 'ODKK'), '[^A-Za-z0-9]', '', 'g'), 6));
  loop
    v_code := v_prefix || '-' || upper(substr(encode(extensions.gen_random_bytes(4), 'hex'), 1, 6));
    exit when not exists (select 1 from public.form_responses where ref_code = v_code);
  end loop;

  insert into public.form_responses(form_id, ref_code, data, email, lang, status)
  values (f.id, v_code, p_data, v_email, left(p_lang, 5), v_status);

  return jsonb_build_object('ref_code', v_code, 'status', v_status);
end $$;

-- Public counters for a form (capacity bar)
create or replace function public.form_public_stats(p_form_id uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'count', (select count(*) from public.form_responses r
              where r.form_id = p_form_id and r.status not in ('waitlist','cancelled','rejected')),
    'max',   (select nullif(f.settings->>'max_responses','')::integer from public.forms f where f.id = p_form_id)
  );
$$;

create or replace function public.increment_post_views(p_id uuid)
returns void language sql security definer set search_path = '' as $$
  update public.posts set views = views + 1 where id = p_id and published;
$$;

-- Dashboard summary for admins
create or replace function public.admin_dashboard_stats()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'news',        (select count(*) from public.posts where type = 'news'),
    'events',      (select count(*) from public.posts where type = 'event'),
    'activities',  (select count(*) from public.posts where type = 'activity'),
    'forms',       (select count(*) from public.forms),
    'responses',   (select count(*) from public.form_responses),
    'responses_7d',(select count(*) from public.form_responses where created_at > now() - interval '7 days'),
    'unread',      (select count(*) from public.contact_messages where not is_read),
    'subscribers', (select count(*) from public.subscribers),
    'views',       (select coalesce(sum(views),0) from public.posts),
    'daily',       (select coalesce(jsonb_agg(jsonb_build_object('day', d::date, 'count', c) order by d), '[]'::jsonb)
                    from (select g.d, (select count(*) from public.form_responses r
                                       where r.created_at >= g.d and r.created_at < g.d + interval '1 day') c
                          from generate_series(date_trunc('day', now()) - interval '29 days',
                                               date_trunc('day', now()), interval '1 day') g(d)) s)
  );
end $$;

-- response counts per form, for the admin list
create or replace function public.admin_form_counts()
returns table(form_id uuid, total bigint, new_count bigint)
language sql stable security definer set search_path = '' as $$
  select r.form_id, count(*), count(*) filter (where r.status = 'new')
  from public.form_responses r
  where public.is_admin()
  group by r.form_id;
$$;

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.admins            enable row level security;
alter table public.forms             enable row level security;
alter table public.form_responses    enable row level security;
alter table public.form_templates    enable row level security;
alter table public.posts             enable row level security;
alter table public.site_settings     enable row level security;
alter table public.team_members      enable row level security;
alter table public.partners          enable row level security;
alter table public.contact_messages  enable row level security;
alter table public.subscribers       enable row level security;
alter table public.activity_log      enable row level security;

-- admins: admins see each other
create policy admins_select on public.admins for select to authenticated
  using ((select public.is_admin()));

-- posts
create policy posts_public_read on public.posts for select to anon, authenticated
  using (published or (select public.is_admin()));
create policy posts_admin_insert on public.posts for insert to authenticated
  with check ((select public.is_admin()));
create policy posts_admin_update on public.posts for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy posts_admin_delete on public.posts for delete to authenticated
  using ((select public.is_admin()));

-- forms
create policy forms_public_read on public.forms for select to anon, authenticated
  using (is_active or (select public.is_admin()));
create policy forms_admin_insert on public.forms for insert to authenticated
  with check ((select public.is_admin()));
create policy forms_admin_update on public.forms for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy forms_admin_delete on public.forms for delete to authenticated
  using ((select public.is_admin()));

-- responses: only through submit_form_response() for the public
create policy responses_admin_select on public.form_responses for select to authenticated
  using ((select public.is_admin()));
create policy responses_admin_update on public.form_responses for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy responses_admin_delete on public.form_responses for delete to authenticated
  using ((select public.is_admin()));

-- templates
create policy templates_admin_all on public.form_templates for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- settings
create policy settings_public_read on public.site_settings for select to anon, authenticated
  using (true);
create policy settings_admin_insert on public.site_settings for insert to authenticated
  with check ((select public.is_admin()));
create policy settings_admin_update on public.site_settings for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy settings_admin_delete on public.site_settings for delete to authenticated
  using ((select public.is_admin()));

-- team
create policy team_public_read on public.team_members for select to anon, authenticated
  using (visible or (select public.is_admin()));
create policy team_admin_insert on public.team_members for insert to authenticated
  with check ((select public.is_admin()));
create policy team_admin_update on public.team_members for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy team_admin_delete on public.team_members for delete to authenticated
  using ((select public.is_admin()));

-- partners
create policy partners_public_read on public.partners for select to anon, authenticated
  using (true);
create policy partners_admin_insert on public.partners for insert to authenticated
  with check ((select public.is_admin()));
create policy partners_admin_update on public.partners for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy partners_admin_delete on public.partners for delete to authenticated
  using ((select public.is_admin()));

-- contact messages: anyone can send, only admins read
create policy messages_public_insert on public.contact_messages for insert to anon, authenticated
  with check (not is_read);
create policy messages_admin_select on public.contact_messages for select to authenticated
  using ((select public.is_admin()));
create policy messages_admin_update on public.contact_messages for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy messages_admin_delete on public.contact_messages for delete to authenticated
  using ((select public.is_admin()));

-- newsletter
create policy subscribers_public_insert on public.subscribers for insert to anon, authenticated
  with check (true);
create policy subscribers_admin_select on public.subscribers for select to authenticated
  using ((select public.is_admin()));
create policy subscribers_admin_delete on public.subscribers for delete to authenticated
  using ((select public.is_admin()));

-- audit log
create policy log_admin_select on public.activity_log for select to authenticated
  using ((select public.is_admin()));

-- function privileges
revoke execute on function public.admin_dashboard_stats() from anon;
revoke execute on function public.admin_form_counts() from anon;
revoke execute on function public.log_change() from anon, authenticated;
grant execute on function public.submit_form_response(text, jsonb, text, text) to anon, authenticated;
grant execute on function public.form_public_stats(uuid) to anon, authenticated;
grant execute on function public.increment_post_views(uuid) to anon, authenticated;

-- ---------------------------------------------------------------------
-- Storage
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('media',   'media',   true,  15728640,
   array['image/jpeg','image/png','image/webp','image/gif','image/svg+xml','application/pdf']),
  ('uploads', 'uploads', false, 10485760, null)
on conflict (id) do nothing;

create policy media_public_read on storage.objects for select to anon, authenticated
  using (bucket_id = 'media');
create policy media_admin_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy media_admin_update on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
create policy media_admin_delete on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));

-- form file uploads: anyone may upload into forms/<form-id>/..., only admins can read
create policy uploads_public_insert on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'uploads' and (storage.foldername(name))[1] = 'forms');
create policy uploads_admin_read on storage.objects for select to authenticated
  using (bucket_id = 'uploads' and (select public.is_admin()));
create policy uploads_admin_delete on storage.objects for delete to authenticated
  using (bucket_id = 'uploads' and (select public.is_admin()));
