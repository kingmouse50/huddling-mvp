-- RLS 보안 검사. Supabase의 SQL Editor에 전체를 붙여 넣고 Run 해요.
-- 실제 계정인 척하고 "하면 안 되는 일"을 해 본 뒤 결과를 표로 보여 줘요.
-- 시험하면서 바꾼 것은 그 자리에서 모두 되돌려요. 데이터는 바뀌지 않아요.
--
-- A = 공개 중인 사진을 가진 사람, B = A의 친구, C = A의 친구가 아닌 사람
-- 판정: 통과 / 실패 / 건너뜀(C가 없을 때)

drop table if exists pg_temp.rls_check;
create temp table rls_check (no int, 검사 text, 기대 text, 결과 text, 판정 text);

do $check$
declare
  v_photo uuid; v_a uuid; v_b uuid; v_c uuid; v_week bigint; v_path text;
  t text[];
  tests text[][] := array[
    -- [이름, 누구로, 미리 해 둘 일, 해 볼 일, 기대]
    -- 미리 해 둘 일: UNREV = 그 주를 공개 전으로, OLD = 공개한 지 8일 지난 것으로, 그 밖은 SQL
    -- 기대: 0 = 못 읽거나 못 바꿈, 1 = 됨, denied = 거절
    ['로그인 안 한 사람은 사진을 못 읽는다', 'anon', '', 'select count(*) from public.photos', '0'],
    ['로그인 안 한 사람은 프로필을 못 읽는다', 'anon', '', 'select count(*) from public.profiles', '0'],
    ['로그인 안 한 사람은 댓글을 못 읽는다', 'anon', '', 'select count(*) from public.comments', '0'],
    ['앞으로 올 주의 주제는 아무도 못 읽는다', 'anon',
      $$insert into public.weeks (title, starts_at, reveal_at) values ('검사용', now() + interval '30 days', now() + interval '37 days')$$,
      'select count(*) from public.weeks where starts_at > now()', '0'],
    ['로그인 안 한 사람은 알림 꺼내기를 못 한다', 'anon', '', $$select count(*) from public.claim_due_notifications('wrong')$$, 'denied'],

    ['친구 B는 공개 중인 A의 사진을 본다(되는지 확인)', 'B', '', $$select count(*) from public.photos where id = '{P}'$$, '1'],
    ['친구 B는 그 사진 파일을 읽는다(되는지 확인)', 'B', '', $$select count(*) from storage.objects where bucket_id = 'photos' and name = '{PATH}'$$, '1'],
    ['친구가 아닌 C는 A의 사진을 못 본다', 'C', '', $$select count(*) from public.photos where id = '{P}'$$, '0'],
    ['친구가 아닌 C는 그 사진 파일을 못 읽는다', 'C', '', $$select count(*) from storage.objects where bucket_id = 'photos' and name = '{PATH}'$$, '0'],
    ['친구가 아닌 C는 A의 프로필을 못 읽는다', 'C', '', $$select count(*) from public.profiles where id = '{A}'$$, '0'],

    ['공개 전에는 친구 B도 사진을 못 본다', 'B', 'UNREV', $$select count(*) from public.photos where id = '{P}'$$, '0'],
    ['공개 전에는 친구 B도 사진 파일을 못 읽는다', 'B', 'UNREV', $$select count(*) from storage.objects where bucket_id = 'photos' and name = '{PATH}'$$, '0'],
    ['공개한 지 7일이 지나면 친구 B도 사진을 못 본다', 'B', 'OLD', $$select count(*) from public.photos where id = '{P}'$$, '0'],
    ['공개한 지 7일이 지나면 스티커를 못 붙인다', 'B', 'OLD', $$insert into public.stickers (photo_id, user_id, kind) values ('{P}', '{B}', 1)$$, 'denied'],
    ['공개한 지 7일이 지나면 댓글을 못 남긴다', 'B', 'OLD', $$insert into public.comments (photo_id, user_id, body) values ('{P}', '{B}', '검사')$$, 'denied'],

    ['공개 전에는 A가 자기 글을 고칠 수 있다(되는지 확인)', 'A', 'UNREV', $$update public.photos set caption = '검사' where id = '{P}'$$, '1'],
    ['공개 뒤에는 A가 자기 글을 못 고친다', 'A', '', $$update public.photos set caption = '검사' where id = '{P}'$$, '0'],
    ['A가 자기 사진의 파일 주소를 못 바꾼다', 'A', 'UNREV', $$update public.photos set storage_path = 'x/1/x.jpg' where id = '{P}'$$, 'denied'],
    ['A가 자기 사진의 주를 못 바꾼다', 'A', 'UNREV', $$update public.photos set week_id = week_id where id = '{P}'$$, 'denied'],
    ['B는 A의 사진을 못 지운다', 'B', '', $$delete from public.photos where id = '{P}'$$, '0'],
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
    ['B는 공개 화면을 본 기록을 못 읽는다', 'B', '', 'select count(*) from public.reveal_views', 'denied'],
    ['B는 예약 작업의 비밀 값을 못 읽는다', 'B', '', 'select count(*) from private.app_secrets', 'denied']
  ];
  v_setup text; v_sql text; v_res text; v_ok text; n bigint; i int := 0;
begin
  -- 시험할 사진 고르기: 지금 공개 중이고, 주인에게 친구가 있는 사진
  select p.id, p.user_id, p.week_id, p.storage_path
    into v_photo, v_a, v_week, v_path
  from public.photos p
  join public.weeks w on w.id = p.week_id
  where w.reveal_at <= now() and now() < w.reveal_at + interval '7 days'
    and exists (select 1 from public.friendships f where f.user_id = p.user_id)
  order by w.reveal_at desc
  limit 1;

  if v_photo is null then
    insert into rls_check values (0, '시험할 사진이 없어요', '공개 중인 주에 친구가 있는 사람의 사진 1장', '없음', '건너뜀');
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
    v_sql := replace(replace(replace(replace(replace(v_sql, '{P}', v_photo::text), '{A}', v_a::text), '{B}', v_b::text), '{C}', coalesce(v_c::text, '')), '{PATH}', v_path);

    -- 안쪽 블록에서 한 일은 끝에 일부러 오류를 내서 모두 되돌려요.
    begin
      -- 미리 해 둘 일(관리자 권한으로)
      -- 시험이 겹치지 않게 B가 이미 남긴 스티커·댓글은 잠시 치워요(끝나면 되돌아와요).
      delete from public.stickers where photo_id = v_photo and user_id = v_b;
      delete from public.comments where photo_id = v_photo and user_id = v_b;
      if v_setup = 'UNREV' then
        update public.weeks set reveal_at = now() + interval '1 day' where id = v_week;
      elsif v_setup = 'OLD' then
        update public.weeks set starts_at = now() - interval '20 days', reveal_at = now() - interval '8 days' where id = v_week;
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
      when others then v_res := '오류: ' || sqlerrm;
    end;

    v_ok := case
      when t[5] = '1' and v_res = '1' then '통과'
      when t[5] = '0' and v_res in ('0', 'denied') then '통과'
      when t[5] = 'denied' and v_res = 'denied' then '통과'
      else '실패'
    end;
    insert into rls_check values (
      i, t[1],
      case t[5] when '1' then '됨' when '0' then '안 됨' else '거절' end,
      case v_res when '1' then '됨' when '0' then '안 됨' when 'denied' then '거절' else v_res end,
      v_ok);
  end loop;
end
$check$;

select * from rls_check order by (판정 = '통과'), no;
