-- RLS 보안 검사(12/9 수)에서 찾은 것을 고쳐요. 여러 번 돌려도 괜찮아요.
--
-- 찾은 것
-- 1) Supabase는 새 표를 만들면 anon·authenticated에게 모든 권한을 기본으로 줘요.
--    그래서 "글만 고칠 수 있게" 하려던 칸 제한이 실제로는 걸리지 않았어요.
--    사진 주인이 공개 전에 자기 사진 줄의 파일 주소(storage_path)나 주(week_id)를 바꿀 수 있었어요.
--    파일 주소를 남의 파일로 바꾸면 그 파일을 읽을 수 있게 돼요(주소를 알아야 해서 실제로는 어렵지만 막아요).
-- 2) 댓글을 쓰는 사람이 "올린 사람의 반응" 칸을 직접 채워 넣을 수 있었어요.
-- 3) 아직 시작하지 않은 주의 주제를 누구나 읽을 수 있었어요.
--
-- 고치는 방법: 기본으로 준 권한을 모두 거두고, 표마다 꼭 필요한 것만 다시 줘요.

-- 1) 권한을 모두 거둬요.
revoke all on all tables in schema public from anon, authenticated;

-- 2) 꼭 필요한 것만 다시 줘요.
-- 주제: 누구나 읽기만.
grant select on public.weeks to anon, authenticated;

-- 프로필·친구·초대 링크: 읽기만. 바꾸는 일은 함수(가입, 초대 수락, 친구 끊기)가 해요.
grant select on public.profiles to authenticated;
grant select on public.friendships to authenticated;
grant select on public.invites to authenticated;

-- 사진: 읽기, 지우기, 정해진 칸으로 넣기, 글(caption)만 고치기.
grant select, delete on public.photos to authenticated;
grant insert (id, user_id, week_id, storage_path, caption) on public.photos to authenticated;
grant update (caption) on public.photos to authenticated;

-- 스티커: 읽기, 떼기, 붙이기, 바꾸기.
grant select, delete on public.stickers to authenticated;
grant insert (photo_id, user_id, kind) on public.stickers to authenticated;
grant update (photo_id, user_id, kind) on public.stickers to authenticated;

-- 댓글: 읽기, 지우기, 쓰기. "올린 사람의 반응" 칸은 함수만 바꿔요. 고치기는 없어요.
grant select, delete on public.comments to authenticated;
grant insert (photo_id, user_id, body) on public.comments to authenticated;

-- 알림 받을 곳: 내 줄 읽기만. 넣기·지우기는 함수가 해요.
grant select on public.push_subscriptions to authenticated;

-- 리마인드: 읽기, 내 설정 넣기·바꾸기. "보냈다" 표시 칸은 서버만 바꿔요.
grant select on public.reminders to authenticated;
grant insert (user_id, weekday, at_minute, enabled, updated_at) on public.reminders to authenticated;
grant update (user_id, weekday, at_minute, enabled, updated_at) on public.reminders to authenticated;

-- reveal_views(공개 화면을 본 기록): 아무 권한도 주지 않아요. 함수만 써요.

-- 3) 주제는 시작한 주만 읽어요. 앞으로 올 주의 주제는 보이지 않아요.
drop policy if exists "weeks: 누구나 읽기" on public.weeks;
drop policy if exists "weeks: 시작한 주만 읽기" on public.weeks;
create policy "weeks: 시작한 주만 읽기"
  on public.weeks for select
  to anon, authenticated
  using (starts_at <= now());

-- 4) 가입할 때만 쓰는 함수는 밖에서 부를 수 없게 해요.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
