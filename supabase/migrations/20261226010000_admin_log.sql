-- 관리자 페이지의 접속 기록 (12/26 토). 근거: docs/decisions.md 85번
-- 「개인정보의 안전성 확보조치 기준」 제8조(접속 기록 1년 이상), 제5조제3항(권한을 준 기록 3년)
--
-- 지키는 것
--   · 기록은 데이터베이스의 함수가 스스로 적어요. 적지 못하면 보는 것도, 지우는 것도 되지 않아요.
--   · 적는 것: 누가, 언제, 어디에서(IP 주소), 누구의 정보로, 무엇을. 사진이나 글의 내용, 이유, 닉네임은 적지 않아요.
--   · 기록은 고치지 못하고, 기간이 남아 있으면 지우지도 못해요. SQL Editor에서도요.
--   · 유저가 탈퇴해도 기록은 남아요. 남는 것은 번호뿐이라 누구였는지는 알 수 없어요.
-- 처음부터 끝까지 한 덩어리로 돌아요. 중간에 틀리면 아무것도 바뀌지 않아요.

begin;

-- 1) 기록하는 표. 앱에서는 관리자도 직접 못 읽어요
create table private.admin_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  keep_until timestamptz not null default now() + interval '1 year',
  admin_id uuid,   -- 비어 있으면 SQL Editor에서 한 일
  ip text,         -- 관리자 페이지를 연 곳의 주소
  via text,        -- 데이터베이스가 직접 본 주소. 페이지를 거치면 우리 서버의 주소예요
  act text not null,
  kind text,
  user_id uuid,    -- 누구의 정보인지. 비어 있으면 모두
  item_id uuid     -- 사진이나 글의 번호
);
alter table private.admin_log enable row level security;
revoke all on private.admin_log from public, anon, authenticated;

create function private.guard_admin_log()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    if old.keep_until < now() then
      return old;
    end if;
  end if;
  raise exception '접속 기록은 고치거나 지울 수 없어요.';
end;
$$;
create trigger guard_admin_log before update or delete on private.admin_log
  for each row execute function private.guard_admin_log();
create trigger guard_admin_log_all before truncate on private.admin_log
  for each statement execute function private.guard_admin_log();

-- 2) 한 줄 적기. 아래 함수들만 불러요
create function private.note_admin(p_act text, p_user uuid default null, p_item uuid default null, p_kind text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  h jsonb := nullif(current_setting('request.headers', true), '')::jsonb;
begin
  insert into private.admin_log (admin_id, ip, via, act, kind, user_id, item_id)
  values (
    auth.uid(),
    nullif(left(regexp_replace(h ->> 'x-admin-from', '[^0-9a-fA-F:.]', '', 'g'), 45), ''),
    nullif(left(regexp_replace(coalesce(h ->> 'cf-connecting-ip', split_part(h ->> 'x-forwarded-for', ',', 1)), '[^0-9a-fA-F:.]', '', 'g'), 45), ''),
    p_act, p_kind, p_user, p_item
  );
end;
$$;

-- 3) 관리자로 적거나 뺀 것은 3년 남겨요. 어떤 방법으로 바꿔도 적혀요
create function private.note_admins()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into private.admin_log (admin_id, act, user_id, keep_until)
  values (
    auth.uid(),
    case tg_op when 'INSERT' then 'admin_on' else 'admin_off' end,
    case tg_op when 'INSERT' then new.user_id else old.user_id end,
    now() + interval '3 years'
  );
  return null;
end;
$$;
create trigger note_admins after insert or delete on private.admins
  for each row execute function private.note_admins();

-- 이미 관리자로 적어 둔 사람
insert into private.admin_log (at, act, user_id, keep_until)
select added_at, 'admin_on', user_id, added_at + interval '3 years' from private.admins;

revoke execute on function private.guard_admin_log(), private.note_admin(text, uuid, uuid, text), private.note_admins() from public, anon, authenticated;

