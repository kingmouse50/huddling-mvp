-- S15. 탈퇴한다
-- 본인만, 본인 계정만 지워요. 되돌릴 수 없어요(decisions 18).
-- 계정(auth.users)이 지워지면 아래가 연결(on delete cascade)로 같이 지워져요.
--   profiles → photos → 그 사진의 stickers·comments
--   내가 남에게 남긴 stickers·comments, friendships(양쪽), invites, reveal_views
-- 저장소의 사진 파일은 이 함수를 부르기 전에 서버 코드가 먼저 지워요.

create function public.delete_my_account()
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

  delete from auth.users where id = me;
  return 'ok';
end;
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
