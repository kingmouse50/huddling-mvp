-- S14. 친구를 끊는다
-- 두 사람 사이의 친구 줄 두 개(A→B, B→A)를 한 번에 지워요. 상대에게 알리지 않아요.
-- 사진·스티커 읽기 규칙이 "지금 친구"를 보고 있어서, 끊는 순간 서로 안 보여요.
-- 스티커는 지우지 않고 규칙으로만 가려요(decisions 12).
-- 돌려주는 값: ok / not_friend / not_logged_in

create function public.remove_friend(p_friend uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  removed integer;
begin
  if me is null then
    return 'not_logged_in';
  end if;

  delete from public.friendships
  where (user_id = me and friend_id = p_friend)
     or (user_id = p_friend and friend_id = me);
  get diagnostics removed = row_count;

  if removed = 0 then
    return 'not_friend';
  end if;
  return 'ok';
end;
$$;

revoke execute on function public.remove_friend(uuid) from public, anon;
grant execute on function public.remove_friend(uuid) to authenticated;
