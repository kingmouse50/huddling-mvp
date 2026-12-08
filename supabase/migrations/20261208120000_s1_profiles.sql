-- S1. 이메일로 가입하고 로그인한다
-- profiles: 사람마다 한 줄. 이메일과 비밀번호는 Supabase(auth.users)가 따로 저장해요.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 12),
  created_at timestamptz not null default now()
);

-- 권한(RLS): 켜 두면, 아래 규칙에 맞는 줄만 읽고 쓸 수 있어요.
alter table public.profiles enable row level security;

-- 내 줄만 읽어요. (친구가 내 닉네임을 읽는 규칙은 S3에서 더해요)
create policy "profiles: 내 줄만 읽기"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

-- 내 줄만 만들어요.
create policy "profiles: 내 줄만 만들기"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

-- 가입하는 순간, 가입 때 넣은 닉네임으로 profiles 줄을 같이 만들어요.
-- 닉네임이 비었거나 12자를 넘으면 계정도 만들어지지 않아요.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nickname)
  values (new.id, trim(new.raw_user_meta_data ->> 'nickname'));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
