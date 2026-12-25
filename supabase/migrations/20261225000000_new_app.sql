-- 새 앱에 필요한 표와 권한 (12/24 목에 씀)
-- 근거: docs/30_rebuild-handoff.md 3장, docs/decisions.md 9·15·27·31·32·42·43번, docs/41_data-move.md
--
-- 넣는 때: 새 앱을 배포하기 바로 전. 한 번만 돌려요.
--   · 지금 앱(베타)은 이 파일을 넣은 뒤에도 그대로 돌아가요.
--     다만 한 주에 한 장, 글 20자 제한은 넣는 순간부터 걸려요.
--   · 스타를 주는 규칙은 pay_stars 하나에 모여 있어요. 규칙이 바뀌면 거기만 고쳐요.
--   · 처음부터 끝까지 한 덩어리로 돌아요. 중간에 틀리면 아무것도 바뀌지 않아요.

begin;

-- ─────────────────────────────────────────────────────────────
-- 1) 글자 수 세기: 이모지도 한 글자로 세요.
--    화면의 lib/text.ts와 같은 규칙이에요. 한쪽을 고치면 다른 쪽도 고쳐요.
-- ─────────────────────────────────────────────────────────────
create function public.text_length(p_text text)
returns integer
language sql
immutable
strict
set search_path = ''
as $$
  select char_length(
    regexp_replace(
      regexp_replace(
        regexp_replace(
          normalize(trim(p_text), NFC),
          -- 앞 글자에 붙기만 하는 것: 모양 바꿈표, 피부색, 키캡, 깃발 꼬리표
          '[\uFE0E\uFE0F\u20E3\U0001F3FB-\U0001F3FF\U000E0020-\U000E007F]', '', 'g'),
        -- 이어 붙이는 표와 그 뒤의 한 글자 (가족 이모지)
        '\u200D.?', '', 'g'),
      -- 나라 깃발은 글자 둘이 하나예요
      '[\U0001F1E6-\U0001F1FF]{2}', 'F', 'g')
  );
$$;

revoke execute on function public.text_length(text) from public, anon;
grant execute on function public.text_length(text) to authenticated;

-- 닉네임 12자. 예전 검사는 이모지를 여러 글자로 세서 바꿔요.
alter table public.profiles drop constraint profiles_nickname_check;
alter table public.profiles add constraint profiles_nickname_check
  check (public.text_length(nickname) between 1 and 12 and char_length(nickname) <= 120);

-- 사진 글 20자 (decisions 9번). 서버에 20자를 넘는 글은 없어요(12/24 목 확인).
alter table public.photos drop constraint photos_caption_check;
alter table public.photos add constraint photos_caption_check
  check (public.text_length(caption) between 1 and 20 and char_length(caption) <= 200);

-- 친구에게 남기는 글은 40자 그대로(decisions 15번). 세는 방법만 같게 맞춰요.
alter table public.comments drop constraint comments_body_check;
alter table public.comments add constraint comments_body_check
  check (public.text_length(body) between 1 and 40 and char_length(body) <= 400);

-- ─────────────────────────────────────────────────────────────
-- 2) 가입: 계정이 먼저, 닉네임은 이름 화면에서
-- ─────────────────────────────────────────────────────────────
-- 이메일로 가입할 때(베타)만 예전처럼 닉네임 줄을 같이 만들어요.
-- 카카오와 구글은 계정만 생기고, 닉네임 줄은 아래 start_membership이 만들어요.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(new.raw_app_meta_data ->> 'provider', 'email') = 'email' then
    insert into public.profiles (id, nickname)
    values (new.id, trim(new.raw_user_meta_data ->> 'nickname'));
  end if;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- 약관에 동의한 기록. 나중에 채울 수 없어서 첫날부터 남겨요.
create table public.consents (
  user_id uuid not null references public.profiles (id) on delete cascade,
  terms_version text not null check (terms_version ~ '^\d{4}-\d{2}-\d{2}$'),
  over_14 boolean not null check (over_14),
  agreed_at timestamptz not null default now(),
  primary key (user_id, terms_version)
);

alter table public.consents enable row level security;
revoke all on public.consents from anon, authenticated;
grant select on public.consents to authenticated;

create policy "consents: 내 기록만 읽기"
  on public.consents for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- 이름 정하기: 닉네임 줄과 동의한 기록을 한 번에 남겨요.
-- 베타에서 이메일로 가입한 사람은 닉네임 줄이 이미 있어서, 이름만 고치고 동의를 남겨요.
-- 돌려주는 값: ok / bad_nickname / no_consent / not_logged_in
create function public.start_membership(p_nickname text, p_terms_version text, p_over_14 boolean)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  v_name text := normalize(trim(coalesce(p_nickname, '')), NFC);
begin
  if me is null then
    return 'not_logged_in';
  end if;
  if p_over_14 is not true
    or p_terms_version is null
    or p_terms_version !~ '^\d{4}-\d{2}-\d{2}$' then
    return 'no_consent';
  end if;
  if public.text_length(v_name) not between 1 and 12 or char_length(v_name) > 120 then
    return 'bad_nickname';
  end if;

  insert into public.profiles (id, nickname) values (me, v_name)
  on conflict (id) do update set nickname = excluded.nickname;

  insert into public.consents (user_id, terms_version, over_14)
  values (me, p_terms_version, true)
  on conflict do nothing;

  return 'ok';
