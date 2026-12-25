-- 첫 배포에 맞춘 것 (12/25 금). 20261225000000_new_app.sql 바로 다음에 넣어요.
--   1) 크리스마스에만 쓰는 씨앗과 행성 다섯  2) 별마당은 액세서리와 프로필만  3) 산타 모자 선물
--   4) 잊지 않게 알림의 처음 값  5) 알림을 켜자마자 재촉하지 않기, 볼 행성이 없는 사람에게는 공개 알림을 보내지 않기
--   6) 튜토리얼을 마친 선물 500 스타  7) 닉네임은 8자까지, 하나뿐
--   8) 친구들이 아는 이름 4자까지, 두 이름은 2주에 한 번만 바꾸기

-- 1) 색 번호 9는 크리스마스 행성이에요. 모양은 0 트리, 1 산타, 2 루돌프, 3 리스, 4 눈 마을
--    화면의 번호 = 8 + 9×8 + 모양 = 80~84
alter table public.weeks drop constraint weeks_planet_color_check;
alter table public.weeks add constraint weeks_planet_color_check
  check (planet_color between 0 and 8 or (planet_color = 9 and planet_shape between 0 and 4));

-- 고른 행성: 0 트리 (12/25 금에 정함)
update public.weeks set planet_shape = 0, planet_color = 9
where title = '크리스마스 풍경' and starts_at = '2026-12-20 21:00+09';

-- 2) 프로필 동물 둘을 더하고, 지금 안 파는 갈래는 팔지 않게
insert into public.shop_items (id, kind, price) values
  ('animal-mouse', 'animal', 400),
  ('animal-cheese-cat', 'animal', 400);
update public.shop_items set on_sale = false where kind in ('scarf', 'frame', 'bubble', 'yard');

-- 3) 특별한 주의 선물. 그 주의 행성이 공개된 뒤 처음 본 사람에게 한 번만
insert into public.shop_items (id, kind, price, on_sale) values ('head-santa', 'head', null, false);

create table public.week_gifts (
  week_id bigint primary key references public.weeks (id) on delete cascade,
  item_id text not null references public.shop_items (id)
);
alter table public.week_gifts enable row level security;
revoke all on public.week_gifts from anon, authenticated;

insert into public.week_gifts (week_id, item_id)
select id, 'head-santa' from public.weeks
where title = '크리스마스 풍경' and starts_at = '2026-12-20 21:00+09';

-- 돌려주는 값: ok / owned / not_yet / not_found / not_logged_in
create function public.take_week_gift(p_week_id bigint)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  v_item text;
  v_reveal timestamptz;
  v_joined timestamptz;
begin
  if me is null or not exists (select 1 from public.profiles where id = me) then
    return 'not_logged_in';
  end if;
  select g.item_id, w.reveal_at into v_item, v_reveal
  from public.week_gifts g join public.weeks w on w.id = g.week_id
  where g.week_id = p_week_id;
  if v_item is null then
    return 'not_found';
  end if;
  -- 공개 전이거나, 그 행성이 태어난 뒤에 들어온 사람
  select min(agreed_at) into v_joined from public.consents where user_id = me;
  if now() < v_reveal or v_joined is null or v_joined >= v_reveal then
    return 'not_yet';
  end if;
  insert into public.owned_items (user_id, item_id) values (me, v_item)
  on conflict (user_id, item_id) do nothing;
  return case when found then 'ok' else 'owned' end;
end;
$$;

revoke execute on function public.take_week_gift(bigint) from public, anon;
grant execute on function public.take_week_gift(bigint) to authenticated;

-- 4) 잊지 않게 알림은 알림을 처음 켤 때 목요일 밤 8시로 같이 켜져요(app/api/so/route.ts).
--    알림만 켜 두고 이것은 고르지 않은 베타 사람은 전처럼 꺼 둔 채로 남겨요.
insert into public.reminders (user_id, weekday, at_minute, enabled)
select distinct user_id, 4, 1200, false from public.push_subscriptions
on conflict (user_id) do nothing;

