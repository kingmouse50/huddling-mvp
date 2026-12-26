-- RLS 보안 검사. Supabase의 SQL Editor에 전체를 붙여 넣고 Run 해요.
-- 실제 계정인 척하고 "하면 안 되는 일"을 해 본 뒤 결과를 표로 보여 줘요.
-- 시험하면서 바꾼 것은 그 자리에서 모두 되돌려요. 데이터는 바뀌지 않아요.
--
-- 12/24(목)에 새 앱의 표(답글, 스타, 별마당, 신고, 알림, 약관 동의)를 더했어요.
-- 12/25(금)에 이달의 선물, 가리기, 운영자만 쓰는 것을 더했어요.
-- 12/26(토)에 관리자만 쓰는 것과 접속 기록을 더했어요. 20261226000000_admin.sql과 20261226010000_admin_log.sql을 넣은 뒤에 돌려요.
-- 공개 중인 사진이 없어도 돌아가요. 아무 사진이나 하나 골라, 검사하는 동안만 공개 중인 것으로 바꿔요.
--
-- A = 사진을 가진 사람, B = A의 친구, C = A의 친구가 아닌 사람
-- 판정: 통과 / 실패 / 건너뜀(C가 없을 때)

drop table if exists pg_temp.rls_check;
create temp table rls_check (no int, 검사 text, 기대 text, 결과 text, 판정 text);

