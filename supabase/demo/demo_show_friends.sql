-- 예시 화면 바꾸기 ①: 친구 8명이 올린 주("창밖 풍경")를 공개 화면에 보여요.
-- 넣는 곳: Supabase 대시보드 → SQL Editor. 전체를 붙여 넣고 Run.
-- 공개 화면은 가장 최근에 공개된 주 하나만 보여 줘요. 그래서 공개 시각만 바꿔요.
-- 공개는 7일 동안만 보여요. 7일이 지나 안 보이면 이 파일을 다시 돌리면 돼요.

update public.weeks
set starts_at = now() - interval '9 days',
    reveal_at = now() - interval '2 hours',
    reveal_notified_at = coalesce(reveal_notified_at, now())
where created_at = '2000-01-01 00:00+00' and title = '창밖 풍경';

update public.weeks
set starts_at = now() - interval '16 days',
    reveal_at = now() - interval '3 days',
    reveal_notified_at = coalesce(reveal_notified_at, now())
where created_at = '2000-01-01 00:00+00' and title = '오늘의 식사';