end;
$$;

-- 닉네임 바꾸기 (설정)
-- 돌려주는 값: ok / bad_nickname / not_logged_in
create function public.change_nickname(p_nickname text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  v_name text := normalize(trim(coalesce(p_nickname, '')), NFC);
begin
  if me is null then
    return 'not_logged_in';
  end if;
  if public.text_length(v_name) not between 1 and 12 or char_length(v_name) > 120 then
    return 'bad_nickname';
  end if;
  update public.profiles set nickname = v_name where id = me;
  if not found then
    return 'not_logged_in';
  end if;
  return 'ok';
end;
$$;

-- 튜토리얼을 봤는지. 한 번 적으면 그대로예요.
create table public.tutorial_views (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  seen_at timestamptz not null default now()
);

alter table public.tutorial_views enable row level security;
revoke all on public.tutorial_views from anon, authenticated;
grant select on public.tutorial_views to authenticated;
grant insert (user_id) on public.tutorial_views to authenticated;

create policy "tutorial_views: 내 기록만 읽기"
  on public.tutorial_views for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "tutorial_views: 내 기록만 남기기"
  on public.tutorial_views for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- ─────────────────────────────────────────────────────────────
-- 3) 초대장: 로그인하기 전에도 보낸 사람의 닉네임 하나만
-- ─────────────────────────────────────────────────────────────
-- 닉네임은 쓸 수 있는 초대장, 내 초대장, 이미 친구일 때만 알려 줘요.
-- 쓴 초대장과 기한이 지난 초대장에서는 이름을 주지 않아요.
create or replace function public.get_invite(p_code text)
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
  select * into inv from public.invites where code = p_code;
  if not found then
    return query select null::text, 'not_found'::text;
    return;
  end if;

  select p.nickname into inviter_nickname
  from public.profiles p where p.id = inv.inviter_id;

  if me is not null and inv.inviter_id = me then
    return query select inviter_nickname, 'self'::text;
  elsif me is not null and exists (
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

revoke execute on function public.get_invite(text) from public;
grant execute on function public.get_invite(text) to anon, authenticated;

-- 닉네임 줄이 없는 사람(이름을 정하지 않고 나간 사람)이 친구를 맺으려 하면
-- 오류 대신 'no_profile'을 돌려줘요. 나머지는 예전과 같아요.
create or replace function public.accept_invite(p_code text)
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
  if not exists (select 1 from public.profiles where id = me) then
    return 'no_profile';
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

-- ─────────────────────────────────────────────────────────────
-- 4) 행성: 주마다 모양 하나와 색 하나
-- ─────────────────────────────────────────────────────────────
-- 번호는 docs/38_more-planets.md와 시안의 순서예요.
--   모양 0 두꺼운 고리, 1 얇은 고리 둘, 2 달, 3 도는 별, 4 구름, 5 더듬이, 6 새싹, 7 구슬 고리
--   색   0 하양, 1 분홍, 2 살구, 3 노랑, 4 연두, 5 민트, 6 하늘, 7 보라, 8 밤하늘
alter table public.weeks
  add column planet_shape smallint check (planet_shape between 0 and 7),
  add column planet_color smallint check (planet_color between 0 and 8);

-- 첫 두 주. 그림이 있는 짝만 쓸 수 있어요(시안의 번호 = 8 + 색×8 + 모양).
--   크리스마스 풍경: 연두 + 도는 별(43번), 겨울 하늘: 하늘 + 구름(60번)
update public.weeks set planet_shape = 3, planet_color = 4
where title = '크리스마스 풍경' and starts_at = '2026-12-20 21:00+09';
update public.weeks set planet_shape = 4, planet_color = 6
where title = '겨울 하늘' and starts_at = '2026-12-27 21:00+09';

-- 12/20(일)부터의 주는 행성 번호가 꼭 있어야 해요. 빠뜨리면 주제를 넣을 때 바로 거절돼요.
-- 번호가 없는 그 전의 주는 시험용이라 새 앱에 나오지 않아요.
alter table public.weeks add constraint weeks_planet_required
  check (
    starts_at < '2026-12-20 21:00+09'
    or (planet_shape is not null and planet_color is not null)
  );

-- 처음 여는지 돌려주기: 처음이면 true, 다시 여는 것이면 false.
-- 늦게 와도 태어나는 장면을 봐야 해서(decisions 27번) 일주일이 지난 행성도 적어요.
drop function public.record_reveal_view(bigint);
create function public.record_reveal_view(p_week_id bigint)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if not exists (select 1 from public.profiles where id = me)
    or not exists (
      select 1 from public.weeks w
      where w.id = p_week_id and w.reveal_at <= now()
    ) then
    return false;
  end if;

  insert into public.reveal_views (user_id, week_id)
  values (me, p_week_id)
  on conflict do nothing;
  return found;
end;
$$;

revoke execute on function public.record_reveal_view(bigint) from public, anon;
grant execute on function public.record_reveal_view(bigint) to authenticated;

