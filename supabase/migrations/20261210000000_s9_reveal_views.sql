-- S9. 공개 화면을 처음 연 것이 기록된다
-- 핵심 지표("올리고 일요일 공개를 본 사람")를 세려고 남겨요(decisions 19).
-- 지킬 것 3: 어느 화면에도 본 사람 수나 본 사람 이름이 없어요.
--   → 서비스 화면에서는 아무도 이 표를 못 읽어요. 운영자만 대시보드에서 세요.

create table public.reveal_views (
  user_id uuid not null references public.profiles (id) on delete cascade,
  week_id bigint not null references public.weeks (id),
  first_seen_at timestamptz not null default now(),
  primary key (user_id, week_id)
);

-- 규칙(RLS)을 켜고 읽기·넣기 규칙은 하나도 만들지 않아요.
-- 그래서 화면에서는 직접 읽지도 넣지도 못하고, 아래 함수로만 기록해요.
alter table public.reveal_views enable row level security;
revoke all on public.reveal_views from anon, authenticated;

-- 기록하기: 나를, "공개 중"인 주에만, (사람, 주)마다 한 번만.
-- 이미 있으면 아무 일도 하지 않아서 처음 연 때가 그대로 남아요.
create function public.record_reveal_view(p_week_id bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    return;
  end if;

  if not exists (
    select 1 from public.weeks w
    where w.id = p_week_id
      and w.reveal_at <= now()
      and now() < w.reveal_at + interval '7 days'
  ) then
    return;
  end if;

  insert into public.reveal_views (user_id, week_id)
  values (me, p_week_id)
  on conflict do nothing;
end;
$$;

revoke execute on function public.record_reveal_view(bigint) from public, anon;
grant execute on function public.record_reveal_view(bigint) to authenticated;
