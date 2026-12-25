-- 관리자 페이지에서 쓰는 것 (12/26 토). 근거: docs/decisions.md 76·78번
--
-- 지키는 것
--   · 관리자는 지금 쓰는 카카오나 구글 계정에 표시해요. 표시는 SQL Editor에서만 할 수 있어요(맨 아래 5).
--   · 관리자인지는 함수마다 데이터베이스가 다시 확인해요. 아니면 모두 거절해요.
--   · 사진과 글의 표(photos, comments, replies)는 관리자에게도 새로 열지 않아요.
--     열면 관리자가 평소에 쓰는 앱 화면에도 친구가 아닌 사람의 사진이 섞여 나와요.
--   · ops의 함수는 지금처럼 SQL Editor에서만 불러요. 여기 함수가 안에서 대신 불러요.
-- 처음부터 끝까지 한 덩어리로 돌아요. 중간에 틀리면 아무것도 바뀌지 않아요.

begin;

-- 1) 관리자 명단. 앱에서는 아무도 못 읽고 못 고쳐요
create table private.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table private.admins enable row level security;
revoke all on private.admins from public, anon, authenticated;

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from private.admins where user_id = auth.uid());
$$;

-- 관리자가 아니면 여기서 멈춰요. 아래 함수는 모두 이것부터 불러요
create function private.need_admin()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'permission denied' using errcode = '42501';
  end if;
end;
$$;
revoke execute on function private.need_admin() from public, anon, authenticated;

-- 2) 보기
-- 처음 여는 화면: 가입한 사람, 시작한 주, 사진. 이메일은 넣지 않아요
create function public.admin_home()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform private.need_admin();
  return jsonb_build_object(
    'users', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', u.id,
        'n', p.nickname,
        'a', p.wear_animal,
        'by', u.raw_app_meta_data ->> 'provider',
        'at', u.created_at,
        'f', (select count(*) from public.friendships f where f.user_id = u.id)
      ) order by u.created_at desc, u.id), '[]')
      from auth.users u
      left join public.profiles p on p.id = u.id
    ),
    'weeks', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', w.id, 't', w.title, 'at', w.reveal_at
      ) order by w.reveal_at desc), '[]')
      from public.weeks w
      where w.starts_at <= now()
        and (w.planet_shape is not null or exists (select 1 from public.photos p where p.week_id = w.id))
    ),
    'photos', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', p.id, 'u', p.user_id, 'w', p.week_id, 't', p.caption, 'at', p.created_at, 'h', p.hidden_at
      ) order by p.created_at desc, p.id), '[]')
      from public.photos p
    )
  );
end;
$$;

-- 한 사람: 아는 이름, 스타, 친구, 친구에게 남긴 글과 이모지, 답글
create function public.admin_user(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.need_admin();
  if not exists (select 1 from auth.users where id = p_id) then
    return null;
  end if;
  -- 스타는 본인이 앱을 열 때와 같은 방법으로 먼저 적고 세요
  perform public.pay_stars(p_id);
  return jsonb_build_object(
    'kn', (select known_name from public.profiles where id = p_id),
    'st', (select coalesce(sum(amount), 0) from public.star_ledger where user_id = p_id),
    'fr', (
      select coalesce(jsonb_agg(f.friend_id order by f.created_at desc), '[]')
      from public.friendships f where f.user_id = p_id
    ),
    's', (
      select coalesce(jsonb_agg(jsonb_build_object('p', s.photo_id, 'k', s.kind, 'at', s.created_at)), '[]')
      from public.stickers s where s.user_id = p_id
    ),
    'c', (
      select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'p', c.photo_id, 'b', c.body, 'at', c.created_at, 'h', c.hidden_at)), '[]')
      from public.comments c where c.user_id = p_id
    ),
    'r', (
      select coalesce(jsonb_agg(jsonb_build_object('id', r.comment_id, 'p', c.photo_id, 'to', c.user_id, 'b', r.body, 'at', r.created_at, 'h', r.hidden_at)), '[]')
      from public.replies r join public.comments c on c.id = r.comment_id
      where r.user_id = p_id
    )
  );
end;
$$;

-- 이메일은 "보기"를 눌렀을 때만 한 사람 것을 꺼내요
create function public.admin_email(p_id uuid)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform private.need_admin();
  return (select email from auth.users where id = p_id);
end;
$$;

