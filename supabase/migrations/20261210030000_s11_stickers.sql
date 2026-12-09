-- S11. 마음에 든 사진에 스티커를 붙이고, 올린 사람이 받은 스티커를 본다
-- 지킬 것 3: 어느 화면에도 스티커 개수가 없어요.
-- 스티커는 붙인 사람과 사진 올린 사람만 봐요(decisions 13).

create table public.stickers (
  photo_id uuid not null references public.photos (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind smallint not null check (kind between 1 and 5),
  created_at timestamptz not null default now(),
  -- 사진 한 장에 한 사람이 하나(decisions 14)
  primary key (photo_id, user_id)
);

create index stickers_user_id_idx on public.stickers (user_id);

alter table public.stickers enable row level security;
grant select, insert, update, delete on public.stickers to authenticated;

-- 읽기: 내가 붙인 것, 그리고 내 사진에 지금 친구인 사람이 붙인 것.
create policy "stickers: 붙인 사람과 올린 사람만 읽기"
  on public.stickers for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or (
      exists (
        select 1 from public.photos p
        where p.id = stickers.photo_id
          and p.user_id = (select auth.uid())
      )
      and exists (
        select 1 from public.friendships f
        where f.user_id = (select auth.uid())
          and f.friend_id = stickers.user_id
      )
    )
  );

-- 붙이기·바꾸기·떼기: 내 이름으로만, 내가 볼 수 있는 친구 사진에만(내 사진 제외),
-- 그 주가 "공개 중"일 때만.
-- (안쪽의 사진 표 읽기에는 사진 표 규칙이 걸려서, 친구가 아니면 줄이 안 보여요.)
create policy "stickers: 공개 중인 친구 사진에 붙이기"
  on public.stickers for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.photos p
      join public.weeks w on w.id = p.week_id
      where p.id = stickers.photo_id
        and p.user_id <> (select auth.uid())
        and w.reveal_at <= now()
        and now() < w.reveal_at + interval '7 days'
    )
  );

create policy "stickers: 공개 중일 때 내 스티커 바꾸기"
  on public.stickers for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.photos p
      join public.weeks w on w.id = p.week_id
      where p.id = stickers.photo_id
        and p.user_id <> (select auth.uid())
        and w.reveal_at <= now()
        and now() < w.reveal_at + interval '7 days'
    )
  );

create policy "stickers: 공개 중일 때 내 스티커 떼기"
  on public.stickers for delete
  to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.photos p
      join public.weeks w on w.id = p.week_id
      where p.id = stickers.photo_id
        and w.reveal_at <= now()
        and now() < w.reveal_at + interval '7 days'
    )
  );
