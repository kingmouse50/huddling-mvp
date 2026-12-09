-- S12. 마음에 든 사진에 한 줄 댓글을 남기고, 올린 사람이 본다
-- 지킬 것 3: 댓글은 쓴 사람과 올린 사람에게만 보여요. 댓글 수는 어디에도 없어요.

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  photo_id uuid not null references public.photos (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 40),
  created_at timestamptz not null default now(),
  -- 사진 한 장에 한 사람이 하나(decisions 15)
  unique (photo_id, user_id)
);

create index comments_user_id_idx on public.comments (user_id);

alter table public.comments enable row level security;
-- 고치기는 없어요. 넣기와 지우기만 해요.
grant select, insert, delete on public.comments to authenticated;

-- 읽기: 내가 쓴 것, 그리고 내 사진에 지금 친구인 사람이 쓴 것.
create policy "comments: 쓴 사람과 올린 사람만 읽기"
  on public.comments for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or (
      exists (
        select 1 from public.photos p
        where p.id = comments.photo_id
          and p.user_id = (select auth.uid())
      )
      and exists (
        select 1 from public.friendships f
        where f.user_id = (select auth.uid())
          and f.friend_id = comments.user_id
      )
    )
  );

-- 넣기: 내 이름으로, 내가 볼 수 있는 친구 사진에(내 사진 제외), 공개 중일 때만.
create policy "comments: 공개 중인 친구 사진에 남기기"
  on public.comments for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.photos p
      join public.weeks w on w.id = p.week_id
      where p.id = comments.photo_id
        and p.user_id <> (select auth.uid())
        and w.reveal_at <= now()
        and now() < w.reveal_at + interval '7 days'
    )
  );

-- 지우기: 쓴 사람만. 사진 올린 사람은 못 지워요(decisions 18).
create policy "comments: 내 댓글 지우기"
  on public.comments for delete
  to authenticated
  using ((select auth.uid()) = user_id);