-- 태어났는데 아직 안 연 행성이 있는지. 있으면 홈이 밤이 돼요.
-- 가장 최근에 태어난 행성 하나만 봐요. 없으면 빈 값(null).
create function public.unopened_planet()
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select w.id
  from public.weeks w
  where auth.uid() is not null
    and w.planet_shape is not null
    and w.reveal_at <= now()
    and now() < w.reveal_at + interval '7 days'
    and not exists (
      select 1 from public.reveal_views v
      where v.week_id = w.id and v.user_id = auth.uid()
    )
  order by w.reveal_at desc
  limit 1;
$$;

revoke execute on function public.unopened_planet() from public, anon;
grant execute on function public.unopened_planet() to authenticated;

-- ─────────────────────────────────────────────────────────────
-- 5) 사진: 한 주에 한 장, 지난 행성은 계속, 가린 사진은 친구에게 안 보이게
-- ─────────────────────────────────────────────────────────────
create or replace function public.enforce_photo_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(
    hashtextextended(new.user_id::text || ':' || new.week_id::text, 0)
  );
  if exists (
    select 1 from public.photos
    where user_id = new.user_id and week_id = new.week_id
  ) then
    raise exception 'photo_limit' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

-- 운영자가 잠깐 가려 둔 때(약관 6장). 비어 있으면 보이는 사진이에요.
alter table public.photos add column hidden_at timestamptz;

-- 친구 사진 읽기 (decisions 31번)
--   · 태어난 행성의 사진은 일주일이 지나도 계속 봐요.
--   · 친구가 된 뒤에 태어난 행성만 봐요.
drop policy "photos: 공개 중인 친구 사진 읽기" on public.photos;
create policy "photos: 태어난 행성의 친구 사진 읽기"
  on public.photos for select
  to authenticated
  using (
    hidden_at is null
    and exists (
      select 1
      from public.weeks w
      join public.friendships f on f.friend_id = photos.user_id
      where w.id = photos.week_id
        and f.user_id = (select auth.uid())
        and w.planet_shape is not null
        and w.reveal_at <= now()
        and f.created_at <= w.reveal_at
    )
  );

-- 가린 사진을 다른 사진으로 바꿔서 다시 보이게 하지 못하게 해요.
create or replace function public.replace_photo(p_old uuid, p_new uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  old_photo public.photos%rowtype;
begin
  if me is null then
    return 'not_logged_in';
  end if;

  select * into old_photo from public.photos
  where id = p_old and user_id = me and hidden_at is null
  for update;
  if not found then
    return 'not_found';
  end if;

  if not exists (
    select 1 from public.weeks w
    where w.id = old_photo.week_id and now() < w.reveal_at
  ) then
    return 'revealed';
  end if;

  delete from public.photos where id = p_old;

  insert into public.photos (id, user_id, week_id, storage_path, caption, created_at)
  values (
    p_new,
    me,
    old_photo.week_id,
    me::text || '/' || old_photo.week_id::text || '/' || p_new::text || '.jpg',
    old_photo.caption,
    old_photo.created_at
  );

  return 'ok';
end;
$$;

-- ─────────────────────────────────────────────────────────────
-- 6) 답글: 받은 글 하나에 하나
-- ─────────────────────────────────────────────────────────────
create table public.replies (
  comment_id uuid primary key references public.comments (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  body text not null
    check (public.text_length(body) between 1 and 40 and char_length(body) <= 400),
  created_at timestamptz not null default now()
);

create index replies_user_id_idx on public.replies (user_id);

alter table public.replies enable row level security;
revoke all on public.replies from anon, authenticated;
grant select, delete on public.replies to authenticated;
grant insert (comment_id, user_id, body) on public.replies to authenticated;

-- 읽기: 쓴 사람(사진 주인)과, 그 글을 남긴 사람만. 친구를 끊으면 안 보여요.
create policy "replies: 쓴 사람과 받은 사람만 읽기"
  on public.replies for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or (
      exists (
        select 1 from public.comments c
        where c.id = replies.comment_id
          and c.user_id = (select auth.uid())
      )
      and exists (
        select 1 from public.friendships f
        where f.user_id = (select auth.uid())
          and f.friend_id = replies.user_id
      )
    )
  );

-- 쓰기: 내 사진에 지금 친구가 남긴 글에만, 공개 중일 때만.
create policy "replies: 내 사진이 받은 글에 답하기"
  on public.replies for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.comments c
      join public.photos p on p.id = c.photo_id
      join public.weeks w on w.id = p.week_id
      join public.friendships f on f.friend_id = c.user_id
      where c.id = replies.comment_id
        and p.user_id = (select auth.uid())
        and f.user_id = (select auth.uid())
        and w.reveal_at <= now()
        and now() < w.reveal_at + interval '7 days'
    )
  );

create policy "replies: 내 답글 지우기"
  on public.replies for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ─────────────────────────────────────────────────────────────
