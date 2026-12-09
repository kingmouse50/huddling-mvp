-- S6. 리마인드 알림 / S7. 공개 알림
-- PRD: 알림은 한 주에 많아야 두 번(공개 알림, 리마인드 알림).
-- 지킬 것 2: 알림에는 사진도, 누가 올렸는지도 넣지 않아요.
--
-- 흐름: Supabase의 예약 작업(Cron)이 5분마다 우리 서버(/api/cron/notify)를 불러요.
--       서버는 claim_due_notifications()로 "지금 보낼 알림"을 받아서 휴대폰으로 보내요.

-- 1) 알림 받을 곳: 기기(브라우저)마다 한 줄.
create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

create index push_subscriptions_user_id_idx on public.push_subscriptions (user_id);

alter table public.push_subscriptions enable row level security;
grant select on public.push_subscriptions to authenticated;

-- 내 기기 줄만 읽어요. 넣기·지우기는 아래 함수로만 해요.
create policy "push_subscriptions: 내 줄만 읽기"
  on public.push_subscriptions for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- 이 기기에서 알림 켜기. 같은 기기를 다른 계정이 쓰던 것이면 내 것으로 바꿔요.
create function public.save_push_subscription(p_endpoint text, p_p256dh text, p_auth text)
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
  if p_endpoint is null or p_endpoint not like 'https://%'
     or coalesce(p_p256dh, '') = '' or coalesce(p_auth, '') = '' then
    return 'invalid';
  end if;

  insert into public.push_subscriptions (user_id, endpoint, p256dh, auth)
  values (me, p_endpoint, p_p256dh, p_auth)
  on conflict (endpoint) do update
    set user_id = excluded.user_id,
        p256dh = excluded.p256dh,
        auth = excluded.auth;
  return 'ok';
end;
$$;

-- 이 기기에서 알림 끄기.
create function public.delete_push_subscription(p_endpoint text)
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
  delete from public.push_subscriptions
  where endpoint = p_endpoint and user_id = me;
  return 'ok';
end;
$$;

revoke execute on function public.save_push_subscription(text, text, text) from public, anon;
revoke execute on function public.delete_push_subscription(text) from public, anon;
grant execute on function public.save_push_subscription(text, text, text) to authenticated;
grant execute on function public.delete_push_subscription(text) to authenticated;

-- 2) 리마인드 설정: 사람마다 한 줄. 요일과 시각은 한국 시간이에요.
--    weekday: 0=일 … 6=토, at_minute: 자정부터 몇 분째인지(예: 밤 9시 = 1260)
create table public.reminders (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  at_minute smallint not null check (at_minute between 0 and 1439),
  enabled boolean not null default true,
  -- 이 주에는 이미 보냈다는 표시(한 주에 한 번만)
  last_sent_week_id bigint references public.weeks (id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.reminders enable row level security;
grant select, insert on public.reminders to authenticated;
-- last_sent_week_id는 서버만 바꿔요(화면에서는 못 바꿔요).
grant update (weekday, at_minute, enabled, updated_at)
  on public.reminders to authenticated;

create policy "reminders: 내 설정 읽기"
  on public.reminders for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "reminders: 내 설정 만들기"
  on public.reminders for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "reminders: 내 설정 바꾸기"
  on public.reminders for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 3) 공개 알림을 보냈는지 주마다 표시해요(한 주에 한 번만).
alter table public.weeks add column reveal_notified_at timestamptz;

-- 4) 예약 작업만 아는 비밀 값. 화면(API)에서는 이 칸에 닿을 수 없어요.
create schema if not exists private;
revoke all on schema private from anon, authenticated;

create table private.app_secrets (
  key text primary key,
  value text not null
);

-- 비밀 값은 DB가 스스로 만들어요. 어디에도 적거나 옮길 필요가 없어요.
insert into private.app_secrets (key, value)
values ('cron_secret', encode(extensions.gen_random_bytes(32), 'hex'))
on conflict (key) do nothing;

-- 5) "지금 보낼 알림"을 꺼내면서, 보냈다고 표시해요.
--    비밀 값이 맞을 때만 돌려줘요(예약 작업만 알아요).
--    kind: reveal(공개 알림) / reminder(리마인드)
create function public.claim_due_notifications(p_secret text)
returns table (kind text, endpoint text, p256dh text, auth text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  now_kst timestamp := now() at time zone 'Asia/Seoul';
  today smallint := extract(dow from now_kst)::smallint;
  minute_now smallint := (extract(hour from now_kst) * 60 + extract(minute from now_kst))::smallint;
  current_week bigint;
  did_reveal boolean := false;
begin
  if p_secret is null or not exists (
    select 1 from private.app_secrets s
    where s.key = 'cron_secret' and s.value = p_secret
  ) then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

  -- 공개 알림: 공개 시각이 막 지난 주(1시간 안)에, 한 번만, 모두에게.
  update public.weeks w
  set reveal_notified_at = now()
  where w.reveal_notified_at is null
    and w.reveal_at <= now()
    and w.reveal_at > now() - interval '1 hour';
  if found then
    did_reveal := true;
  end if;

  if did_reveal then
    return query
      select 'reveal'::text, s.endpoint, s.p256dh, s.auth
      from public.push_subscriptions s;
  end if;

  -- 리마인드: 정한 요일·시각이 지났고, 이번 주에 아직 안 보냈고, 이번 주 사진이 0장인 사람에게만.
  select w.id into current_week
  from public.weeks w
  where w.starts_at <= now() and now() < w.reveal_at
  order by w.starts_at desc
  limit 1;

  if current_week is null then
    return;
  end if;

  return query
    with due as (
      update public.reminders r
      set last_sent_week_id = current_week
      where r.enabled
        and r.weekday = today
        and r.at_minute <= minute_now
        and r.last_sent_week_id is distinct from current_week
        and not exists (
          select 1 from public.photos p
          where p.user_id = r.user_id and p.week_id = current_week
        )
      returning r.user_id
    )
    select 'reminder'::text, s.endpoint, s.p256dh, s.auth
    from due d
    join public.push_subscriptions s on s.user_id = d.user_id;
end;
$$;

-- 더는 받지 못하는 기기(앱을 지웠거나 알림을 끈 기기)의 줄을 치워요.
create function public.remove_dead_subscription(p_secret text, p_endpoint text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_secret is null or not exists (
    select 1 from private.app_secrets s
    where s.key = 'cron_secret' and s.value = p_secret
  ) then
    raise exception 'unauthorized' using errcode = '42501';
  end if;
  delete from public.push_subscriptions where endpoint = p_endpoint;
end;
$$;

-- 서버는 로그인 없이 부르니 anon에게 열어 두지만, 비밀 값이 없으면 아무것도 못 해요.
revoke execute on function public.claim_due_notifications(text) from public;
revoke execute on function public.remove_dead_subscription(text, text) from public;
grant execute on function public.claim_due_notifications(text) to anon, authenticated;
grant execute on function public.remove_dead_subscription(text, text) to anon, authenticated;

-- 6) 예약 작업: 5분마다 우리 서버를 불러요.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule(
  'notify-every-5-minutes',
  '*/5 * * * *',
  $job$
  select net.http_post(
    url := 'https://huddling-mvp-mu.vercel.app/api/cron/notify',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (select value from private.app_secrets where key = 'cron_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 15000
  );
  $job$
);
