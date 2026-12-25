// 내 컴퓨터 안에서만 도는 시험용 서버예요. 진짜 서버에는 닿지 않아요.
// 도구가 없으면: npm i --no-save @electric-sql/pglite
const { PGlite } = await import(process.env.PGLITE || "@electric-sql/pglite");
import fs from "node:fs"; import path from "node:path";
const ROOT = process.argv[2] || process.cwd();
export const db = new PGlite();
await db.exec(`
create role anon; create role authenticated; create role service_role;
create schema auth; create schema storage; create schema extensions; create schema cron; create schema net;
grant usage on schema auth, storage, public to anon, authenticated;
create table auth.users(id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb default '{}', raw_app_meta_data jsonb default '{}');
create function auth.uid() returns uuid language sql stable as $$ select nullif(nullif(current_setting('request.jwt.claims',true),'')::json->>'sub','')::uuid $$;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(id uuid primary key default gen_random_uuid(), bucket_id text, name text, created_at timestamptz default now());
alter table storage.objects enable row level security; grant all on storage.objects to anon, authenticated;
create function storage.foldername(n text) returns text[] language sql immutable as $$ select (string_to_array(n,'/'))[1:array_length(string_to_array(n,'/'),1)-1] $$;
create function extensions.gen_random_bytes(n int) returns bytea language sql as $$ select decode(repeat('ab',n),'hex') $$;
create table cron.jobs(name text primary key, sch text, cmd text);
create function cron.schedule(a text,b text,c text) returns bigint language sql as $$ insert into cron.jobs values(a,b,c) on conflict(name) do update set cmd=excluded.cmd; select 1::bigint $$;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated;
`);
const dir = path.join(ROOT, "supabase/migrations");
for (const f of fs.readdirSync(dir).sort()) {
  if (f === "20261225000000_new_app.sql") {
    // 지금 서버와 비슷한 데이터를 먼저 넣어요
    await db.exec(`
      insert into auth.users(id,email,raw_user_meta_data,raw_app_meta_data) select ('00000000-0000-0000-0000-00000000000'||n)::uuid, 'u'||n||'@t', json_build_object('nickname','사람'||n)::jsonb, '{"provider":"email"}' from generate_series(1,4) n;
      insert into weeks(title,starts_at,reveal_at) values ('창밖 풍경','2026-12-06 21:00+09','2026-12-15 19:00+09'),('크리스마스 풍경','2026-12-20 21:00+09','2026-12-27 21:00+09'),('겨울 하늘','2026-12-27 21:00+09','2027-01-03 21:00+09');
    `);
  }
  // 알림만 켜 두고 "잊지 않게 알림"은 고르지 않은 베타 사람
  if (f === "20261225010000_first_week.sql") await db.exec("insert into push_subscriptions(user_id,endpoint,p256dh,auth) values ('00000000-0000-0000-0000-000000000004','https://t/1','a','b')");
  // 닉네임이 이미 겹친 베타 사람들: 먼저 가입한 1, 2, 3번은 그대로, 나중 사람은 숫자가 붙어야 해요
  if (f === "20261225010000_first_week.sql") for (const [n, name] of [[7, "사람1"], [8, "사 람1"], [9, "사람12"]]) await db.exec(`insert into auth.users(id,email,raw_user_meta_data,raw_app_meta_data) values ('00000000-0000-0000-0000-00000000000${n}','u${n}@t','{"nickname":"${name}"}','{"provider":"email"}')`);
  const sql = fs.readFileSync(path.join(dir, f), "utf8").replace(/create extension[^;]*;/g, "");
  try { await db.exec(sql); console.log("OK  ", f); } catch (e) { console.log("FAIL", f, e.message, e.position ? sql.slice(Math.max(0, e.position - 120), +e.position + 60) : ""); process.exit(1); }
}
console.log((await db.query("select version()")).rows[0].version.slice(0,20));