-- 5) 목요일 밤 8시가 지난 뒤에 알림을 켠 사람에게 바로 "애타게 기다리고 있어요"가 가지 않게.
--    20261210180000의 함수에 조건 둘(updated_at, 모인 사진)과 고른 동물만 더했어요. 나머지는 똑같아요.
create or replace function public.claim_due_notifications(p_secret text)
returns table (kind text, endpoint text, p256dh text, auth text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  now_kst timestamp := now() at time zone 'Asia/Seoul';
  today smallint := extract(dow from now_kst)::smallint;
  minute_now smallint := (extract(hour from now_kst) * 60 + extract(minute from now_kst))::smallint;
  current_week bigint;
  born_week bigint;
begin
  if p_secret is null or not exists (
    select 1 from private.app_secrets s
    where s.key = 'cron_secret' and s.value = p_secret
  ) then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

  -- 공개 알림: 공개 시각이 막 지난 주(1시간 안)에, 한 번만.
  -- 나와 친구가 모은 사진이 한 장도 없으면 태어난 행성이 없어서 보내지 않아요(12/25 금).
  update public.weeks w
  set reveal_notified_at = now()
  where w.reveal_notified_at is null
    and w.reveal_at <= now()
    and w.reveal_at > now() - interval '1 hour'
  returning w.id into born_week;

  if born_week is not null then
    return query
      select 'reveal'::text, s.endpoint, s.p256dh, s.auth
      from public.push_subscriptions s
      where exists (
        select 1 from public.photos p
        where p.week_id = born_week
          and (
            p.user_id = s.user_id
            or (p.hidden_at is null and exists (
              select 1 from public.friendships f
              where f.user_id = s.user_id and f.friend_id = p.user_id
            ))
          )
      );
  end if;

  -- 리마인드: 정한 요일·시각이 지났고, 이번 주에 아직 안 보냈고, 이번 주 사진이 0장인 사람에게만.
  select w.id into current_week
  from public.weeks w
  where w.starts_at <= now() and now() < w.reveal_at
  order by w.starts_at desc
  limit 1;

  if current_week is null then
    return;
  end if;

  return query
    with due as (
      update public.reminders r
      set last_sent_week_id = current_week
      where r.enabled
        and r.weekday = today
        and r.at_minute <= minute_now
        -- 정한 시각이 지난 뒤에 켜거나 바꾼 사람에게는 다음 주부터 보내요
        and r.updated_at < (now_kst::date + make_interval(mins => r.at_minute)) at time zone 'Asia/Seoul'
        and r.last_sent_week_id is distinct from current_week
        and not exists (
          select 1 from public.photos p
          where p.user_id = r.user_id and p.week_id = current_week
        )
      returning r.user_id
    )
    -- 다른 동물을 데려온 사람에게는 그 동물의 이름으로 보내요(reminder animal-mouse처럼 뒤에 붙여요)
    select concat_ws(' ', 'reminder', a.wear_animal), s.endpoint, s.p256dh, s.auth
    from due d
    join public.profiles a on a.id = d.user_id
    join public.push_subscriptions s on s.user_id = d.user_id;
end;
$$;

-- 6) 튜토리얼을 마치면 500 스타(12/25 금에 정함). 한 사람에게 한 번만이고, 튜토리얼을 다시 봐도 더 주지 않아요.
--    튜토리얼을 봤다는 줄(tutorial_views)을 보고 주기 때문에, 스타를 보거나 쓸 때 저절로 장부에 적혀요.
alter table public.star_ledger drop constraint star_ledger_reason_check;
alter table public.star_ledger add constraint star_ledger_reason_check
  check (reason in ('photo', 'buy', 'tutorial'));