-- 7) 스타와 별마당
-- ─────────────────────────────────────────────────────────────
-- 물건. 이름과 그림은 앱에 있고, 서버는 갈래와 값만 알아요.
create table public.shop_items (
  id text primary key check (id ~ '^[a-z0-9-]{1,40}$'),
  kind text not null check (kind in ('head', 'scarf', 'animal', 'frame', 'bubble', 'yard')),
  -- 이달의 선물처럼 팔지 않는 것은 값이 없어요.
  price integer check (price > 0),
  on_sale boolean not null default true,
  check (price is not null or not on_sale)
);

alter table public.shop_items enable row level security;
revoke all on public.shop_items from anon, authenticated;
grant select on public.shop_items to authenticated;

create policy "shop_items: 로그인한 사람은 읽기"
  on public.shop_items for select
  to authenticated
  using (true);

-- 값은 docs/26_star-yard.md 3장. 동물은 그림이 오면 더해요.
insert into public.shop_items (id, kind, price) values
  ('head-ribbon', 'head', 100),
  ('head-flower', 'head', 100),
  ('head-sprout', 'head', 100),
  ('head-glasses', 'head', 200),
  ('head-beret', 'head', 200),
  ('head-crown', 'head', 400),
  ('scarf-pink', 'scarf', 100),
  ('scarf-mint', 'scarf', 100),
  ('scarf-apricot', 'scarf', 100),
  ('scarf-navy', 'scarf', 100),
  ('frame-pink-line', 'frame', 100),
  ('frame-sky-line', 'frame', 100),
  ('frame-tape', 'frame', 100),
  ('frame-stamp', 'frame', 200),
  ('frame-flower', 'frame', 200),
  ('frame-cloud', 'frame', 200),
  ('bubble-pink', 'bubble', 100),
  ('bubble-mint', 'bubble', 100),
  ('bubble-stitch', 'bubble', 100),
  ('yard-flowerpot', 'yard', 200),
  ('yard-mailbox', 'yard', 400),
  ('yard-tent', 'yard', 800);

-- 스타 장부: 얻고 쓴 것을 한 줄씩. 가진 스타는 이 줄을 모두 더한 값이에요.
create table public.star_ledger (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  amount integer not null check (amount <> 0),
  reason text not null check (reason in ('photo', 'buy')),
  -- photo면 주 번호, buy면 물건 이름
  ref text not null,
  created_at timestamptz not null default now(),
  -- 한 주에 한 번만 받고, 같은 물건은 한 번만 사요.
  unique (user_id, reason, ref)
);

alter table public.star_ledger enable row level security;
revoke all on public.star_ledger from anon, authenticated;
grant select on public.star_ledger to authenticated;

create policy "star_ledger: 내 줄만 읽기"
  on public.star_ledger for select
  to authenticated
  using ((select auth.uid()) = user_id);

