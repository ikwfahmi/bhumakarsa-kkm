begin;

-- Activity belongs to one login, even if another device uses the same account.
create schema if not exists private;
create table private.session_activity (
  session_id uuid primary key references auth.sessions(id) on delete cascade,
  last_active_at timestamptz not null
);
revoke all on private.session_activity from public, anon, authenticated;

-- Use the original login time until the first interaction. Token refreshes,
-- prefetches and ordinary reads must never move this deadline.
create function private.session_deadline() returns timestamptz
language sql stable set search_path = '' as $$
  select coalesce(a.last_active_at, s.created_at) + interval '30 minutes'
  from auth.sessions s left join private.session_activity a on a.session_id = s.id
  where s.id = (auth.jwt() ->> 'session_id')::uuid and s.user_id = auth.uid()
$$;
revoke execute on function private.session_deadline() from public, anon, authenticated;

create or replace function public.is_active() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and active
    and private.session_deadline() > now())
$$;

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and active and role = 'owner'
    and private.session_deadline() > now())
$$;

-- A stale tab must not extend a newer login. Only the verified JWT selects
-- the session, and only the database clock determines the deadline.
create function public.member_session(p_activity_for uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  deadline timestamptz := private.session_deadline();
  sid uuid := (auth.jwt() ->> 'session_id')::uuid;
  member public.profiles%rowtype;
begin
  if deadline is null or deadline <= now() then return null; end if;
  select * into member from public.profiles where id = auth.uid() and active;
  if not found then return null; end if;

  if p_activity_for = sid then
    insert into private.session_activity as activity (session_id, last_active_at)
    values (sid, now()) on conflict (session_id) do update
      set last_active_at = greatest(activity.last_active_at, excluded.last_active_at);
    deadline := private.session_deadline();
  end if;

  return jsonb_build_object(
    'id', sid, 'remainingMs', floor(extract(epoch from deadline - now()) * 1000),
    'member', jsonb_build_object('id', member.id, 'display_name', member.display_name,
      'role', member.role, 'active', member.active)
  );
end
$$;
revoke execute on function public.member_session(uuid) from public, anon;
grant execute on function public.member_session(uuid) to authenticated;

commit;