-- 사진 한 장이 받은 이모지와 글, 답글
create function public.admin_photo(p_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform private.need_admin();
  return jsonb_build_object(
    's', (
      select coalesce(jsonb_agg(jsonb_build_object('u', s.user_id, 'k', s.kind) order by s.created_at), '[]')
      from public.stickers s where s.photo_id = p_id
    ),
    'c', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', c.id, 'u', c.user_id, 'b', c.body, 'h', c.hidden_at,
        'r', (
          select jsonb_build_object('u', r.user_id, 'b', r.body, 'h', r.hidden_at)
          from public.replies r where r.comment_id = c.id
        )
      ) order by c.created_at), '[]')
      from public.comments c where c.photo_id = p_id
    )
  );
end;
$$;

-- 사진 파일의 자리
create function public.admin_photo_path(p_id uuid)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform private.need_admin();
  return (select storage_path from public.photos where id = p_id);
end;
$$;

-- 3) 가리기, 다시 보이기, 지우기. 가리거나 지우면 올린 사람에게 이유와 함께 앱에서 알려요(약관 6장)
-- 돌려주는 값: ok / no_reason / not_found
create function public.admin_hide(p_kind text, p_id uuid, p_reason text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.need_admin();
  if coalesce(trim(p_reason), '') = '' then
    return 'no_reason';
  end if;
  if not exists (select 1 from ops.find(p_kind, p_id)) then
    return 'not_found';
  end if;
  perform ops.hide(p_kind, p_id, p_reason);
  return 'ok';
end;
$$;

create function public.admin_show(p_kind text, p_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.need_admin();
  if not exists (select 1 from ops.find(p_kind, p_id)) then
    return 'not_found';
  end if;
  perform ops.show(p_kind, p_id);
  return 'ok';
end;
$$;

create function public.admin_remove(p_kind text, p_id uuid, p_reason text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.need_admin();
  if coalesce(trim(p_reason), '') = '' then
    return 'no_reason';
  end if;
  if not exists (select 1 from ops.find(p_kind, p_id)) then
    return 'not_found';
  end if;
  perform ops.remove(p_kind, p_id, p_reason);
  return 'ok';
end;
$$;

-- 계정을 지우기 전에 먼저 치울 것: 사진 파일의 자리와 카카오 회원 번호(연결을 끊을 때 써요)
-- 관리자 계정이면 빈 값이에요. 관리자 계정은 이 페이지에서 지우지 못해요
create function public.admin_user_leftovers(p_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform private.need_admin();
  if not exists (select 1 from auth.users where id = p_id)
    or exists (select 1 from private.admins where user_id = p_id) then
    return null;
  end if;
  return jsonb_build_object(
    'files', (select coalesce(jsonb_agg(storage_path), '[]') from public.photos where user_id = p_id),
    'kakao', (select provider_id from auth.identities where user_id = p_id and provider = 'kakao' limit 1)
  );
end;
$$;

-- 계정 지우기. 탈퇴할 때와 똑같이 사진, 글, 이모지, 친구 관계, 스타가 같이 지워져요. 되돌릴 수 없어요
-- 돌려주는 값: ok / is_admin / not_found
create function public.admin_remove_user(p_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.need_admin();
  if exists (select 1 from private.admins where user_id = p_id) then
    return 'is_admin';
  end if;
  delete from auth.users where id = p_id;
  return case when found then 'ok' else 'not_found' end;
end;
$$;

do $$
declare
  f regprocedure;
begin
  for f in
    select p.oid::regprocedure from pg_proc p
    where p.pronamespace = 'public'::regnamespace and (p.proname like 'admin\_%' or p.proname = 'is_admin')
  loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end;
$$;

-- 4) 사진 파일: 관리자는 보고 지울 수 있어요. 넣거나 바꾸지는 못해요
create policy "photos 저장소: 관리자가 읽기"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'photos' and (select public.is_admin()));

create policy "photos 저장소: 관리자가 지우기"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'photos' and (select public.is_admin()));

-- 5) 관리자로 적기와 빼기. SQL Editor에서만 써요
create function ops.make_admin(p_nickname text)
returns text
language plpgsql set search_path = ''
as $$
declare
  v uuid;
begin
  select id into v from public.profiles where public.nickname_key(nickname) = public.nickname_key(p_nickname);
  if v is null then
    return '그 닉네임을 쓰는 사람이 없어요.';
  end if;
  insert into private.admins (user_id) values (v) on conflict do nothing;
  return '관리자로 적었어요.';
end;
$$;

create function ops.drop_admin(p_nickname text)
returns text
language plpgsql set search_path = ''
as $$
begin
  delete from private.admins a using public.profiles p
  where p.id = a.user_id and public.nickname_key(p.nickname) = public.nickname_key(p_nickname);
  return case when found then '관리자에서 뺐어요.' else '관리자가 아니에요.' end;
end;
$$;

revoke execute on all functions in schema ops from public, anon, authenticated;

commit;