create table public.owned_items (
  user_id uuid not null references public.profiles (id) on delete cascade,
  item_id text not null references public.shop_items (id),
  got_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

alter table public.owned_items enable row level security;
revoke all on public.owned_items from anon, authenticated;
grant select on public.owned_items to authenticated;

create policy "owned_items: 내 줄만 읽기"
  on public.owned_items for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- 지금 쓰는 것 여섯 칸. 비어 있으면 기본이에요.
-- 친구에게도 똑같이 보여서 친구가 읽는 프로필에 둬요.
alter table public.profiles
  add column wear_head text references public.shop_items (id),
  add column wear_scarf text references public.shop_items (id),
  add column wear_animal text references public.shop_items (id),
  add column wear_frame text references public.shop_items (id),
  add column wear_bubble text references public.shop_items (id),
  add column wear_yard text references public.shop_items (id),
  -- 프로필 창의 색. 0 하늘, 1 노랑, 2 분홍, 3 민트, 4 살구. 스타 없이 고르는 것이라 물건이 아니에요.
  add column wear_ring smallint not null default 0 check (wear_ring between 0 and 4);

-- 스타는 그 주의 행성이 공개될 때 100을 받아요 (decisions 32번, 12/25 금).
--   · 공개 시각에 그 주의 내 사진이 남아 있으면, 한 주에 한 번만 받아요.
--   · 공개 전에 올리고 지우는 것은 스타와 상관없어요. 공개된 뒤에 지워도 받은 것은 그대로예요.
--   · 밤 9시에 맞춰 도는 작업은 없어요. 스타를 보거나 쓸 때, 그리고 공개된 사진이 지워질 때 장부에 적어요.
--     적히는 때가 늦어도 받은 시각은 공개 시각으로 남아요.
create function public.pay_stars(p_user uuid)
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
$$;

revoke execute on function public.pay_stars(uuid) from public, anon, authenticated;

-- 공개된 사진이 지워지기 바로 전에, 아직 안 적힌 스타를 먼저 적어요.
create function public.pay_stars_before_delete()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.pay_stars(old.user_id);
  return old;
end;
$$;

revoke execute on function public.pay_stars_before_delete() from public, anon, authenticated;

create trigger photos_pay_before_delete
  before delete on public.photos
  for each row execute function public.pay_stars_before_delete();

-- 가진 스타. 공개된 주의 것을 먼저 적고 모두 더해요.
create function public.my_stars()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    return 0;
  end if;
  perform public.pay_stars(me);
  return (select coalesce(sum(amount), 0)::integer from public.star_ledger where user_id = me);
end;
$$;

revoke execute on function public.my_stars() from public, anon;
grant execute on function public.my_stars() to authenticated;

-- 쓰기와 벗기. p_item이 비어 있으면 기본으로 돌아가요.
-- 돌려주는 값: ok / bad_kind / not_owned / not_logged_in
create function public.wear_item(p_kind text, p_item text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    return 'not_logged_in';
  end if;
  if p_kind is null
    or p_kind not in ('head', 'scarf', 'animal', 'frame', 'bubble', 'yard') then
    return 'bad_kind';
  end if;
  if p_item is not null and not exists (
    select 1
    from public.owned_items o
    join public.shop_items s on s.id = o.item_id
    where o.user_id = me and o.item_id = p_item and s.kind = p_kind
  ) then
    return 'not_owned';
  end if;

  update public.profiles set
    wear_head   = case when p_kind = 'head'   then p_item else wear_head end,
    wear_scarf  = case when p_kind = 'scarf'  then p_item else wear_scarf end,
    wear_animal = case when p_kind = 'animal' then p_item else wear_animal end,
    wear_frame  = case when p_kind = 'frame'  then p_item else wear_frame end,
    wear_bubble = case when p_kind = 'bubble' then p_item else wear_bubble end,
    wear_yard   = case when p_kind = 'yard'   then p_item else wear_yard end
  where id = me;
  return 'ok';
end;
$$;

revoke execute on function public.wear_item(text, text) from public, anon;
grant execute on function public.wear_item(text, text) to authenticated;

-- 프로필 창의 색 고르기
-- 돌려주는 값: ok / bad_ring / not_logged_in
create function public.choose_ring(p_ring smallint)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    return 'not_logged_in';
  end if;
  if p_ring is null or p_ring not between 0 and 4 then
    return 'bad_ring';
  end if;
  update public.profiles set wear_ring = p_ring where id = me;
  return 'ok';
end;
$$;

revoke execute on function public.choose_ring(smallint) from public, anon;
grant execute on function public.choose_ring(smallint) to authenticated;

-- 사기: 값 확인, 스타 빼기, 물건 넣기, 바로 쓰기를 한 번에 해요.
-- 두 번 눌러도 한 번만 사지게 사람마다 차례를 세워요.
-- 돌려주는 값: ok / owned / not_enough / not_found / not_logged_in
create function public.buy_item(p_item text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  item public.shop_items%rowtype;
begin
  if me is null or not exists (select 1 from public.profiles where id = me) then
    return 'not_logged_in';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('stars:' || me::text, 0));

  select * into item from public.shop_items where id = p_item and on_sale;
  if not found then
    return 'not_found';
  end if;
  if exists (
    select 1 from public.owned_items where user_id = me and item_id = p_item
  ) then
    return 'owned';
  end if;
  perform public.pay_stars(me);
  if (
    select coalesce(sum(amount), 0) from public.star_ledger where user_id = me
  ) < item.price then
    return 'not_enough';
  end if;

  insert into public.star_ledger (user_id, amount, reason, ref)
  values (me, -item.price, 'buy', item.id);
  insert into public.owned_items (user_id, item_id) values (me, item.id);
  perform public.wear_item(item.kind, item.id);
  return 'ok';
end;
$$;

revoke execute on function public.buy_item(text) from public, anon;
grant execute on function public.buy_item(text) to authenticated;

-- ─────────────────────────────────────────────────────────────
-- 8) 월말 정산과 이달의 선물 (decisions 38번, docs/33_month-recap.md)
-- ─────────────────────────────────────────────────────────────
-- 별마당에서는 살 수 없고, 월말 정산에서만 받아요.
insert into public.shop_items (id, kind, price, on_sale) values
  ('yard-snowman', 'yard', null, false),
  ('yard-heart-balloon', 'yard', null, false);

-- 달마다 선물 하나. 3월부터는 그림이 정해지면 두 표에 한 줄씩 더해요.
create table public.month_gifts (
  month date primary key check (extract(day from month) = 1),
  item_id text not null unique references public.shop_items (id)
);

alter table public.month_gifts enable row level security;
revoke all on public.month_gifts from anon, authenticated;

insert into public.month_gifts (month, item_id) values
  ('2027-01-01', 'yard-snowman'),
  ('2027-02-01', 'yard-heart-balloon');

-- 그 달의 정산을 봤는지. 휴대폰을 바꿔도 한 번만 저절로 나와요.
create table public.month_recaps (
  user_id uuid not null references public.profiles (id) on delete cascade,
  month date not null check (extract(day from month) = 1),
  seen_at timestamptz not null default now(),
  primary key (user_id, month)
);

alter table public.month_recaps enable row level security;
revoke all on public.month_recaps from anon, authenticated;
grant select on public.month_recaps to authenticated;

create policy "month_recaps: 내 기록만 읽기"
  on public.month_recaps for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- 정산을 열어요. p_week_id는 그 달의 마지막 행성이에요.
-- 들어온 뒤로 그 달의 모든 주에 올렸으면(두 주 이상) 선물을 받고 바로 써요.
-- 화면(시안의 recap)이 세는 방법과 같아요. 한쪽을 고치면 다른 쪽도 고쳐요.
-- 돌려주는 값: gift(선물을 받음) / ok(봤다고만 적음) / not_yet / not_logged_in
create function public.open_month_recap(p_week_id bigint)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  v_day date;
  v_month date;
  v_since timestamptz;
  v_weeks integer;
  v_mine integer;
  v_item text;
begin
  select min(agreed_at) into v_since from public.consents where user_id = me;
  if me is null or v_since is null then
    return 'not_logged_in';
  end if;

  select (reveal_at at time zone 'Asia/Seoul')::date into v_day
  from public.weeks
  where id = p_week_id and planet_shape is not null and reveal_at <= now();
  v_month := date_trunc('month', v_day)::date;
  if v_day is null or date_trunc('month', v_day + 7)::date = v_month then
    return 'not_yet';
  end if;

  insert into public.month_recaps (user_id, month) values (me, v_month)
  on conflict do nothing;

  select count(*), count(*) filter (where exists (
    select 1 from public.photos p where p.week_id = w.id and p.user_id = me
  ))
  into v_weeks, v_mine
  from public.weeks w
  where w.planet_shape is not null
    and w.reveal_at > v_since
    and w.reveal_at <= now()
    and date_trunc('month', w.reveal_at at time zone 'Asia/Seoul')::date = v_month;

  select item_id into v_item from public.month_gifts where month = v_month;
  if v_item is null or v_weeks < 2 or v_mine < v_weeks then
    return 'ok';
  end if;

  insert into public.owned_items (user_id, item_id) values (me, v_item)
  on conflict do nothing;
  if not found then
    return 'ok';
  end if;
  perform public.wear_item('yard', v_item);
  return 'gift';
end;
$$;

revoke execute on function public.open_month_recap(bigint) from public, anon;
grant execute on function public.open_month_recap(bigint) to authenticated;

-- ─────────────────────────────────────────────────────────────
-- 9) 신고와, 한 사람 한 사람에게 알리는 자리 (약관 6장)
-- ─────────────────────────────────────────────────────────────
-- 신고 기록은 서비스 화면에서 아무도 못 읽어요. 운영자만 Supabase에서 봐요.
create table public.reports (
  id bigint generated always as identity primary key,
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  reported_id uuid not null references public.profiles (id) on delete cascade,
  reason smallint not null check (reason between 1 and 4),
  created_at timestamptz not null default now(),
  -- 운영자가 살펴보기를 마친 때. 여기서부터 6개월 뒤에 저절로 지워져요.
  handled_at timestamptz
);

