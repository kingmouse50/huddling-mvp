-- 예시 데이터 넣기 (화면 확인용)
-- 넣는 곳: Supabase 대시보드 → SQL Editor. 이 파일 전체를 붙여 넣고 Run.
-- 이 파일은 migrations 폴더 밖에 있어서 저절로 실행되지 않아요.
--
-- 들어가는 것
--   가상의 친구 8명(로그인할 수 없는 계정)과 나 사이의 친구 관계
--   예시 주 A "창밖 풍경": 친구 8명이 사진 12장을 올렸고, 나는 안 올렸어요
--   예시 주 B "오늘의 식사": 나만 1장 올렸고, 친구 8명의 댓글 8개와 스티커 8개가 달렸어요
--   넣고 나면 A가 공개 화면에 보여요. 바꾸려면 demo_show_only_me.sql을 돌려요.
--
-- 먼저 할 일
--   1) 대시보드 → Storage → photos 에 demo 폴더를 만들고,
--      assets/demo-photos/demo/ 안의 사진 13장을 올려요.
--   2) 아래 '여기에 내 닉네임'을 서비스에서 쓰는 내 닉네임으로 바꿔요.
--
-- 지우기: demo_cleanup.sql
-- 중간에 오류가 나면 아무것도 들어가지 않아요(전부 넣거나, 전부 안 넣어요).

do $$
declare
  my_nickname text := '여기에 내 닉네임';
  me uuid;
  week_a bigint;
  week_b bigint;
  my_photo uuid := gen_random_uuid();
  -- 예시 주의 표시예요. 화면에는 안 보이고, 지울 때 이 값으로 찾아요.
  demo_mark timestamptz := '2000-01-01 00:00+00';
  f uuid[] := array[
    '00000000-0000-4000-8000-00000000d001',
    '00000000-0000-4000-8000-00000000d002',
    '00000000-0000-4000-8000-00000000d003',
    '00000000-0000-4000-8000-00000000d004',
    '00000000-0000-4000-8000-00000000d005',
    '00000000-0000-4000-8000-00000000d006',
    '00000000-0000-4000-8000-00000000d007',
    '00000000-0000-4000-8000-00000000d008'
  ]::uuid[];
  names text[] := array['다온', '민호', '서윤', '소이', '유나', '지은', '태오', '하람'];
  i int;
