-- S4. 이번 주 주제에 맞는 사진을 한 줄 글과 함께 올려 둔다
-- 지킬 것 1: 공개 시각 전에는 친구 사진이 어디에도 안 보여요.
--   → 이 파일에서는 "내 사진만 읽기"만 있어요. 친구가 읽는 규칙은 S8에서 더해요.

-- 1) 사진 표
create table public.photos (
  id uuid primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  week_id bigint not null references public.weeks (id),
  storage_path text not null unique,
  caption text not null check (char_length(trim(caption)) between 1 and 40),
  created_at timestamptz not null default now()
);

create index photos_user_week_idx on public.photos (user_id, week_id);
create index photos_week_idx on public.photos (week_id);

alter table public.photos enable row level security;
grant select, insert on public.photos to authenticated;

-- 내 사진은 언제든 읽어요.
create policy "photos: 내 사진 읽기"
  on public.photos for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- 넣기: 나만, 내 이름으로, "이번 주"(시작 시각 ≤ 지금 < 공개 시각)에만,
--       저장소 위치는 꼭 "내 id/주 id/사진 id.jpg".
create policy "photos: 이번 주에 내 사진 넣기"
  on public.photos for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and storage_path = user_id::text || '/' || week_id::text || '/' || id::text || '.jpg'
    and exists (
      select 1 from public.weeks w
      where w.id = week_id
        and w.starts_at <= now()
        and now() < w.reveal_at
    )
  );

-- 한 주에 3장까지. 같은 때에 여러 장을 넣어도 넘지 않게 잠그고 세요.
create function public.enforce_photo_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(
    hashtextextended(new.user_id::text || ':' || new.week_id::text, 0)
  );
  if (
    select count(*) from public.photos
    where user_id = new.user_id and week_id = new.week_id
  ) >= 3 then
    raise exception 'photo_limit' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

revoke execute on function public.enforce_photo_limit() from public, anon, authenticated;

create trigger photos_limit_before_insert
  before insert on public.photos
  for each row execute function public.enforce_photo_limit();

-- 2) 사진 저장소: 비공개, JPEG만, 한 장 4MB까지
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 4194304, array['image/jpeg'])
on conflict (id) do nothing;

-- 저장소 규칙: 내 폴더(첫 폴더 이름 = 내 id)에만 넣고, 내 사진만 읽고 지워요.
create policy "photos 저장소: 내 폴더에 넣기"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "photos 저장소: 내 사진 읽기"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- 표에 넣다가 실패했을 때 올려 둔 파일을 치우는 데 써요(S5 지우기에서도 써요).
create policy "photos 저장소: 내 사진 지우기"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