create or replace function public.pay_stars(p_user uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.star_ledger (user_id, amount, reason, ref, created_at)
  select distinct p.user_id, 100, 'photo', w.id::text, w.reveal_at
  from public.photos p
  join public.weeks w on w.id = p.week_id
  where p.user_id = p_user
    and w.planet_shape is not null
    and w.reveal_at <= now()
    and exists (select 1 from public.profiles where id = p_user)
    and not exists (
      select 1 from public.star_ledger l
      where l.user_id = p_user and l.reason = 'photo' and l.ref = w.id::text
    )
  on conflict (user_id, reason, ref) do nothing;

  insert into public.star_ledger (user_id, amount, reason, ref, created_at)
  select t.user_id, 500, 'tutorial', 'done', t.seen_at
  from public.tutorial_views t
  where t.user_id = p_user
    and exists (select 1 from public.profiles where id = p_user)
    and not exists (
      select 1 from public.star_ledger l
      where l.user_id = p_user and l.reason = 'tutorial'
    )
  on conflict (user_id, reason, ref) do nothing;
$$;

-- 7) 닉네임은 8자까지, 그리고 하나뿐이에요(12/25 금에 정함).
--    8자는 새로 정하거나 바꿀 때만 봐요. 이미 9~12자로 쓰고 있는 사람의 이름은 그대로 남아요(표의 검사는 12자 그대로 둬요).
--    하나뿐인지는 띄어쓰기, 영어 대소문자, 보이지 않는 글자를 빼고 견줘요(여름비 = 여름 비).
create function public.nickname_key(p text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select lower(regexp_replace(normalize(coalesce(p, ''), NFKC), '[[:space:]\u00AD\u200B\u200C\u200E\u200F\u2060\uFEFF]+', '', 'g'));
$$;

revoke execute on function public.nickname_key(text) from public, anon;
grant execute on function public.nickname_key(text) to authenticated;

-- 베타에서 이미 겹친 이름이 있으면, 먼저 가입한 사람이 그대로 쓰고 나중 사람은 뒤에 숫자가 붙어요. 설정에서 바꿀 수 있어요.
do $$
declare
  r record;
  n int;
  v text;
begin
  for r in
    select id, nickname from (
      select id, nickname, created_at,
        row_number() over (partition by public.nickname_key(nickname) order by created_at, id) as k
      from public.profiles
    ) t
    where k > 1
    order by created_at, id
  loop
    n := 2;
    loop
      v := r.nickname || n;
      if public.text_length(v) > 12 or char_length(v) > 120 then
        v := '친구' || n;
      end if;
      exit when not exists (select 1 from public.profiles where public.nickname_key(nickname) = public.nickname_key(v));
      n := n + 1;
    end loop;
    update public.profiles set nickname = v where id = r.id;
  end loop;
end;
$$;

create unique index profiles_nickname_one on public.profiles (public.nickname_key(nickname));

-- 8) 친구들이 아는 이름(적고 싶은 사람만, 4자까지)과, 두 이름은 2주에 한 번만 바꾸기(12/25 금에 정함).
--    아는 이름은 겹쳐도 되고, 친구에게만 보여요. 초대장에는 지금처럼 닉네임만 나와요.
--    바꾼 날부터 14일째 되는 날(한국 시간)에 다시 바꿀 수 있어요. 가입할 때 정한 것과 처음 적는 것은 세지 않아요.
--    아는 이름을 지우는 것은 언제나 돼요. 본인이 자기 정보를 지우는 일이라서요.
alter table public.profiles
  add column known_name text check (public.text_length(known_name) between 1 and 4 and char_length(known_name) <= 60);

create table public.name_changes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  nickname_at timestamptz,
  known_name_at timestamptz
);
alter table public.name_changes enable row level security;
revoke all on public.name_changes from anon, authenticated;
grant select on public.name_changes to authenticated;
create policy "name_changes: 내 줄만 읽기"
  on public.name_changes for select to authenticated
  using (user_id = (select auth.uid()));

-- 다시 바꿀 수 있는지
create function public.name_open(p_at timestamptz)
returns boolean
language sql
stable
set search_path = ''
as $$
  select p_at is null
    or (now() at time zone 'Asia/Seoul')::date >= (p_at at time zone 'Asia/Seoul')::date + 14;
$$;
revoke execute on function public.name_open(timestamptz) from public, anon, authenticated;

