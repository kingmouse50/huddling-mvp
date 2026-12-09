-- S3. 초대 링크로 서로 친구를 맺는다
-- 초대 링크는 한 번만 쓸 수 있어요(decisions 11, 12/9 수에 바꿈).
--   · 링크 하나 = 친구 한 명. 누가 쓰면 그 링크는 끝나요.
--   · 안 쓴 링크는 만든 때부터 7일 뒤에 못 써요.
-- 링크를 보낸 것을 보낸 사람의 수락으로, 누른 것을 받은 사람의 수락으로 봐요.

-- 0) 12/9(수) 앞서 만든 방식(사람마다 링크 하나)을 이미 넣었으면 치워요.
--    넣은 적이 없어도 그대로 실행돼요.
drop function if exists public.get_inviter(text);
drop function if exists public.accept_invite(text);
alter table public.profiles drop column if exists invite_code;

-- 1) 친구 표: 한 쌍을 두 줄로 저장해요(A→B, B→A). 같은 쌍은 한 번만.
create table if not exists public.friendships (
  user_id uuid not null references public.profiles (id) on delete cascade,
  friend_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, friend_id),
  check (user_id <> friend_id)
);

create index if not exists friendships_friend_id_idx
  on public.friendships (friend_id);

alter table public.friendships enable row level security;
grant select on public.friendships to authenticated;

-- 내가 user_id인 줄만 읽어요. 넣기·지우기 규칙은 없어서 직접은 못 바꿔요.
drop policy if exists "friendships: 내 줄만 읽기" on public.friendships;
create policy "friendships: 내 줄만 읽기"
  on public.friendships for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- 2) 친구의 닉네임을 읽을 수 있어요(친구 목록).
drop policy if exists "profiles: 친구 줄 읽기" on public.profiles;
create policy "profiles: 친구 줄 읽기"
  on public.profiles for select
  to authenticated
  using (
    exists (
      select 1 from public.friendships f
      where f.user_id = (select auth.uid())
        and f.friend_id = profiles.id
    )
  );

-- 3) 초대 표: 한 줄 = 한 번 쓰는 링크 하나.
create table public.invites (
  code text primary key
    default substr(replace(gen_random_uuid()::text, '-', ''), 1, 12),
  inviter_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days',
  used_by uuid references public.profiles (id) on delete set null,
  used_at timestamptz
);

create index invites_inviter_id_idx on public.invites (inviter_id);

alter table public.invites enable row level security;
grant select on public.invites to authenticated;

-- 내가 만든 링크만 읽어요. 만들기·쓰기는 아래 함수로만 해요.
create policy "invites: 내가 만든 줄만 읽기"
  on public.invites for select
  to authenticated
  using ((select auth.uid()) = inviter_id);

-- 4) 링크 만들기. 아직 쓸 수 있는 링크는 한 사람에 20개까지예요.
--    돌려주는 값: 새 코드. 20개를 넘으면 빈 값(null).
create function public.create_invite()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  new_code text;
begin
  if me is null then
    return null;
  end if;

  if (
    select count(*) from public.invites
    where inviter_id = me and used_at is null and expires_at > now()
  ) >= 20 then
    return null;
  end if;

  insert into public.invites (inviter_id) values (me)
  returning code into new_code;

  return new_code;
end;
$$;

-- 5) 링크 상태 보기. 닉네임은 쓸 수 있는 링크일 때와 이미 친구일 때만 알려 줘요.
--    status: not_found / self / already / used / expired / open
create function public.get_invite(p_code text)
returns table (nickname text, status text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  inv public.invites%rowtype;
  inviter_nickname text;
begin
  if me is null then
    return;
  end if;

  select * into inv from public.invites where code = p_code;
  if not found then
    return query select null::text, 'not_found'::text;
    return;
  end if;

  select p.nickname into inviter_nickname
  from public.profiles p where p.id = inv.inviter_id;

  if inv.inviter_id = me then
    return query select inviter_nickname, 'self'::text;
  elsif exists (
    select 1 from public.friendships f
    where f.user_id = me and f.friend_id = inv.inviter_id
  ) then
    return query select inviter_nickname, 'already'::text;
  elsif inv.used_at is not null then
    return query select null::text, 'used'::text;
  elsif inv.expires_at <= now() then
    return query select null::text, 'expired'::text;
  else
    return query select inviter_nickname, 'open'::text;
  end if;
end;
$$;

-- 6) "친구 맺기": 두 줄을 한 번에 넣고, 링크를 쓴 것으로 표시해요.
--    돌려주는 값: ok / not_found / self / already / used / expired / not_logged_in
create function public.accept_invite(p_code text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  inv public.invites%rowtype;
begin
  if me is null then
    return 'not_logged_in';
  end if;

  -- 두 사람이 같은 때에 눌러도 한 사람만 되게 줄을 잠가요.
  select * into inv from public.invites where code = p_code for update;
  if not found then
    return 'not_found';
  end if;
  if inv.inviter_id = me then
    return 'self';
  end if;
  if exists (
    select 1 from public.friendships
    where user_id = me and friend_id = inv.inviter_id
  ) then
    return 'already';
  end if;
  if inv.used_at is not null then
    return 'used';
  end if;
  if inv.expires_at <= now() then
    return 'expired';
  end if;

  insert into public.friendships (user_id, friend_id)
  values (me, inv.inviter_id), (inv.inviter_id, me)
  on conflict do nothing;

  update public.invites set used_by = me, used_at = now() where code = p_code;

  return 'ok';
end;
$$;

-- 함수는 로그인한 사람만 부를 수 있어요.
revoke execute on function public.create_invite() from public, anon;
revoke execute on function public.get_invite(text) from public, anon;
revoke execute on function public.accept_invite(text) from public, anon;
grant execute on function public.create_invite() to authenticated;
grant execute on function public.get_invite(text) to authenticated;
grant execute on function public.accept_invite(text) to authenticated;
