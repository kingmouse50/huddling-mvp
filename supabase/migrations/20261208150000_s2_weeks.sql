-- S2. 주제 표(weeks)
-- 한 줄 = 한 주예요(decisions 4).
--   이번 주     = starts_at ≤ 지금 < reveal_at
--   공개 중인 주 = reveal_at ≤ 지금 < reveal_at + 7일
-- 시각은 한국 시간으로 넣어요. 예: '2026-12-20 22:00+09'

create table public.weeks (
  id bigint generated always as identity primary key,
  title text not null check (char_length(trim(title)) between 1 and 40),
  starts_at timestamptz not null,
  reveal_at timestamptz not null,
  created_at timestamptz not null default now(),
  check (starts_at < reveal_at)
);

-- 지금 시각으로 "이번 주"를 빨리 찾게 해요.
create index weeks_starts_reveal_idx on public.weeks (starts_at, reveal_at);

-- 권한: 누구나 읽기만 해요(로그인 안 해도). 넣기·바꾸기·지우기 규칙은 만들지 않아서
-- 서비스 화면에서는 아무도 못 바꿔요. 운영자는 대시보드에서 바꿔요.
alter table public.weeks enable row level security;

grant select on public.weeks to anon, authenticated;

create policy "weeks: 누구나 읽기"
  on public.weeks for select
  to anon, authenticated
  using (true);