create index reports_reporter_idx on public.reports (reporter_id);
create index reports_reported_idx on public.reports (reported_id);

alter table public.reports enable row level security;
revoke all on public.reports from anon, authenticated;

-- 신고하면 친구도 끊겨요. 상대에게는 알리지 않아요.
-- 돌려주는 값: ok / bad_reason / not_friend / not_logged_in
create function public.report_friend(p_friend uuid, p_reason smallint)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    return 'not_logged_in';
  end if;
  if p_reason is null or p_reason not between 1 and 4 then
    return 'bad_reason';
  end if;
  if not exists (
    select 1 from public.friendships where user_id = me and friend_id = p_friend
  ) then
    return 'not_friend';
  end if;

  insert into public.reports (reporter_id, reported_id, reason)
  values (me, p_friend, p_reason);

  delete from public.friendships
  where (user_id = me and friend_id = p_friend)
     or (user_id = p_friend and friend_id = me);
  return 'ok';
end;
$$;

revoke execute on function public.report_friend(uuid, smallint) from public, anon;
grant execute on function public.report_friend(uuid, smallint) to authenticated;

-- 앱을 열었을 때 그 사람에게만 뜨는 알림. 운영자만 넣어요.
create table public.notices (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 40),
  body text not null check (char_length(body) between 1 and 400),
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create index notices_user_unread_idx on public.notices (user_id) where read_at is null;

alter table public.notices enable row level security;
revoke all on public.notices from anon, authenticated;
grant select on public.notices to authenticated;
grant update (read_at) on public.notices to authenticated;

create policy "notices: 내 알림만 읽기"
  on public.notices for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "notices: 내 알림을 읽었다고 적기"
  on public.notices for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 처리가 끝난 지 6개월이 지난 신고 기록을 날마다 지워요(처리방침).
select cron.schedule(
  'delete-old-reports',
  '20 18 * * *',
  $job$ delete from public.reports where handled_at < now() - interval '6 months'; $job$
);

-- 알림을 보내는 예약 작업이 새 주소(sowooju.app)를 부르게 해요.
-- 이름이 같아서 앞의 것을 덮어써요. 옛 주소를 넘기기 전에 꼭 있어야 해요.
select cron.schedule(
  'notify-every-5-minutes',
  '*/5 * * * *',
  $job$
  select net.http_post(
    url := 'https://sowooju.app/api/cron/notify',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (select value from private.app_secrets where key = 'cron_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 15000
  );
  $job$
);

-- 가린 글은 그 글을 받은 사람에게 안 보여요. 쓴 사람은 자기 글을 계속 봐요.
alter table public.comments add column hidden_at timestamptz;
alter table public.replies add column hidden_at timestamptz;

drop policy "comments: 쓴 사람과 올린 사람만 읽기" on public.comments;
create policy "comments: 쓴 사람과 올린 사람만 읽기"
  on public.comments for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or (
      hidden_at is null
      and exists (
        select 1 from public.photos p
        where p.id = comments.photo_id
          and p.user_id = (select auth.uid())
      )
      and exists (
        select 1 from public.friendships f
        where f.user_id = (select auth.uid())
          and f.friend_id = comments.user_id
      )
    )
  );

