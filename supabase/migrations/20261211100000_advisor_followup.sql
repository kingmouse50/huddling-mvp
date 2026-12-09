-- Security Advisor(12/9 수) 경고 중 닫을 수 있는 것을 닫아요. 여러 번 돌려도 괜찮아요.

-- 1) rls_auto_enable(): 우리가 만든 함수가 아니에요. Supabase가 "새 표에 RLS 자동 켜기"용으로
--    넣어 둔 것으로 보여요 [가정]. 밖에서 부를 일이 없으니 부르는 권한만 거둬요.
--    (표를 만들 때 자동으로 도는 것은 이 권한과 상관없이 그대로 돌아요.)
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end
$$;

-- 2) 알림 꺼내기 함수 둘: 우리 서버는 로그인 없이(anon) 불러요.
--    로그인한 사람(authenticated)에게는 필요 없으니 거둬요.
revoke execute on function public.claim_due_notifications(text) from authenticated;
revoke execute on function public.remove_dead_subscription(text, text) from authenticated;
