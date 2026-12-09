-- S13. 받은 댓글에 이모티콘으로 반응한다
-- 댓글마다 하나라서 표를 따로 만들지 않고, 댓글 표에 칸 하나를 더해요.
-- 이모티콘은 스티커 5종을 그대로 써요(decisions 15).
-- 읽기는 댓글 읽기 규칙 그대로예요: 사진 주인과 댓글 쓴 사람만.

alter table public.comments
  add column owner_reaction smallint check (owner_reaction between 1 and 5);

-- 붙이기·바꾸기·떼기: 그 댓글이 달린 사진의 주인만, 지금 친구인 사람의 댓글에만,
-- 그 주가 공개 중일 때만. p_kind가 비어 있으면(null) 떼요.
-- 돌려주는 값: ok / not_allowed / not_logged_in
create function public.set_comment_reaction(p_comment uuid, p_kind smallint)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    return 'not_logged_in';
  end if;
  if p_kind is not null and p_kind not between 1 and 5 then
    return 'not_allowed';
  end if;

  update public.comments c
  set owner_reaction = p_kind
  where c.id = p_comment
    and exists (
      select 1
      from public.photos p
      join public.weeks w on w.id = p.week_id
      where p.id = c.photo_id
        and p.user_id = me
        and w.reveal_at <= now()
        and now() < w.reveal_at + interval '7 days'
    )
    and exists (
      select 1 from public.friendships f
      where f.user_id = me and f.friend_id = c.user_id
    );

  if not found then
    return 'not_allowed';
  end if;
  return 'ok';
end;
$$;

revoke execute on function public.set_comment_reaction(uuid, smallint) from public, anon;
grant execute on function public.set_comment_reaction(uuid, smallint) to authenticated;