do $check$
declare
  v_comment uuid := gen_random_uuid();
  v_photo uuid; v_a uuid; v_b uuid; v_c uuid; v_week bigint; v_path text;
  t text[];
  tests text[][] := array[
    -- [이름, 누구로, 미리 해 둘 일, 해 볼 일, 기대]
    -- 미리 해 둘 일: UNREV = 그 주를 공개 전으로, OLD = 공개한 지 8일 지난 것으로,
    --               NEWFRIEND = 공개된 뒤에 친구가 된 것으로, 그 밖은 SQL
    -- 기대: 0 = 못 읽거나 못 바꿈, 1 = 됨, denied = 거절, dup = 한 번만 됨
    ['로그인 안 한 사람은 사진을 못 읽는다', 'anon', '', 'select count(*) from public.photos', '0'],
    ['로그인 안 한 사람은 프로필을 못 읽는다', 'anon', '', 'select count(*) from public.profiles', '0'],
    ['로그인 안 한 사람은 댓글을 못 읽는다', 'anon', '', 'select count(*) from public.comments', '0'],
    ['앞으로 올 주의 주제는 아무도 못 읽는다', 'anon',
      $$insert into public.weeks (title, starts_at, reveal_at, planet_shape, planet_color) values ('검사용', now() + interval '30 days', now() + interval '37 days', 0, 0)$$,
      'select count(*) from public.weeks where starts_at > now()', '0'],
    ['로그인 안 한 사람은 알림 꺼내기를 못 한다', 'anon', '', $$select count(*) from public.claim_due_notifications('wrong')$$, 'denied'],

    ['친구 B는 공개 중인 A의 사진을 본다(되는지 확인)', 'B', '', $$select count(*) from public.photos where id = '{P}'$$, '1'],
    ['친구 B는 그 사진 파일을 읽는다(되는지 확인)', 'B', '', $$select count(*) from storage.objects where bucket_id = 'photos' and name = '{PATH}'$$, '1'],
    ['친구가 아닌 C는 A의 사진을 못 본다', 'C', '', $$select count(*) from public.photos where id = '{P}'$$, '0'],
    ['친구가 아닌 C는 그 사진 파일을 못 읽는다', 'C', '', $$select count(*) from storage.objects where bucket_id = 'photos' and name = '{PATH}'$$, '0'],
    ['친구가 아닌 C는 A의 프로필을 못 읽는다', 'C', '', $$select count(*) from public.profiles where id = '{A}'$$, '0'],

    ['공개 전에는 친구 B도 사진을 못 본다', 'B', 'UNREV', $$select count(*) from public.photos where id = '{P}'$$, '0'],
    ['공개 전에는 친구 B도 사진 파일을 못 읽는다', 'B', 'UNREV', $$select count(*) from storage.objects where bucket_id = 'photos' and name = '{PATH}'$$, '0'],
    ['지난 행성의 사진은 친구 B가 계속 본다(되는지 확인)', 'B', 'OLD', $$select count(*) from public.photos where id = '{P}'$$, '1'],
    ['친구가 아닌 C는 지난 행성의 사진도 못 본다', 'C', 'OLD', $$select count(*) from public.photos where id = '{P}'$$, '0'],
    ['공개된 뒤에 친구가 된 B는 그 행성의 사진을 못 본다', 'B', 'NEWFRIEND', $$select count(*) from public.photos where id = '{P}'$$, '0'],
    ['공개된 뒤에 친구가 된 B는 그 사진 파일도 못 읽는다', 'B', 'NEWFRIEND', $$select count(*) from storage.objects where bucket_id = 'photos' and name = '{PATH}'$$, '0'],
    ['운영자가 가린 사진은 친구 B가 못 본다', 'B', $$update public.photos set hidden_at = now() where id = '{P}'$$, $$select count(*) from public.photos where id = '{P}'$$, '0'],
    ['A는 가린 표시를 직접 못 바꾼다', 'A', '', $$update public.photos set hidden_at = null where id = '{P}'$$, 'denied'],
    ['공개한 지 7일이 지나면 스티커를 못 붙인다', 'B', 'OLD', $$insert into public.stickers (photo_id, user_id, kind) values ('{P}', '{B}', 1)$$, 'denied'],
    ['공개한 지 7일이 지나면 댓글을 못 남긴다', 'B', 'OLD', $$insert into public.comments (photo_id, user_id, body) values ('{P}', '{B}', '검사')$$, 'denied'],

    ['공개 전에는 A가 자기 글을 고칠 수 있다(되는지 확인)', 'A', 'UNREV', $$update public.photos set caption = '검사' where id = '{P}'$$, '1'],
    ['공개 뒤에는 A가 자기 글을 못 고친다', 'A', '', $$update public.photos set caption = '검사' where id = '{P}'$$, '0'],
    ['A가 자기 사진의 파일 주소를 못 바꾼다', 'A', 'UNREV', $$update public.photos set storage_path = 'x/1/x.jpg' where id = '{P}'$$, 'denied'],
    ['A가 자기 사진의 주를 못 바꾼다', 'A', 'UNREV', $$update public.photos set week_id = week_id where id = '{P}'$$, 'denied'],
    ['B는 A의 사진을 못 지운다', 'B', '', $$delete from public.photos where id = '{P}'$$, '0'],
    ['닉네임: 친구가 쓰는 이름으로 못 바꾼다', 'B', $$delete from public.name_changes where user_id = '{B}'$$, $$select count(*) from (select nickname from public.profiles where id = '{A}') a where public.change_nickname(a.nickname) = 'taken'$$, '1'],
    ['닉네임: 바꾼 지 2주가 안 되면 못 바꾼다', 'B', $$insert into public.name_changes (user_id, nickname_at) values ('{B}', now() - interval '13 days') on conflict (user_id) do update set nickname_at = excluded.nickname_at$$, $$select count(*) from (select 1) q where public.change_nickname('검사용이름') = 'wait'$$, '1'],
    ['친구 B는 A의 아는 이름을 본다(되는지 확인)', 'B', $$update public.profiles set known_name = '검사' where id = '{A}'$$, $$select count(*) from public.profiles where id = '{A}' and known_name = '검사'$$, '1'],
    ['친구가 아닌 C는 A의 아는 이름을 못 본다', 'C', $$update public.profiles set known_name = '검사' where id = '{A}'$$, $$select count(*) from public.profiles where id = '{A}' and known_name = '검사'$$, '0'],
    ['B는 A가 이름을 바꾼 날을 못 본다', 'B', $$insert into public.name_changes (user_id, nickname_at) values ('{A}', now()) on conflict (user_id) do update set nickname_at = excluded.nickname_at$$, $$select count(*) from public.name_changes where user_id = '{A}'$$, '0'],
    ['B는 자기 이름을 바꾼 날을 직접 못 고친다', 'B', '', $$insert into public.name_changes (user_id) values ('{B}')$$, 'denied'],
    ['B는 A의 닉네임을 못 바꾼다', 'B', '', $$update public.profiles set nickname = '검사' where id = '{A}'$$, '0'],

    ['B는 공개 중인 A의 사진에 스티커를 붙인다(되는지 확인)', 'B', '', $$insert into public.stickers (photo_id, user_id, kind) values ('{P}', '{B}', 1)$$, '1'],
    ['B는 남의 이름으로 스티커를 못 붙인다', 'B', '', $$insert into public.stickers (photo_id, user_id, kind) values ('{P}', '{A}', 1)$$, 'denied'],
    ['A는 자기 사진에 스티커를 못 붙인다', 'A', '', $$insert into public.stickers (photo_id, user_id, kind) values ('{P}', '{A}', 1)$$, 'denied'],
    ['A는 B가 붙인 스티커를 본다(되는지 확인)', 'A',
      $$insert into public.stickers (photo_id, user_id, kind) values ('{P}', '{B}', 1)$$,
      $$select count(*) from public.stickers where photo_id = '{P}' and user_id = '{B}'$$, '1'],
    ['C는 B가 붙인 스티커를 못 본다', 'C',
      $$insert into public.stickers (photo_id, user_id, kind) values ('{P}', '{B}', 1)$$,
      $$select count(*) from public.stickers where photo_id = '{P}'$$, '0'],

    ['B는 공개 중인 A의 사진에 댓글을 남긴다(되는지 확인)', 'B', '', $$insert into public.comments (photo_id, user_id, body) values ('{P}', '{B}', '검사')$$, '1'],
    ['B는 "올린 사람의 반응"을 직접 못 넣는다', 'B', '', $$insert into public.comments (photo_id, user_id, body, owner_reaction) values ('{P}', '{B}', '검사', 1)$$, 'denied'],
    ['C는 B가 쓴 댓글을 못 본다', 'C',
      $$insert into public.comments (photo_id, user_id, body) values ('{P}', '{B}', '검사')$$,
      $$select count(*) from public.comments where photo_id = '{P}'$$, '0'],
    ['A는 B가 쓴 댓글을 못 지운다', 'A',
      $$insert into public.comments (photo_id, user_id, body) values ('{P}', '{B}', '검사')$$,
      $$delete from public.comments where photo_id = '{P}' and user_id = '{B}'$$, '0'],
    ['B는 쓴 댓글을 못 고친다', 'B',
      $$insert into public.comments (photo_id, user_id, body) values ('{P}', '{B}', '검사')$$,
      $$update public.comments set body = '바꿈' where photo_id = '{P}' and user_id = '{B}'$$, '0'],

    ['B는 친구 관계를 직접 못 만든다', 'B', '', $$insert into public.friendships (user_id, friend_id) values ('{B}', '{C}')$$, 'denied'],
    ['B는 A의 초대 링크를 못 읽는다', 'B',
      $$insert into public.invites (inviter_id) values ('{A}')$$,
      $$select count(*) from public.invites where inviter_id = '{A}'$$, '0'],
    ['B는 A의 리마인드 설정을 못 읽는다', 'B',
      $$insert into public.reminders (user_id, weekday, at_minute) values ('{A}', 0, 0) on conflict (user_id) do nothing$$,
      $$select count(*) from public.reminders where user_id = '{A}'$$, '0'],
    ['B는 A의 알림 받을 곳을 못 읽는다', 'B',
      $$insert into public.push_subscriptions (user_id, endpoint, p256dh, auth) values ('{A}', 'https://check.invalid/rls', 'x', 'x')$$,
      $$select count(*) from public.push_subscriptions where user_id = '{A}'$$, '0'],
    ['B는 리마인드의 "보냈다" 표시를 못 바꾼다', 'B',
      $$insert into public.reminders (user_id, weekday, at_minute) values ('{B}', 0, 0) on conflict (user_id) do nothing$$,
      $$update public.reminders set last_sent_week_id = null where user_id = '{B}'$$, 'denied'],
    ['답글: A는 B가 남긴 글에 답한다(되는지 확인)', 'A',
      $$insert into public.comments (id, photo_id, user_id, body) values ('{M}', '{P}', '{B}', '검사')$$,
      $$insert into public.replies (comment_id, user_id, body) values ('{M}', '{A}', '고마워')$$, '1'],
    ['답글: 한 글에 두 번은 못 단다', 'A',
      $$insert into public.comments (id, photo_id, user_id, body) values ('{M}', '{P}', '{B}', '검사'); insert into public.replies (comment_id, user_id, body) values ('{M}', '{A}', '고마워')$$,
      $$insert into public.replies (comment_id, user_id, body) values ('{M}', '{A}', '또')$$, 'dup'],
    ['답글: B는 받은 답글을 읽는다(되는지 확인)', 'B',
      $$insert into public.comments (id, photo_id, user_id, body) values ('{M}', '{P}', '{B}', '검사'); insert into public.replies (comment_id, user_id, body) values ('{M}', '{A}', '고마워')$$,
      $$select count(*) from public.replies where comment_id = '{M}'$$, '1'],
    ['답글: C는 남의 답글을 못 읽는다', 'C',
      $$insert into public.comments (id, photo_id, user_id, body) values ('{M}', '{P}', '{B}', '검사'); insert into public.replies (comment_id, user_id, body) values ('{M}', '{A}', '고마워')$$,
      $$select count(*) from public.replies where comment_id = '{M}'$$, '0'],
    ['답글: B는 자기 글에 스스로 답하지 못한다', 'B',
      $$insert into public.comments (id, photo_id, user_id, body) values ('{M}', '{P}', '{B}', '검사')$$,
      $$insert into public.replies (comment_id, user_id, body) values ('{M}', '{B}', '내가')$$, 'denied'],
    ['답글: B는 A의 답글을 못 지운다', 'B',
      $$insert into public.comments (id, photo_id, user_id, body) values ('{M}', '{P}', '{B}', '검사'); insert into public.replies (comment_id, user_id, body) values ('{M}', '{A}', '고마워')$$,
      $$delete from public.replies where comment_id = '{M}'$$, '0'],

    ['스타: 직접 못 늘린다', 'B', '', $$insert into public.star_ledger (user_id, amount, reason, ref) values ('{B}', 9999, 'photo', 'x')$$, 'denied'],
    ['스타: 남의 장부를 못 읽는다', 'B',
      $$insert into public.star_ledger (user_id, amount, reason, ref) values ('{A}', 100, 'photo', 'check')$$,
      $$select count(*) from public.star_ledger where user_id = '{A}'$$, '0'],
    ['스타: 행성이 공개되면 받는다(되는지 확인)', 'A',
      $$delete from public.star_ledger where user_id = '{A}'; delete from public.tutorial_views where user_id = '{A}'$$,
      $$select case when public.my_stars() >= 100 then 1 else 0 end$$, '1'],
    ['스타: 공개 전의 사진으로는 안 받는다(숫자가 맞는지 확인)', 'A',
      $$delete from public.star_ledger where user_id = '{A}'; delete from public.tutorial_views where user_id = '{A}'; update public.weeks set reveal_at = now() + interval '1 day' where id = (select week_id from public.photos where id = '{P}')$$,
      $$select case when public.my_stars() = 100 * (select count(distinct w.id) from public.photos p join public.weeks w on w.id = p.week_id where p.user_id = '{A}' and w.reveal_at <= now() and w.planet_shape is not null) then 1 else 0 end$$, '1'],
    ['스타: 주는 일을 직접 못 시킨다', 'B', '', $$select 1 from (select public.pay_stars('{B}')) q$$, 'denied'],
    ['스타: 튜토리얼을 마치면 500을 한 번만 받는다(되는지 확인)', 'B',
      $$delete from public.star_ledger where user_id = '{B}'; delete from public.photos where user_id = '{B}'; delete from public.star_ledger where user_id = '{B}'; delete from public.tutorial_views where user_id = '{B}'; insert into public.tutorial_views (user_id) values ('{B}')$$,
      $$select case when public.my_stars() = 500 and public.my_stars() = 500 then 1 else 0 end$$, '1'],
    ['스타: 튜토리얼 선물을 직접 못 적는다', 'B', '', $$insert into public.star_ledger (user_id, amount, reason, ref) values ('{B}', 500, 'tutorial', 'x')$$, 'denied'],
    ['별마당: 물건을 직접 못 갖는다', 'B', '', $$insert into public.owned_items (user_id, item_id) values ('{B}', 'yard-tent')$$, 'denied'],
    ['별마당: 값을 직접 못 바꾼다', 'B', '', $$update public.shop_items set price = 1$$, 'denied'],
    ['별마당: 안 산 물건을 직접 못 입는다', 'B', '', $$update public.profiles set wear_yard = 'yard-tent' where id = '{B}'$$, 'denied'],
    ['별마당: 별 목도리는 산 적이 없어도 두른다(되는지 확인)', 'B', $$delete from public.owned_items where user_id = '{B}'$$, $$select case when public.wear_item('head', 'head-star-scarf') = 'ok' then 1 else 0 end$$, '1'],
    ['별마당: 안 산 리본은 못 쓴다', 'B', $$delete from public.owned_items where user_id = '{B}'$$, $$select case when public.wear_item('head', 'head-ribbon') = 'ok' then 1 else 0 end$$, '0'],
    ['프로필: 창의 색을 고른다(되는지 확인)', 'B', '', $$select case when public.choose_ring(3::smallint) = 'ok' then 1 else 0 end$$, '1'],
    ['프로필: 없는 색은 못 고른다', 'B', '', $$select case when public.choose_ring(9::smallint) = 'ok' then 1 else 0 end$$, '0'],
    ['프로필: 창의 색을 직접 못 바꾼다', 'B', '', $$update public.profiles set wear_ring = 3 where id = '{B}'$$, 'denied'],
    ['프로필: 로그인 안 한 사람은 색을 못 고른다', 'anon', '', $$select case when public.choose_ring(3::smallint) = 'ok' then 1 else 0 end$$, 'denied'],
    ['별마당: 로그인 안 한 사람은 물건을 못 읽는다', 'anon', '', 'select count(*) from public.shop_items', 'denied'],

    ['약관: 동의한 기록을 직접 못 넣는다', 'B', '', $$insert into public.consents (user_id, terms_version, over_14) values ('{B}', '2099-01-01', true)$$, 'denied'],
    ['약관: 남의 동의 기록을 못 읽는다', 'B',
      $$insert into public.consents (user_id, terms_version, over_14) values ('{A}', '2099-01-01', true)$$,
      $$select count(*) from public.consents where user_id = '{A}'$$, '0'],
    ['튜토리얼: 남의 이름으로 못 남긴다', 'B', $$delete from public.tutorial_views where user_id = '{A}'$$, $$insert into public.tutorial_views (user_id) values ('{A}')$$, 'denied'],

    ['신고: 기록을 아무도 못 읽는다', 'B', '', 'select count(*) from public.reports', 'denied'],
    ['신고: 기록을 직접 못 넣는다', 'B', '', $$insert into public.reports (reporter_id, reported_id, reason) values ('{B}', '{A}', 1)$$, 'denied'],
    ['알림: 남에게 온 알림을 못 읽는다', 'B',
      $$insert into public.notices (user_id, title, body) values ('{A}', '검사', '검사')$$,
      $$select count(*) from public.notices where user_id = '{A}'$$, '0'],
    ['알림: 온 알림의 글을 못 바꾼다', 'A',
      $$insert into public.notices (user_id, title, body) values ('{A}', '검사', '검사')$$,
      $$update public.notices set body = '바꿈' where user_id = '{A}'$$, 'denied'],

    ['알림: 앱에서 알림을 직접 못 만든다', 'B', '', $$insert into public.notices (user_id, title, body) values ('{B}', '검사', '검사')$$, 'denied'],
    ['가리기: 운영자가 가린 댓글은 A가 못 본다', 'A',
      $$insert into public.comments (photo_id, user_id, body, hidden_at) values ('{P}', '{B}', '검사', now())$$,
      $$select count(*) from public.comments where photo_id = '{P}' and user_id = '{B}'$$, '0'],
    ['가리기: 운영자가 가린 답글은 B가 못 본다', 'B',
      $$insert into public.comments (id, photo_id, user_id, body) values ('{M}', '{P}', '{B}', '검사'); insert into public.replies (comment_id, user_id, body, hidden_at) values ('{M}', '{A}', '고마워', now())$$,
      $$select count(*) from public.replies where comment_id = '{M}'$$, '0'],
    ['운영: 앱에서는 신고 목록을 못 부른다', 'B', '', 'select count(*) from ops.reports()', 'denied'],
    ['운영: 앱에서는 남의 사진을 못 지운다', 'B', '', $$select count(*) from ops.remove('사진', '{P}', '검사')$$, 'denied'],

    ['선물: 이달의 선물을 직접 못 갖는다', 'B', '', $$insert into public.owned_items (user_id, item_id) values ('{B}', 'yard-snowman')$$, 'denied'],
    ['선물: 정산을 봤다고 직접 못 적는다', 'B', '', $$insert into public.month_recaps (user_id, month) values ('{B}', '2027-01-01')$$, 'denied'],
    ['선물: 남이 본 기록을 못 읽는다', 'B',
      $$insert into public.month_recaps (user_id, month) values ('{A}', '2027-01-01') on conflict do nothing$$,
      $$select count(*) from public.month_recaps where user_id = '{A}'$$, '0'],
    ['선물: 달마다 정한 선물 표를 못 읽는다', 'B', '', 'select count(*) from public.month_gifts', 'denied'],
    ['선물: 로그인 안 한 사람은 정산을 못 연다', 'anon', '', 'select count(*) from public.open_month_recap(1)', 'denied'],
    ['선물: 산타 모자를 직접 못 갖는다', 'B', '', $$insert into public.owned_items (user_id, item_id) values ('{B}', 'head-santa')$$, 'denied'],
    ['선물: 주마다 정한 선물 표를 못 읽는다', 'B', '', 'select count(*) from public.week_gifts', 'denied'],
    ['선물: 로그인 안 한 사람은 주의 선물을 못 받는다', 'anon', '', 'select count(*) from public.take_week_gift(1)', 'denied'],

    ['B는 공개 화면을 본 기록을 못 읽는다', 'B', '', 'select count(*) from public.reveal_views', 'denied'],
    ['B는 예약 작업의 비밀 값을 못 읽는다', 'B', '', 'select count(*) from private.app_secrets', 'denied'],

    ['관리자: 로그인 안 한 사람은 관리자 함수를 못 부른다', 'anon', '', $$select count(public.admin_home())$$, 'denied'],
    ['관리자: 로그인 안 한 사람은 관리자인지 못 물어본다', 'anon', '', $$select count(*) from (select 1) q where public.is_admin()$$, 'denied'],
    ['관리자가 아닌 B는 관리자가 아니라고 나온다', 'B', '', $$select count(*) from (select 1) q where public.is_admin()$$, '0'],
    ['관리자가 아닌 B는 가입한 사람과 사진을 한꺼번에 못 본다', 'B', '', $$select count(public.admin_home())$$, 'denied'],
    ['관리자가 아닌 B는 한 사람의 정보를 못 본다', 'B', '', $$select count(public.admin_user('{A}'))$$, 'denied'],
    ['관리자가 아닌 B는 이메일을 못 본다', 'B', '', $$select count(public.admin_email('{A}'))$$, 'denied'],
    ['관리자가 아닌 B는 사진이 받은 글을 못 본다', 'B', '', $$select count(public.admin_photo('{P}'))$$, 'denied'],
    ['관리자가 아닌 B는 사진 파일의 자리를 못 본다', 'B', '', $$select count(public.admin_photo_path('{P}'))$$, 'denied'],
    ['관리자가 아닌 B는 사진을 못 가린다', 'B', '', $$select count(public.admin_hide('사진', '{P}', '검사'))$$, 'denied'],
    ['관리자가 아닌 B는 가린 사진을 다시 못 보이게 한다', 'B', '', $$select count(public.admin_show('사진', '{P}'))$$, 'denied'],
    ['관리자가 아닌 B는 사진을 못 지운다', 'B', '', $$select count(public.admin_remove('사진', '{P}', '검사'))$$, 'denied'],
    ['관리자가 아닌 B는 지울 계정의 파일 목록을 못 본다', 'B', '', $$select count(public.admin_user_leftovers('{A}'))$$, 'denied'],
    ['관리자가 아닌 B는 계정을 못 지운다', 'B', '', $$select count(public.admin_remove_user('{A}'))$$, 'denied'],
    ['관리자가 아닌 B는 관리자 명단을 못 읽는다', 'B', '', $$select count(*) from private.admins$$, 'denied'],
    ['관리자가 아닌 B는 자기를 관리자로 못 적는다', 'B', '', $$insert into private.admins (user_id) values ('{B}')$$, 'denied'],
    ['관리자가 아닌 B는 관리자로 적는 함수를 못 부른다', 'B', '', $$select count(*) from ops.make_admin('검사')$$, 'denied'],
    ['관리자는 가입한 사람과 사진을 본다(되는지 확인)', 'B', $$insert into private.admins (user_id) values ('{B}')$$, $$select count(*) from (select 1) q where public.admin_photo_path('{P}') = '{PATH}'$$, '1'],
    ['관리자는 공개 전 사진의 파일을 읽는다(되는지 확인)', 'C', $$insert into private.admins (user_id) values ('{C}'); update public.weeks set reveal_at = now() + interval '1 day' where id = (select week_id from public.photos where id = '{P}')$$, $$select count(*) from storage.objects where bucket_id = 'photos' and name = '{PATH}'$$, '1'],
    ['관리자여도 앱에서는 친구가 아닌 사람의 사진이 안 나온다', 'C', $$insert into private.admins (user_id) values ('{C}')$$, $$select count(*) from public.photos where id = '{P}'$$, '0'],
    ['관리자여도 앱에서는 친구가 아닌 사람의 프로필이 안 나온다', 'C', $$insert into private.admins (user_id) values ('{C}')$$, $$select count(*) from public.profiles where id = '{A}'$$, '0'],
    ['관리자는 관리자 계정을 못 지운다', 'B', $$insert into private.admins (user_id) values ('{B}')$$, $$select count(*) from (select 1) q where public.admin_remove_user('{B}') = 'is_admin'$$, '1'],
    ['접속 기록: 로그인 안 한 사람은 못 본다', 'anon', '', $$select count(public.admin_log())$$, 'denied'],
    ['접속 기록: 관리자가 아닌 B는 못 본다', 'B', '', $$select count(public.admin_log())$$, 'denied'],
    ['접속 기록: 관리자가 아닌 B는 표를 직접 못 읽는다', 'B', '', $$select count(*) from private.admin_log$$, 'denied'],
    ['접속 기록: 관리자는 본다(되는지 확인)', 'B', $$insert into private.admins (user_id) values ('{B}')$$, $$select count(*) from (select 1) q where public.admin_log() -> 0 ->> 'k' = 'log'$$, '1'],
    ['접속 기록: 관리자가 이메일을 보면 저절로 적힌다(되는지 확인)', 'B', $$insert into private.admins (user_id) values ('{B}')$$, $$select count(*) from (select 1) q where case when public.admin_email('{A}') is not null then public.admin_log() -> 1 ->> 'u' = '{A}' end$$, '1'],
    ['접속 기록: 관리자여도 표를 직접 못 읽는다', 'B', $$insert into private.admins (user_id) values ('{B}')$$, $$select count(*) from private.admin_log$$, 'denied'],
    ['접속 기록: 관리자여도 지어서 못 적는다', 'B', $$insert into private.admins (user_id) values ('{B}')$$, $$insert into private.admin_log (act) values ('home')$$, 'denied'],
    ['접속 기록: 관리자여도 못 지운다', 'B', $$insert into private.admins (user_id) values ('{B}')$$, $$delete from private.admin_log$$, 'denied']
  ];
  v_setup text; v_sql text; v_res text; v_ok text; n bigint; i int := 0;