drop policy "replies: 쓴 사람과 받은 사람만 읽기" on public.replies;
create policy "replies: 쓴 사람과 받은 사람만 읽기"
  on public.replies for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or (
      hidden_at is null
      and exists (
        select 1 from public.comments c
        where c.id = replies.comment_id
          and c.user_id = (select auth.uid())
      )
      and exists (
        select 1 from public.friendships f
        where f.user_id = (select auth.uid())
          and f.friend_id = replies.user_id
      )
    )
  );

-- 가린 지 30일이 되면 날마다 확인해서 다시 보이게 해요(약관 6장 2).
select cron.schedule(
  'show-hidden-after-30-days',
  '30 18 * * *',
  $job$
    update public.photos set hidden_at = null where hidden_at < now() - interval '30 days';
    update public.comments set hidden_at = null where hidden_at < now() - interval '30 days';
    update public.replies set hidden_at = null where hidden_at < now() - interval '30 days';
  $job$
);

-- ─────────────────────────────────────────────────────────────
-- 10) 운영자가 쓰는 것. 앱에서는 아무도 못 부르고, SQL Editor에서만 써요.
--     쓰는 방법은 docs/44_launch-and-ops.md에 있어요.
-- ─────────────────────────────────────────────────────────────
create schema ops;
revoke all on schema ops from public, anon, authenticated;

-- 아직 살펴보지 않은 신고
create function ops.reports()
returns table ("신고 번호" bigint, "언제" text, "누가" text, "누구를" text, "이유" text, "받은 신고" bigint)
language sql stable set search_path = ''
as $$
  select r.id,
    to_char(r.created_at at time zone 'Asia/Seoul', 'MM/DD HH24:MI'),
    a.nickname, b.nickname,
    (array['불쾌한 사진이나 글이에요', '괴롭히거나 놀려요', '남의 사진을 올렸어요', '다른 이유가 있어요'])[r.reason],
    (select count(*) from public.reports x where x.reported_id = r.reported_id)
  from public.reports r
  join public.profiles a on a.id = r.reporter_id
  join public.profiles b on b.id = r.reported_id
  where r.handled_at is null
  order by r.created_at;
$$;

-- 신고된 사람이 올린 사진과 쓴 글. 새것부터 나와요.
create function ops.look(p_report bigint)
returns table ("번호" uuid, "종류" text, "언제" text, "글" text, "가렸나" text, "사진 파일" text)
language sql stable set search_path = ''
as $$
  select q.id, q.kind, to_char(q.at at time zone 'Asia/Seoul', 'MM/DD HH24:MI'), q.body,
    case when q.hidden_at is null then '' else '가림' end, q.file
  from public.reports r
  cross join lateral (
    select p.id, '사진' as kind, p.created_at as at, p.caption as body, p.hidden_at, p.storage_path as file
    from public.photos p where p.user_id = r.reported_id
    union all
    select c.id, '친구에게 쓴 글', c.created_at, c.body, c.hidden_at, ''
    from public.comments c where c.user_id = r.reported_id
    union all
    select y.comment_id, '답글', y.created_at, y.body, y.hidden_at, ''
    from public.replies y where y.user_id = r.reported_id
  ) q
  where r.id = p_report
  order by q.at desc;
$$;

-- 사진이나 글 하나를 번호로 찾아요. 답글의 번호는 답글을 받은 글의 번호와 같아서 종류도 받아요.
create function ops.find(p_kind text, p_id uuid)
returns table (author uuid, body text, file text)
language sql stable set search_path = ''
as $$
  select user_id, caption, storage_path from public.photos where p_kind = '사진' and id = p_id
  union all
  select user_id, body, '' from public.comments where p_kind = '친구에게 쓴 글' and id = p_id
  union all
  select user_id, body, '' from public.replies where p_kind = '답글' and comment_id = p_id;
$$;

-- 올린 사람과 신고한 사람에게 이유와 함께 알려요(약관 6장 4). 누가 신고했는지는 넣지 않아요.
create function ops.tell_both(p_author uuid, p_mine_title text, p_mine text, p_theirs_title text, p_theirs text)
returns void
language sql set search_path = ''
as $$
  insert into public.notices (user_id, title, body) values (p_author, p_mine_title, p_mine);
  insert into public.notices (user_id, title, body)
  select distinct r.reporter_id, p_theirs_title, p_theirs
  from public.reports r where r.reported_id = p_author and r.handled_at is null;
$$;

-- 잠깐 가리기. 최대 30일이고, 그 뒤에는 저절로 다시 보여요.
create function ops.hide(p_kind text, p_id uuid, p_reason text)
returns text
language plpgsql set search_path = ''
as $$
declare
  q record;
  v_word text := case when p_kind = '사진' then '사진' else '글' end;
