-- GreenCart Phase 20: in-app notifications and customer support.
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null default '',
  notification_type text not null default 'system'
    check (notification_type in ('order_update','support','promotion','system')),
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_created_idx
  on public.notifications(user_id,created_at desc);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null check (char_length(trim(subject)) between 3 and 120),
  status text not null default 'open'
    check (status in ('open','in_progress','resolved','closed')),
  priority text not null default 'normal'
    check (priority in ('low','normal','high')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists support_tickets_user_created_idx
  on public.support_tickets(user_id,created_at desc);
create index if not exists support_tickets_status_updated_idx
  on public.support_tickets(status,updated_at desc);

create table if not exists public.support_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete restrict,
  message text not null check (char_length(trim(message)) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index if not exists support_messages_ticket_created_idx
  on public.support_messages(ticket_id,created_at);

alter table public.notifications enable row level security;
alter table public.support_tickets enable row level security;
alter table public.support_messages enable row level security;

drop policy if exists "Users read own notifications" on public.notifications;
create policy "Users read own notifications" on public.notifications
for select to authenticated using (user_id=auth.uid() or public.is_admin());

drop policy if exists "Users read own support tickets" on public.support_tickets;
create policy "Users read own support tickets" on public.support_tickets
for select to authenticated using (user_id=auth.uid() or public.is_admin());

drop policy if exists "Admins update support tickets" on public.support_tickets;
create policy "Admins update support tickets" on public.support_tickets
for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Users read ticket messages" on public.support_messages;
create policy "Users read ticket messages" on public.support_messages
for select to authenticated using (
  exists(select 1 from public.support_tickets t
    where t.id=ticket_id and (t.user_id=auth.uid() or public.is_admin()))
);

create or replace function public.create_support_ticket(p_subject text,p_message text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare v_user uuid:=auth.uid(); v_ticket uuid;
begin
  if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
  if char_length(trim(coalesce(p_subject,'')))<3 or char_length(trim(p_subject))>120 then
    raise exception 'Subject must be between 3 and 120 characters';
  end if;
  if char_length(trim(coalesce(p_message,'')))<1 or char_length(trim(p_message))>4000 then
    raise exception 'Message must be between 1 and 4000 characters';
  end if;
  insert into public.support_tickets(user_id,subject) values(v_user,trim(p_subject)) returning id into v_ticket;
  insert into public.support_messages(ticket_id,sender_id,message) values(v_ticket,v_user,trim(p_message));
  return v_ticket;
end;
$$;

create or replace function public.add_support_message(p_ticket_id uuid,p_message text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare v_user uuid:=auth.uid(); v_owner uuid; v_id uuid;
begin
  if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
  if char_length(trim(coalesce(p_message,'')))<1 or char_length(trim(p_message))>4000 then
    raise exception 'Message must be between 1 and 4000 characters';
  end if;
  select user_id into v_owner from public.support_tickets where id=p_ticket_id for update;
  if not found then raise exception 'Support ticket not found'; end if;
  if v_owner<>v_user and not public.is_admin() then
    raise exception 'You cannot reply to this ticket' using errcode='42501';
  end if;
  insert into public.support_messages(ticket_id,sender_id,message)
  values(p_ticket_id,v_user,trim(p_message)) returning id into v_id;
  update public.support_tickets set updated_at=now(),
    status=case when public.is_admin() and status='open' then 'in_progress' else status end
  where id=p_ticket_id;
  return v_id;
end;
$$;

create or replace function public.admin_update_support_ticket(p_ticket_id uuid,p_status text,p_priority text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'Administrator access required' using errcode='42501'; end if;
  if p_status not in ('open','in_progress','resolved','closed') then raise exception 'Invalid ticket status'; end if;
  if p_priority not in ('low','normal','high') then raise exception 'Invalid ticket priority'; end if;
  update public.support_tickets set status=p_status,priority=p_priority,updated_at=now() where id=p_ticket_id;
  if not found then raise exception 'Support ticket not found'; end if;
  return jsonb_build_object('id',p_ticket_id,'status',p_status,'priority',p_priority);
end;
$$;

create or replace function public.mark_notification_read(p_notification_id uuid default null)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare v_user uuid:=auth.uid(); v_count integer;
begin
  if v_user is null then raise exception 'Authentication required' using errcode='28000'; end if;
  update public.notifications set read_at=now()
  where user_id=v_user and read_at is null
    and (p_notification_id is null or id=p_notification_id);
  get diagnostics v_count=row_count;
  return v_count;
end;
$$;

create or replace function public.notify_order_customer()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op='INSERT' then
    insert into public.notifications(user_id,title,body,notification_type)
    values(new.user_id,'Order placed','Your order '||new.order_number||' has been placed. Payment is pending.','order_update');
  elsif new.status is distinct from old.status then
    insert into public.notifications(user_id,title,body,notification_type)
    values(new.user_id,'Order update','Your order '||new.order_number||' is now '||replace(new.status,'_',' ')||'.','order_update');
  elsif new.payment_status is distinct from old.payment_status then
    insert into public.notifications(user_id,title,body,notification_type)
    values(new.user_id,'Payment update','Payment status for order '||new.order_number||' is now '||new.payment_status||'.','order_update');
  end if;
  return new;
end;
$$;

drop trigger if exists orders_notify_customer on public.orders;
create trigger orders_notify_customer
after insert or update of status,payment_status on public.orders
for each row execute function public.notify_order_customer();

drop trigger if exists support_tickets_updated_at on public.support_tickets;
create trigger support_tickets_updated_at before update on public.support_tickets
for each row execute function public.set_updated_at();

revoke all on function public.create_support_ticket(text,text) from public;
revoke all on function public.create_support_ticket(text,text) from anon;
grant execute on function public.create_support_ticket(text,text) to authenticated;
revoke all on function public.add_support_message(uuid,text) from public;
revoke all on function public.add_support_message(uuid,text) from anon;
grant execute on function public.add_support_message(uuid,text) to authenticated;
revoke all on function public.admin_update_support_ticket(uuid,text,text) from public;
revoke all on function public.admin_update_support_ticket(uuid,text,text) from anon;
grant execute on function public.admin_update_support_ticket(uuid,text,text) to authenticated;
revoke all on function public.mark_notification_read(uuid) from public;
revoke all on function public.mark_notification_read(uuid) from anon;
grant execute on function public.mark_notification_read(uuid) to authenticated;

-- Notify the customer when an administrator replies to their support ticket.
create or replace function public.notify_support_reply()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare v_owner uuid; v_admin boolean;
begin
  select user_id into v_owner from public.support_tickets where id=new.ticket_id;
  v_admin := public.is_admin();
  if v_owner is not null and new.sender_id<>v_owner then
    insert into public.notifications(user_id,title,body,notification_type)
    values(v_owner,'Support team replied','There is a new reply on your support ticket.','support');
  end if;
  return new;
end;
$$;

drop trigger if exists support_message_notify_customer on public.support_messages;
create trigger support_message_notify_customer
after insert on public.support_messages
for each row execute function public.notify_support_reply();
