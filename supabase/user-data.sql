-- Run after supabase/schema.sql to sync favorites and notifications across devices.

create table if not exists public.favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id uuid not null references public.items(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

create index if not exists favorites_user_created_at_idx
  on public.favorites (user_id, created_at desc);

create table if not exists public.item_subscriptions (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id uuid not null references public.items(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  created_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

create table if not exists public.user_notifications (
  user_id uuid not null references auth.users(id) on delete cascade,
  notification_id text not null
    check (char_length(notification_id) between 1 and 240),
  kind text not null check (kind in ('match', 'ownership_claim', 'sighting')),
  payload jsonb not null default '{}'::jsonb
    check (jsonb_typeof(payload) = 'object'),
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (user_id, notification_id)
);

create index if not exists user_notifications_user_created_at_idx
  on public.user_notifications (user_id, created_at desc);

alter table public.favorites enable row level security;
alter table public.item_subscriptions enable row level security;
alter table public.user_notifications enable row level security;

drop policy if exists "Users manage their own favorites" on public.favorites;
create policy "Users manage their own favorites"
  on public.favorites for all to authenticated
  using (user_id = (select auth.uid()) and public.is_active_user())
  with check (user_id = (select auth.uid()) and public.is_active_user());

drop policy if exists "Users manage their own item subscriptions" on public.item_subscriptions;
create policy "Users manage their own item subscriptions"
  on public.item_subscriptions for all to authenticated
  using (user_id = (select auth.uid()) and public.is_active_user())
  with check (user_id = (select auth.uid()) and public.is_active_user());

drop policy if exists "Users manage their own notifications" on public.user_notifications;
create policy "Users manage their own notifications"
  on public.user_notifications for all to authenticated
  using (user_id = (select auth.uid()) and public.is_active_user())
  with check (user_id = (select auth.uid()) and public.is_active_user());

grant select, insert, delete on public.favorites to authenticated;
grant select, insert, delete on public.item_subscriptions to authenticated;
grant select, insert, update, delete on public.user_notifications to authenticated;

do $$
begin
  alter publication supabase_realtime add table public.favorites;
exception when duplicate_object then null;
end
$$;

do $$
begin
  alter publication supabase_realtime add table public.item_subscriptions;
exception when duplicate_object then null;
end
$$;

do $$
begin
  alter publication supabase_realtime add table public.user_notifications;
exception when duplicate_object then null;
end
$$;
