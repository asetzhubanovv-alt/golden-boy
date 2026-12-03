create table if not exists public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  actor_username text not null,
  action text not null,
  target_type text not null check (target_type in ('user', 'listing', 'report')),
  target_id uuid,
  target_label text not null default '',
  status text not null default 'succeeded'
    check (status in ('pending', 'succeeded', 'failed')),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.admin_audit_log
  add column if not exists details jsonb not null default '{}'::jsonb;

create index if not exists admin_audit_log_created_at_idx
  on public.admin_audit_log (created_at desc);

alter table public.admin_audit_log enable row level security;
drop policy if exists "Admins read admin audit log" on public.admin_audit_log;
drop policy if exists "Admins insert own audit entries" on public.admin_audit_log;

create policy "Admins read admin audit log"
  on public.admin_audit_log for select to authenticated
  using (public.is_admin());

revoke all on public.admin_audit_log from anon, authenticated;
grant select on public.admin_audit_log to authenticated;
grant all on public.admin_audit_log to service_role;

create or replace function public.admin_activity_stats(p_period_days integer)
returns table (
  day date,
  users_created bigint,
  listings_created bigint,
  reports_created bigint
)
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  last_day date := (pg_catalog.now() at time zone 'UTC')::date;
  first_day date;
begin
  if p_period_days is null or p_period_days not in (7, 30, 90) then
    raise exception 'Unsupported statistics period' using errcode = '22023';
  end if;
  if not public.is_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  first_day := last_day - (p_period_days - 1);
  return query
    with dates as (
      select (first_day + series.day_offset)::date as day
      from pg_catalog.generate_series(0, p_period_days - 1) as series(day_offset)
    )
    select
      dates.day,
      (
        select pg_catalog.count(*)
        from public.profiles p
        where p.created_at >= (dates.day::timestamp at time zone 'UTC')
          and p.created_at < ((dates.day + 1)::timestamp at time zone 'UTC')
      ),
      (
        select pg_catalog.count(*)
        from public.items i
        where i.created_at >= (dates.day::timestamp at time zone 'UTC')
          and i.created_at < ((dates.day + 1)::timestamp at time zone 'UTC')
      ),
      (
        select pg_catalog.count(*)
        from public.reports r
        where r.created_at >= (dates.day::timestamp at time zone 'UTC')
          and r.created_at < ((dates.day + 1)::timestamp at time zone 'UTC')
      )
    from dates
    order by dates.day;
end;
$$;

revoke all on function public.admin_activity_stats(integer) from public, anon;
grant execute on function public.admin_activity_stats(integer) to authenticated;

create or replace function public.admin_perform_action(
  p_action text,
  p_target_type text,
  p_target_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor_id uuid := auth.uid();
  v_actor_username text;
  v_target_label text := p_target_id::text;
  v_before jsonb;
  v_after jsonb;
  v_details jsonb;
  v_error_code text;
  v_error_message text;
  v_deleted boolean := false;
begin
  if v_actor_id is null or not public.is_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  if p_target_type is null or p_target_type not in ('user', 'listing', 'report') then
    raise exception 'Unsupported audit target type' using errcode = '22023';
  end if;

  select p.username
    into v_actor_username
    from public.profiles p
    where p.id = v_actor_id;

  if v_actor_username is null then
    raise exception 'Administrator profile not found' using errcode = 'P0002';
  end if;

  begin
    if p_target_type = 'user' and p_action in (
      'user_verified', 'user_unverified', 'user_blocked', 'user_unblocked',
      'admin_granted', 'admin_removed'
    ) then
      if p_target_id = v_actor_id and p_action in ('user_blocked', 'admin_removed') then
        raise exception 'Administrators cannot block or demote themselves' using errcode = '42501';
      end if;

      select
        jsonb_build_object(
          'role', p.role,
          'is_verified', p.is_verified,
          'is_blocked', p.is_blocked
        ),
        p.username
        into v_before, v_target_label
        from public.profiles p
        where p.id = p_target_id
        for update;

      if not found then
        raise exception 'User not found' using errcode = 'P0002';
      end if;

      update public.profiles p
        set is_verified = case
              when p_action = 'user_verified' then true
              when p_action = 'user_unverified' then false
              else p.is_verified
            end,
            is_blocked = case
              when p_action = 'user_blocked' then true
              when p_action = 'user_unblocked' then false
              else p.is_blocked
            end,
            role = case
              when p_action = 'admin_granted' then 'admin'
              when p_action = 'admin_removed' then 'user'
              else p.role
            end
        where p.id = p_target_id
        returning jsonb_build_object(
          'role', p.role,
          'is_verified', p.is_verified,
          'is_blocked', p.is_blocked
        )
        into v_after;
    elsif p_target_type = 'listing' and p_action in ('listing_hidden', 'listing_shown', 'listing_deleted') then
      select jsonb_build_object('status', i.status), i.title
        into v_before, v_target_label
        from public.items i
        where i.id = p_target_id
        for update;

      if not found then
        raise exception 'Listing not found' using errcode = 'P0002';
      end if;

      if p_action = 'listing_deleted' then
        delete from public.items i where i.id = p_target_id;
        v_deleted := true;
      else
        update public.items i
          set status = case when p_action = 'listing_hidden' then 'hidden' else 'active' end
          where i.id = p_target_id
          returning jsonb_build_object('status', i.status)
          into v_after;
      end if;
    elsif p_target_type = 'report' and p_action in (
      'report_reviewed', 'report_dismissed', 'report_reopened', 'report_deleted'
    ) then
      select
        jsonb_build_object('status', r.status),
        coalesce(i.title, p_target_id::text)
        into v_before, v_target_label
        from public.reports r
        left join public.items i on i.id = r.item_id
        where r.id = p_target_id
        for update of r;

      if not found then
        raise exception 'Report not found' using errcode = 'P0002';
      end if;

      if p_action = 'report_deleted' then
        delete from public.reports r where r.id = p_target_id;
        v_deleted := true;
      else
        update public.reports r
          set status = case
            when p_action = 'report_reviewed' then 'reviewed'
            when p_action = 'report_dismissed' then 'dismissed'
            else 'open'
          end
          where r.id = p_target_id
          returning jsonb_build_object('status', r.status)
          into v_after;
      end if;
    else
      raise exception 'Unsupported administrator action' using errcode = '22023';
    end if;

    v_details := jsonb_build_object(
      'before', v_before,
      'after', v_after,
      'deleted', v_deleted
    );

    insert into public.admin_audit_log (
      actor_id, actor_username, action, target_type, target_id,
      target_label, status, details
    )
    values (
      v_actor_id, v_actor_username, p_action, p_target_type, p_target_id,
      coalesce(nullif(v_target_label, ''), p_target_id::text, ''),
      'succeeded', v_details
    );

    return jsonb_build_object('success', true);
  exception when others then
    get stacked diagnostics
      v_error_code = returned_sqlstate,
      v_error_message = message_text;

    insert into public.admin_audit_log (
      actor_id, actor_username, action, target_type, target_id,
      target_label, status, details
    )
    values (
      v_actor_id, v_actor_username, p_action, p_target_type, p_target_id,
      coalesce(nullif(v_target_label, ''), p_target_id::text, ''),
      'failed',
      jsonb_build_object(
        'before', v_before,
        'errorCode', v_error_code,
        'errorMessage', v_error_message
      )
    );

    return jsonb_build_object('success', false, 'errorCode', v_error_code);
  end;
end;
$$;

revoke all on function public.admin_perform_action(text, text, uuid) from public, anon;
grant execute on function public.admin_perform_action(text, text, uuid) to authenticated;
