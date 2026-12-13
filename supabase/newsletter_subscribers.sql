-- TLLC private subscriber register (Supabase / PostgreSQL).
-- Run once in the Supabase SQL editor. Row Level Security is ON with NO policies,
-- so the public (anon) key can neither read nor write this table; only the
-- server-side service-role key used by /api/subscribe can.
create extension if not exists citext;

create table if not exists public.newsletter_subscribers (
  id               uuid primary key default gen_random_uuid(),
  email            citext not null unique,
  consent_marketing boolean not null check (consent_marketing = true),
  consent_text     text not null,
  consent_version  text not null,
  source           text not null check (source in ('home', 'footer')),
  created_at       timestamptz not null default now(),
  unsubscribed_at  timestamptz
);

alter table public.newsletter_subscribers enable row level security;
revoke all on public.newsletter_subscribers from anon, authenticated;

-- Audit trail of changes (who/when), readable only by admins via the dashboard.
create table if not exists public.newsletter_audit (
  id bigint generated always as identity primary key,
  subscriber_id uuid,
  action text not null,
  at timestamptz not null default now()
);
alter table public.newsletter_audit enable row level security;
revoke all on public.newsletter_audit from anon, authenticated;

create or replace function public.newsletter_audit_fn() returns trigger language plpgsql security definer as $$
begin
  insert into public.newsletter_audit (subscriber_id, action) values (coalesce(new.id, old.id), tg_op);
  return coalesce(new, old);
end $$;

drop trigger if exists newsletter_audit_trg on public.newsletter_subscribers;
create trigger newsletter_audit_trg after insert or update or delete on public.newsletter_subscribers
  for each row execute function public.newsletter_audit_fn();