-- 이름 정하는 화면. 이미 동의하고 들어온 사람이 다시 부르면 이름은 그대로 둬요(2주 제한을 돌아가지 못하게)
-- 돌려주는 값: ok / bad_nickname / bad_known_name / taken / no_consent / not_logged_in
drop function public.start_membership(text, text, boolean);
create function public.start_membership(p_nickname text, p_terms_version text, p_over_14 boolean, p_known_name text default null)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  v_name text := normalize(trim(coalesce(p_nickname, '')), NFC);
  v_known text := nullif(normalize(trim(coalesce(p_known_name, '')), NFC), '');
begin
  if me is null then
    return 'not_logged_in';
  end if;
  if p_over_14 is not true
    or p_terms_version is null
    or p_terms_version !~ '^\d{4}-\d{2}-\d{2}$' then
    return 'no_consent';
  end if;
  if public.text_length(v_name) not between 1 and 8 or char_length(v_name) > 120
    or public.nickname_key(v_name) = '' then
    return 'bad_nickname';
  end if;
  if public.nickname_key(v_known) = '' then
    v_known := null;
  end if;
  if v_known is not null and (public.text_length(v_known) not between 1 and 4 or char_length(v_known) > 60) then
    return 'bad_known_name';
  end if;

  if not exists (select 1 from public.consents where user_id = me) then
    -- 두 사람이 같은 순간에 같은 이름을 눌러도 표가 한 사람만 받아요
    begin
      insert into public.profiles (id, nickname, known_name) values (me, v_name, v_known)
      on conflict (id) do update set nickname = excluded.nickname, known_name = excluded.known_name;
    exception when unique_violation then
      return 'taken';
    end;
  end if;

  insert into public.consents (user_id, terms_version, over_14)
  values (me, p_terms_version, true)
  on conflict do nothing;

  return 'ok';
end;
$$;
revoke execute on function public.start_membership(text, text, boolean, text) from public, anon;
grant execute on function public.start_membership(text, text, boolean, text) to authenticated;

-- 돌려주는 값: ok / bad_nickname / taken / wait / not_logged_in
create or replace function public.change_nickname(p_nickname text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  v_name text := normalize(trim(coalesce(p_nickname, '')), NFC);
  v_old text;
begin
  if me is null then
    return 'not_logged_in';
  end if;
  if public.text_length(v_name) not between 1 and 8 or char_length(v_name) > 120
    or public.nickname_key(v_name) = '' then
    return 'bad_nickname';
  end if;
  select nickname into v_old from public.profiles where id = me for update;
  if not found then
    return 'not_logged_in';
  end if;
  if v_old = v_name then
    return 'ok';
  end if;
  if not public.name_open((select nickname_at from public.name_changes where user_id = me)) then
    return 'wait';
  end if;
  begin
    update public.profiles set nickname = v_name where id = me;
  exception when unique_violation then
    return 'taken';
  end;
  insert into public.name_changes (user_id, nickname_at) values (me, now())
  on conflict (user_id) do update set nickname_at = excluded.nickname_at;
  return 'ok';
end;
$$;

-- 비워서 부르면 지워요
-- 돌려주는 값: ok / bad_known_name / wait / not_logged_in
create function public.change_known_name(p_name text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  v_name text := nullif(normalize(trim(coalesce(p_name, '')), NFC), '');
  v_old text;
  v_open boolean;
begin
  if me is null then
    return 'not_logged_in';
  end if;
  if public.nickname_key(v_name) = '' then
    v_name := null;
  end if;
  if v_name is not null and (public.text_length(v_name) not between 1 and 4 or char_length(v_name) > 60) then
    return 'bad_known_name';
  end if;
  select known_name into v_old from public.profiles where id = me for update;
  if not found then
    return 'not_logged_in';
  end if;
  if v_old is not distinct from v_name then
    return 'ok';
  end if;
  v_open := public.name_open((select known_name_at from public.name_changes where user_id = me));
  if v_name is not null and not v_open then
    return 'wait';
  end if;
  update public.profiles set known_name = v_name where id = me;
  if v_old is not null and v_open then
    insert into public.name_changes (user_id, known_name_at) values (me, now())
    on conflict (user_id) do update set known_name_at = excluded.known_name_at;
  end if;
  return 'ok';
end;
$$;
revoke execute on function public.change_known_name(text) from public, anon;
grant execute on function public.change_known_name(text) to authenticated;
