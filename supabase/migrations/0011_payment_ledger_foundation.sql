-- GreenCart Phase 21 groundwork: provider-neutral payment attempt and webhook ledger.
-- No gateway is activated by this migration. Provider-specific checkout/webhook code
-- must only be added after the owner selects a provider and supplies credentials.

create table if not exists public.payment_attempts (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  user_id uuid not null references public.profiles(id) on delete restrict,
  provider text not null check (char_length(trim(provider)) between 2 and 40),
  provider_order_id text,
  provider_payment_id text,
  idempotency_key text not null check (char_length(trim(idempotency_key)) between 12 and 128),
  amount_paise integer not null check (amount_paise > 0),
  currency char(3) not null default 'INR' check (currency='INR'),
  status text not null default 'created'
    check (status in ('created','pending','authorized','captured','failed','cancelled','partially_refunded','refunded')),
  failure_code text,
  failure_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id,idempotency_key)
);

create unique index if not exists payment_attempt_provider_order_uidx
  on public.payment_attempts(provider,provider_order_id)
  where provider_order_id is not null;
create unique index if not exists payment_attempt_provider_payment_uidx
  on public.payment_attempts(provider,provider_payment_id)
  where provider_payment_id is not null;
create index if not exists payment_attempts_order_created_idx
  on public.payment_attempts(order_id,created_at desc);
create index if not exists payment_attempts_user_created_idx
  on public.payment_attempts(user_id,created_at desc);

create table if not exists public.payment_webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (char_length(trim(provider)) between 2 and 40),
  provider_event_id text not null check (char_length(trim(provider_event_id)) between 1 and 200),
  event_type text not null,
  payload_sha256 char(64) not null check (payload_sha256 ~ '^[0-9a-f]{64}$'),
  processing_status text not null default 'received'
    check (processing_status in ('received','processed','ignored','failed')),
  processing_error text,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  unique(provider,provider_event_id)
);
create index if not exists payment_webhook_events_status_received_idx
  on public.payment_webhook_events(processing_status,received_at);

alter table public.payment_attempts enable row level security;
alter table public.payment_webhook_events enable row level security;

drop policy if exists "Customers read own payment attempts" on public.payment_attempts;
create policy "Customers read own payment attempts" on public.payment_attempts
for select to authenticated using (user_id=auth.uid() or public.is_admin());

drop policy if exists "Admins read payment webhook events" on public.payment_webhook_events;
create policy "Admins read payment webhook events" on public.payment_webhook_events
for select to authenticated using (public.is_admin());

drop trigger if exists payment_attempts_updated_at on public.payment_attempts;
create trigger payment_attempts_updated_at before update on public.payment_attempts
for each row execute function public.set_updated_at();

-- Deliberately no browser insert/update/delete policies. The future provider adapter
-- must write these records using a server-side Edge Function and service-role client.
