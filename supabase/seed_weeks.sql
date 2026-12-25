-- 첫 주부터 주제 넣기 (decisions 17)
-- 12/18(금)에 바꿈: 시작과 공개 시각을 밤 10시에서 밤 9시로 바꿨어요(decisions 4).
-- 12/24(목)에 바꿈: 첫 주제 "크리스마스 풍경", 두 번째 주제 "겨울 하늘".
--   전에 정한 "점심 식사"와 "집 앞 풍경"은 뒤로 미뤘어요. 어느 주에 넣을지는 아직 안 정했어요.
-- 12/24(목)에 철호 님이 실행해서 두 주가 서버에 들어가 있어요.
-- 12/25(금)에 바꿈: 첫 주제만 1/3(일) 밤 9시까지, 두 번째 주제는 1/3(일)부터 1/10(일)까지.
-- 이 파일은 migrations 폴더 밖에 있어서 저절로 실행되지 않아요.
-- Supabase 대시보드의 SQL Editor에 붙여 넣고 Run 해요. 같은 주가 이미 있으면 또 넣지 않아요.

insert into public.weeks (title, starts_at, reveal_at)
select v.title, v.starts_at, v.reveal_at
from (values
  ('크리스마스 풍경', timestamptz '2026-12-20 21:00+09', timestamptz '2027-01-03 21:00+09'),
  ('겨울 하늘', timestamptz '2027-01-03 21:00+09', timestamptz '2027-01-10 21:00+09')
) as v (title, starts_at, reveal_at)
where not exists (
  select 1 from public.weeks w where w.starts_at = v.starts_at
)
returning title, starts_at, reveal_at;

-- 세 번째 주부터는 주제를 정한 뒤, 위의 두 줄을 새 주제와 날짜로 바꿔서 실행해요.
-- 세 번째 주는 1/3(일) 밤 9시 시작이에요. 그 전에 넣어요.