begin
  if coalesce(trim(p_reason), '') = '' then
    return '이유를 적어 주세요.';
  end if;
  select * into q from ops.find(p_kind, p_id);
  if not found then
    return '찾지 못했어요. 종류와 번호를 다시 봐 주세요.';
  end if;
  update public.photos set hidden_at = now() where p_kind = '사진' and id = p_id;
  update public.comments set hidden_at = now() where p_kind = '친구에게 쓴 글' and id = p_id;
  update public.replies set hidden_at = now() where p_kind = '답글' and comment_id = p_id;
  perform ops.tell_both(q.author,
    v_word || '을 잠시 가렸어요',
    '"' || q.body || '" ' || v_word || '이 지금은 친구에게 보이지 않아요. 이유: ' || trim(p_reason) || ' 살펴보는 동안 최대 30일까지 가려 둬요.',
    '신고한 ' || v_word || '을 가렸어요',
    '살펴보는 동안 보이지 않게 해 뒀어요. 이유: ' || trim(p_reason));
  return '가렸어요. 두 사람에게 앱에서 알렸어요.';
end;
$$;

-- 가린 것을 다시 보이게
create function ops.show(p_kind text, p_id uuid)
returns text
language plpgsql set search_path = ''
as $$
begin
  if not exists (select 1 from ops.find(p_kind, p_id)) then
    return '찾지 못했어요. 종류와 번호를 다시 봐 주세요.';
  end if;
  update public.photos set hidden_at = null where p_kind = '사진' and id = p_id;
  update public.comments set hidden_at = null where p_kind = '친구에게 쓴 글' and id = p_id;
  update public.replies set hidden_at = null where p_kind = '답글' and comment_id = p_id;
  return '다시 보이게 했어요.';
end;
$$;

-- 지우기. 되돌릴 수 없어요. 사진 파일은 Storage에서 한 번 더 지워야 해요.
create function ops.remove(p_kind text, p_id uuid, p_reason text)
returns text
language plpgsql set search_path = ''
as $$
declare
  q record;
  v_word text := case when p_kind = '사진' then '사진' else '글' end;
begin
  if coalesce(trim(p_reason), '') = '' then
    return '이유를 적어 주세요.';
  end if;
  select * into q from ops.find(p_kind, p_id);
  if not found then
    return '찾지 못했어요. 종류와 번호를 다시 봐 주세요.';
  end if;
  delete from public.photos where p_kind = '사진' and id = p_id;
  delete from public.comments where p_kind = '친구에게 쓴 글' and id = p_id;
  delete from public.replies where p_kind = '답글' and comment_id = p_id;
  perform ops.tell_both(q.author,
    v_word || '을 지웠어요',
    '"' || q.body || '" ' || v_word || '을 약관에 따라 지웠어요. 이유: ' || trim(p_reason) || ' 맞지 않다고 생각하면 sowooju50@gmail.com으로 알려 주세요.',
    '신고한 ' || v_word || '을 지웠어요',
    '약관에 어긋나서 지웠어요. 이유: ' || trim(p_reason));
  return '지웠어요. 두 사람에게 앱에서 알렸어요.'
    || case when q.file <> '' then ' Storage의 photos에서 이 파일도 지워 주세요: ' || q.file else '' end;
end;
$$;

-- 신고 하나를 다 살펴봤을 때. 6개월 뒤에 저절로 지워져요.
create function ops.done(p_report bigint)
returns text
language plpgsql set search_path = ''
as $$
begin
  update public.reports set handled_at = now() where id = p_report and handled_at is null;
  return case when found then '끝냈어요.' else '이미 끝냈거나 없는 번호예요.' end;
end;
$$;

-- 모두에게 앱에서 알리기(약관이 바뀔 때, 점검할 때, 서비스를 끝낼 때)
create function ops.tell_all(p_title text, p_body text)
returns text
language plpgsql set search_path = ''
as $$
declare
  n integer;
begin
  insert into public.notices (user_id, title, body)
  select id, p_title, p_body from public.profiles;
  get diagnostics n = row_count;
  return n || '명에게 알렸어요.';
end;
$$;

-- 앱에는 없는데 Storage에 남아 있는 사진 파일. 하루가 지난 것만 나와요.
create function ops.leftover_files()
returns table ("파일" text, "언제" text)
language sql stable set search_path = ''
as $$
  select o.name, to_char(o.created_at at time zone 'Asia/Seoul', 'MM/DD HH24:MI')
  from storage.objects o
  where o.bucket_id = 'photos'
    and o.created_at < now() - interval '1 day'
    and not exists (select 1 from public.photos p where p.storage_path = o.name)
  order by o.created_at;
$$;

revoke execute on all functions in schema ops from public, anon, authenticated;

-- ─────────────────────────────────────────────────────────────
-- 11) 새 함수는 로그인한 사람만 불러요
-- ─────────────────────────────────────────────────────────────
revoke execute on function public.start_membership(text, text, boolean) from public, anon;
grant execute on function public.start_membership(text, text, boolean) to authenticated;
revoke execute on function public.change_nickname(text) from public, anon;
grant execute on function public.change_nickname(text) to authenticated;

commit;