-- 4) 보기와 고치기: 하는 일은 그대로이고, 한 줄 적는 것만 더했어요(20261226000000_admin.sql의 2, 3)
create or replace function public.admin_home()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.need_admin();
  perform private.note_admin('home');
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

create or replace function public.admin_user(p_id uuid)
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
  perform private.note_admin('user', p_id);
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

create or replace function public.admin_email(p_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v text;
begin
  perform private.need_admin();
  select email into v from auth.users where id = p_id;
  if found then
    perform private.note_admin('email', p_id);
  end if;
  return v;
end;
$$;

create or replace function public.admin_photo(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v uuid;
begin
  perform private.need_admin();
  select user_id into v from public.photos where id = p_id;
  if found then
    perform private.note_admin('photo', v, p_id);
  end if;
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

create or replace function public.admin_photo_path(p_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.photos;
begin
  perform private.need_admin();
  select * into v from public.photos where id = p_id;
  if found then
    perform private.note_admin('file', v.user_id, p_id);
  end if;
  return v.storage_path;
end;
$$;

create or replace function public.admin_hide(p_kind text, p_id uuid, p_reason text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v uuid;
begin
  perform private.need_admin();
  if coalesce(trim(p_reason), '') = '' then
    return 'no_reason';
  end if;
  select author into v from ops.find(p_kind, p_id);
  if not found then
    return 'not_found';
  end if;
  perform ops.hide(p_kind, p_id, p_reason);
  perform private.note_admin('hide', v, p_id, p_kind);
  return 'ok';
end;
$$;

create or replace function public.admin_show(p_kind text, p_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v uuid;
begin
  perform private.need_admin();
  select author into v from ops.find(p_kind, p_id);
  if not found then
    return 'not_found';
  end if;
  perform ops.show(p_kind, p_id);
  perform private.note_admin('show', v, p_id, p_kind);
  return 'ok';
end;
$$;

create or replace function public.admin_remove(p_kind text, p_id uuid, p_reason text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v uuid;
begin
  perform private.need_admin();
  if coalesce(trim(p_reason), '') = '' then
    return 'no_reason';
  end if;
  select author into v from ops.find(p_kind, p_id);
  if not found then
    return 'not_found';
  end if;
  perform ops.remove(p_kind, p_id, p_reason);
  perform private.note_admin('remove', v, p_id, p_kind);
  return 'ok';
end;
$$;

create or replace function public.admin_user_leftovers(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.need_admin();
  if not exists (select 1 from auth.users where id = p_id)
    or exists (select 1 from private.admins where user_id = p_id) then
    return null;
  end if;
  perform private.note_admin('leftovers', p_id);
  return jsonb_build_object(
    'files', (select coalesce(jsonb_agg(storage_path), '[]') from public.photos where user_id = p_id),
    'kakao', (select provider_id from auth.identities where user_id = p_id and provider = 'kakao' limit 1)
  );
end;
$$;

create or replace function public.admin_remove_user(p_id uuid)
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
  if not found then
    return 'not_found';
  end if;
  perform private.note_admin('leave', p_id);
  return 'ok';
end;
$$;

-- 5) 기록 보기. 새것부터 500줄씩이고, 기록을 본 것도 적혀요
create function public.admin_log(p_before bigint default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.need_admin();
  perform private.note_admin('log');
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'i', l.id, 'at', l.at, 'a', l.admin_id, 'ip', coalesce(l.ip, l.via), 'k', l.act, 'w', l.kind, 'u', l.user_id, 'p', l.item_id
    ) order by l.id desc), '[]')
    from (
      select * from private.admin_log where p_before is null or id < p_before order by id desc limit 500
    ) l
  );
end;
$$;
revoke execute on function public.admin_log(bigint) from public, anon;
grant execute on function public.admin_log(bigint) to authenticated;

-- 6) 기간이 지난 기록은 날마다 새벽 3시 40분에 저절로 지워요
select cron.schedule(
  'delete-old-admin-log',
  '40 18 * * *',
  $job$ delete from private.admin_log where keep_until < now(); $job$
);

commit;