begin
  -- 시험할 사진 고르기: 주인에게 친구가 있는 사진. 파일이 있는 것부터(보기 자료에는 파일이 없어요), 그다음 공개 중인 것부터
  select p.id, p.user_id, p.week_id, p.storage_path
    into v_photo, v_a, v_week, v_path
  from public.photos p
  join public.weeks w on w.id = p.week_id
  where exists (select 1 from public.friendships f where f.user_id = p.user_id)
  order by exists (select 1 from storage.objects o where o.bucket_id = 'photos' and o.name = p.storage_path) desc,
    (w.reveal_at <= now()) desc, w.reveal_at desc
  limit 1;

  if v_photo is null then
    insert into rls_check values (0, '시험할 사진이 없어요', '친구가 있는 사람의 사진 1장', '없음', '건너뜀');
    return;
  end if;

  select f.friend_id into v_b from public.friendships f where f.user_id = v_a limit 1;
  select p.id into v_c from public.profiles p
  where p.id <> v_a
    and not exists (select 1 from public.friendships f where f.user_id = v_a and f.friend_id = p.id)
  limit 1;

  foreach t slice 1 in array tests loop
    i := i + 1;

    if v_c is null and (t[2] = 'C' or t[4] like '%{C}%') then
      insert into rls_check values (i, t[1], t[5], 'C가 없어요', '건너뜀');
      continue;
    end if;

    v_setup := t[3];
    v_sql := t[4];
    v_setup := replace(replace(replace(replace(replace(v_setup, '{P}', v_photo::text), '{A}', v_a::text), '{B}', v_b::text), '{C}', coalesce(v_c::text, '')), '{PATH}', v_path);
    v_setup := replace(v_setup, '{M}', v_comment::text);
    v_sql := replace(replace(replace(replace(replace(v_sql, '{P}', v_photo::text), '{A}', v_a::text), '{B}', v_b::text), '{C}', coalesce(v_c::text, '')), '{PATH}', v_path);
    v_sql := replace(v_sql, '{M}', v_comment::text);

    -- 안쪽 블록에서 한 일은 끝에 일부러 오류를 내서 모두 되돌려요.
    begin
      -- 미리 해 둘 일(관리자 권한으로)
      -- 시험이 겹치지 않게 B가 이미 남긴 스티커·댓글은 잠시 치워요(끝나면 되돌아와요).
      delete from public.stickers where photo_id = v_photo and user_id = v_b;
      delete from public.comments where photo_id = v_photo and user_id = v_b;
      -- A, B, C가 관리자여도 관리자가 아닌 사람으로 시험해요.
      delete from private.admins;
      -- 이 사진이 든 주를 "한 시간 전에 공개됨"으로, 두 사람을 오래된 친구로 맞춰요.
      update public.weeks
      set starts_at = now() - interval '7 days', reveal_at = now() - interval '1 hour',
          planet_shape = coalesce(planet_shape, 0), planet_color = coalesce(planet_color, 0)
      where id = v_week;
      update public.photos set hidden_at = null where id = v_photo;
      update public.friendships set created_at = now() - interval '60 days'
      where (user_id = v_a and friend_id = v_b) or (user_id = v_b and friend_id = v_a);

      if v_setup = 'UNREV' then
        update public.weeks set reveal_at = now() + interval '1 day' where id = v_week;
      elsif v_setup = 'OLD' then
        update public.weeks set starts_at = now() - interval '20 days', reveal_at = now() - interval '8 days' where id = v_week;
      elsif v_setup = 'NEWFRIEND' then
        update public.friendships set created_at = now()
        where (user_id = v_a and friend_id = v_b) or (user_id = v_b and friend_id = v_a);
      elsif v_setup <> '' then
        execute v_setup;
      end if;

      -- 그 사람인 척하기
      if t[2] = 'anon' then
        perform set_config('request.jwt.claims', '{"role":"anon"}', true);
        perform set_config('role', 'anon', true);
      else
        perform set_config('request.jwt.claims',
          json_build_object('role', 'authenticated', 'sub',
            case t[2] when 'A' then v_a when 'B' then v_b else v_c end)::text, true);
        perform set_config('role', 'authenticated', true);
      end if;

      if v_sql like 'select%' then
        execute v_sql into n;
      else
        execute v_sql;
        get diagnostics n = row_count;
      end if;
      raise exception using errcode = 'ZZ001', message = n::text;
    exception
      when sqlstate 'ZZ001' then v_res := sqlerrm;
      when insufficient_privilege then v_res := 'denied';
      when unique_violation then v_res := 'dup';
      when others then v_res := '오류: ' || sqlerrm;
    end;

    v_ok := case
      when t[5] = '1' and v_res = '1' then '통과'
      when t[5] = '0' and v_res in ('0', 'denied') then '통과'
      when t[5] in ('denied', 'dup') and v_res = t[5] then '통과'
      else '실패'
    end;
    insert into rls_check values (
      i, t[1],
      case t[5] when '1' then '됨' when '0' then '안 됨' when 'dup' then '한 번만' else '거절' end,
      case v_res when '1' then '됨' when '0' then '안 됨' when 'denied' then '거절' when 'dup' then '한 번만' else v_res end,
      v_ok);
  end loop;
end
$check$;

select * from rls_check order by (판정 = '통과'), no;