begin
  -- 0) 내 계정 찾기. 닉네임이 없거나 여러 명이면 멈춰요.
  if (select count(*) from public.profiles
      where nickname = my_nickname and id <> all (f)) <> 1 then
    raise exception '닉네임 "%"인 계정이 한 명이 아니에요. 맨 위의 my_nickname을 확인해 주세요.', my_nickname;
  end if;
  select id into me from public.profiles
  where nickname = my_nickname and id <> all (f);

  -- 이미 넣었으면 멈춰요.
  if exists (select 1 from auth.users where id = any (f))
     or exists (select 1 from public.weeks where created_at = demo_mark) then
    raise exception '예시 데이터가 이미 들어 있어요. demo_cleanup.sql로 지운 뒤 다시 넣어 주세요.';
  end if;

  -- 1) 가상의 친구 8명. 비밀번호가 비어 있어서 로그인할 수 없어요.
  --    계정이 생기면 가입 트리거가 profiles 줄(닉네임)을 같이 만들어요.
  for i in 1..8 loop
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change
    ) values (
      '00000000-0000-0000-0000-000000000000', f[i], 'authenticated', 'authenticated',
      'demo-friend-' || i || '@example.invalid', '', now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      jsonb_build_object('nickname', names[i]), now(), now(),
      '', '', '', ''
    );
  end loop;

  -- 2) 나와 8명을 서로 친구로. 한 쌍을 두 줄로 저장해요.
  for i in 1..8 loop
    insert into public.friendships (user_id, friend_id) values (me, f[i]), (f[i], me);
  end loop;

  -- 3) 예시 주 두 개. 공개 알림을 이미 보낸 것으로 표시해서, 실제 알림이 나가지 않아요.
  --    A: 2시간 전에 공개(지금 공개 화면에 보이는 주)
  --    B: 3일 전에 공개(뒤에 숨어 있는 주)
  insert into public.weeks (title, starts_at, reveal_at, created_at, reveal_notified_at)
  values ('창밖 풍경', now() - interval '9 days', now() - interval '2 hours', demo_mark, now())
  returning id into week_a;
  insert into public.weeks (title, starts_at, reveal_at, created_at, reveal_notified_at)
  values ('오늘의 식사', now() - interval '16 days', now() - interval '3 days', demo_mark, now())
  returning id into week_b;

  -- 4) A: 친구 8명의 사진 12장(한 사람 1~3장). 파일은 Storage의 demo 폴더에 있어요.
  insert into public.photos (id, user_id, week_id, storage_path, caption, created_at) values
    (gen_random_uuid(), f[1], week_a, 'demo/f1-1.jpg', '퇴근길에 본 창밖이에요.', now() - interval '6 days'),
    (gen_random_uuid(), f[2], week_a, 'demo/f2-1.jpg', '회사 창문으로 보이는 한강', now() - interval '5 days'),
    (gen_random_uuid(), f[2], week_a, 'demo/f2-2.jpg', '비 오는 날 버스 안에서', now() - interval '4 days'),
    (gen_random_uuid(), f[3], week_a, 'demo/f3-1.jpg', '우리 집 고양이가 맨날 보는 자리', now() - interval '5 days'),
    (gen_random_uuid(), f[4], week_a, 'demo/f4-1.jpg', '아침 7시', now() - interval '6 days'),
    (gen_random_uuid(), f[4], week_a, 'demo/f4-2.jpg', '낮 12시', now() - interval '6 days' + interval '5 hours'),
    (gen_random_uuid(), f[4], week_a, 'demo/f4-3.jpg', '밤 11시. 같은 창문이에요', now() - interval '6 days' + interval '16 hours'),
    (gen_random_uuid(), f[5], week_a, 'demo/f5-1.jpg', '카페 2층 창가 자리 잡았다', now() - interval '3 days'),
    (gen_random_uuid(), f[6], week_a, 'demo/f6-1.jpg', '기차 타고 본가 가는 중', now() - interval '2 days'),
    (gen_random_uuid(), f[7], week_a, 'demo/f7-1.jpg', '노을이 너무 예뻐서', now() - interval '4 days'),
    (gen_random_uuid(), f[7], week_a, 'demo/f7-2.jpg', '눈 온다!', now() - interval '1 day'),
    (gen_random_uuid(), f[8], week_a, 'demo/f8-1.jpg', '창밖은 공사 중이에요…', now() - interval '3 days');

  -- 5) B: 나만 1장.
  insert into public.photos (id, user_id, week_id, storage_path, caption, created_at)
  values (my_photo, me, week_b, 'demo/me-1.jpg', '오랜만에 직접 만든 저녁', now() - interval '10 days');

  -- 6) 내 사진에 달린 댓글 8개(친구마다 하나, 40자까지).
  --    owner_reaction은 내가 댓글에 붙인 이모티콘이에요. 3개만 붙여 뒀어요(1 ❤️ 2 😂 5 🥹).
  insert into public.comments (photo_id, user_id, body, owner_reaction, created_at) values
    (my_photo, f[1], '와 이거 직접 만든 거예요?', 1, now() - interval '2 days 23 hours'),
    (my_photo, f[2], '맛있겠다 나도 한 입만', 2, now() - interval '2 days 22 hours'),
    (my_photo, f[3], '플레이팅 뭐예요 식당인 줄', null, now() - interval '2 days 21 hours'),
    (my_photo, f[4], '레시피 공유해 주세요', null, now() - interval '2 days 20 hours'),
    (my_photo, f[5], '다음에 놀러 가면 해 줘', 5, now() - interval '2 days 12 hours'),
    (my_photo, f[6], '저녁 안 먹었는데 배고파졌어요', null, now() - interval '2 days 3 hours'),
    (my_photo, f[7], '요리 잘하는 줄 몰랐네', null, now() - interval '1 day 20 hours'),
    (my_photo, f[8], '이번 주 주제에 딱 맞는 사진이에요. 최고!', null, now() - interval '1 day 2 hours');

  -- 7) 내 사진에 붙은 스티커 8개(친구마다 하나. 1 ❤️ 2 😂 3 👍 4 😮 5 🥹).
  insert into public.stickers (photo_id, user_id, kind, created_at) values
    (my_photo, f[1], 1, now() - interval '2 days 23 hours'),
    (my_photo, f[2], 3, now() - interval '2 days 22 hours'),
    (my_photo, f[3], 4, now() - interval '2 days 21 hours'),
    (my_photo, f[4], 1, now() - interval '2 days 20 hours'),
    (my_photo, f[5], 5, now() - interval '2 days 12 hours'),
    (my_photo, f[6], 2, now() - interval '2 days 3 hours'),
    (my_photo, f[7], 3, now() - interval '1 day 20 hours'),
    (my_photo, f[8], 1, now() - interval '1 day 2 hours');

  raise notice '예시 데이터를 넣었어요. 친구 8명, 주 A(id %)와 주 B(id %).', week_a, week_b;
end $$;
