-- 예시 데이터 한 번에 지우기
-- 넣는 곳: Supabase 대시보드 → SQL Editor. 전체를 붙여 넣고 Run.
-- demo_seed.sql로 넣은 것만 지워요. 실제 계정, 실제 사진, 실제 주제는 건드리지 않아요.
-- 여러 번 돌려도 괜찮아요.
--
-- 이 파일을 돌린 뒤에 할 일
--   대시보드 → Storage → photos → demo 폴더를 지워요(사진 파일은 SQL로 지울 수 없어요).

do $$
declare
  demo_mark timestamptz := '2000-01-01 00:00+00';
begin
  -- 1) 예시 사진 줄(친구 12장 + 내 1장). 거기 달린 댓글과 스티커도 같이 지워져요.
  delete from public.photos where storage_path like 'demo/%';

  -- 2) 예시 주의 공개 화면을 본 기록(핵심 지표에 섞이지 않게).
  delete from public.reveal_views
  where week_id in (select id from public.weeks where created_at = demo_mark);

  -- 3) 가상의 친구 8명. 닉네임, 친구 관계가 같이 지워져요.
  delete from auth.users where email like 'demo-friend-%@example.invalid';

  -- 4) 예시 주 두 개.
  delete from public.weeks where created_at = demo_mark;
end $$;

-- 남은 것이 없는지 확인해요. 네 칸이 모두 0이면 다 지워진 거예요.
select
  (select count(*) from auth.users where email like 'demo-friend-%@example.invalid') as 가상_친구,
  (select count(*) from public.photos where storage_path like 'demo/%') as 예시_사진,
  (select count(*) from public.weeks where created_at = '2000-01-01 00:00+00') as 예시_주,
  (select count(*) from public.profiles
     where id::text like '00000000-0000-4000-8000-00000000d00%') as 가상_닉네임;
