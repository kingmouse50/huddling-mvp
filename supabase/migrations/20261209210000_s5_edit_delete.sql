-- S5. 올린 사진을 고치거나 지운다 (12/9 수에 고치기를 더함, decisions 9·10)
--   · 글 고치기, 사진 바꾸기: 그 주가 공개되기 전에만
--   · 지우기: 언제든(공개 뒤에도)

-- 1) 글 고치기: 내 사진의 한 줄 글만, 공개 시각 전에만.
grant update (caption) on public.photos to authenticated;

create policy "photos: 공개 전에 내 글 고치기"
  on public.photos for update
  to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.weeks w
      where w.id = week_id and now() < w.reveal_at
    )
  )
  with check ((select auth.uid()) = user_id);

-- 2) 지우기: 내 사진만, 언제든.
grant delete on public.photos to authenticated;

create policy "photos: 내 사진 지우기"
  on public.photos for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 3) 사진 바꾸기: 새 파일을 올린 뒤, 옛 줄을 새 줄로 한 번에 바꿔요.
--    글과 올린 순서(created_at)는 그대로 둬요. 공개 시각 전에만 돼요.
--    돌려주는 값: ok / not_found / revealed / not_logged_in
create function public.replace_photo(p_old uuid, p_new uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  old_photo public.photos%rowtype;
begin
  if me is null then
    return 'not_logged_in';
  end if;

  select * into old_photo from public.photos
  where id = p_old and user_id = me
  for update;
  if not found then
    return 'not_found';
  end if;

  if not exists (
    select 1 from public.weeks w
    where w.id = old_photo.week_id and now() < w.reveal_at
  ) then
    return 'revealed';
  end if;

  delete from public.photos where id = p_old;

  insert into public.photos (id, user_id, week_id, storage_path, caption, created_at)
  values (
    p_new,
    me,
    old_photo.week_id,
    me::text || '/' || old_photo.week_id::text || '/' || p_new::text || '.jpg',
    old_photo.caption,
    old_photo.created_at
  );

  return 'ok';
end;
$$;

revoke execute on function public.replace_photo(uuid, uuid) from public, anon;
grant execute on function public.replace_photo(uuid, uuid) to authenticated;
