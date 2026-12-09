-- S8. 일요일 밤 10시에 친구들의 사진 목록을 한꺼번에 본다
-- 지킬 것 1: 공개 시각 전에는 친구 사진이 어디에도 안 보여요.
-- 공개는 "지금 시각"으로만 판단해요. 예약 작업은 없어요(decisions 5).
--   공개 중 = 공개 시각 ≤ 지금 < 공개 시각 + 7일 (decisions 6)

-- 1) 친구의 사진은 그 주가 "공개 중"일 때만 읽어요.
create policy "photos: 공개 중인 친구 사진 읽기"
  on public.photos for select
  to authenticated
  using (
    exists (
      select 1 from public.friendships f
      where f.user_id = (select auth.uid())
        and f.friend_id = photos.user_id
    )
    and exists (
      select 1 from public.weeks w
      where w.id = photos.week_id
        and w.reveal_at <= now()
        and now() < w.reveal_at + interval '7 days'
    )
  );

-- 2) 저장소도 같은 규칙이에요: 사진 표에서 내가 읽을 수 있는 사진의 파일만 읽어요.
--    (안쪽의 사진 표 읽기에도 위 규칙이 그대로 걸려요.)
create policy "photos 저장소: 읽을 수 있는 사진의 파일 읽기"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'photos'
    and exists (
      select 1 from public.photos p
      where p.storage_path = objects.name
    )
  );
