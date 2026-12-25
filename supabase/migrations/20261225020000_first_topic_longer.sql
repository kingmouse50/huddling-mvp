-- 첫 주제 "크리스마스 풍경"만 1/3(일) 밤 9시까지로 늘리고, "겨울 하늘"은 1/3(일)~1/10(일)로 한 주 미뤄요(12/25 금에 정함).
-- 화면의 날짜 문구("1월 3일까지의 주제")는 화면 파일에 있어요. 이 기간을 또 바꾸면 그 문구도 같이 고쳐요.
-- 이미 태어난 주는 건드리지 않아요. 두 번 넣어도 같은 결과예요.
update public.weeks
set starts_at = '2027-01-03 21:00+09', reveal_at = '2027-01-10 21:00+09'
where title = '겨울 하늘' and starts_at = '2026-12-27 21:00+09' and reveal_notified_at is null;

update public.weeks
set reveal_at = '2027-01-03 21:00+09'
where title = '크리스마스 풍경' and starts_at = '2026-12-20 21:00+09'
  and reveal_at = '2026-12-27 21:00+09' and reveal_notified_at is null;
