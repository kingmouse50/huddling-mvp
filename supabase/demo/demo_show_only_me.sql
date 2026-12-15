-- 예시 화면 바꾸기 ②: 나만 올린 주("오늘의 식사")를 공개 화면에 보여요.
-- 내 카드를 열면 댓글 8개와 스티커 8개가 보여요.
-- 넣는 곳: Supabase 대시보드 → SQL Editor. 전체를 붙여 넣고 Run.
-- 공개는 7일 동안만 보여요. 7일이 지나 안 보이면 이 파일을 다시 돌리면 돼요.

update public.weeks
set starts_at = now() - interval '9 days',
    reveal_at = now() - interval '2 hours',
    reveal_notified_at = coalesce(reveal_notified_at, now())
where created_at = '2000-01-01 00:00+00' and title = '오늘의 식사';

update public.weeks
set starts_at = now() - interval '16 days',
    reveal_at = now() - interval '3 days',
    reveal_notified_at = coalesce(reveal_notified_at, now())
where created_at = '2000-01-01 00:00+00' and title = '창밖 풍경';
