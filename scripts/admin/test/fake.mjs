// 흉내 낸 Supabase. 진짜 SQL(supabase/migrations)을 이 컴퓨터 안의 시험용 DB에 넣고, 앱이 부르는 주소만 똑같이 답해요.
// 진짜 서버에는 닿지 않아요. 도구: PGLITE=<@electric-sql/pglite의 dist/index.js>
// 쓰는 법: node scripts/admin/test/fake.mjs <앱 폴더> <사진 폴더>   (포트 54399, 다르게 하려면 FAKE_PORT)
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
const PICS = process.argv[3];
const log = console.log;
console.log = () => {};
const { db } = await import("../../so/test/sql/run.mjs");
console.log = log;

const U = (n) => `00000000-0000-0000-0000-0000000001${String(n).padStart(2, "0")}`;
const P = (n) => `aaaaaaaa-0000-0000-0000-0000000001${String(n).padStart(2, "0")}`;
const C = (n) => `cccccccc-0000-0000-0000-0000000001${String(n).padStart(2, "0")}`;
await db.exec(`
alter table auth.users add column created_at timestamptz default now();
create table auth.identities(user_id uuid references auth.users(id) on delete cascade, provider text, provider_id text);
grant select, delete on storage.objects to authenticated;
delete from auth.users; delete from weeks where title='창밖 풍경';
insert into weeks(title,starts_at,reveal_at,planet_shape,planet_color) values('겨울 산책','2026-12-13 21:00+09','2026-12-20 21:00+09',0,0);`);
// 지어낸 사람: 닉네임, 동물, 로그인, 들어온 날, 아는 이름
const PEOPLE = [["보리차", null, "kakao", "2026-12-18 10:00+09", "민서"], ["눈사람", "animal-mouse", "kakao", "2026-12-18 11:00+09", null], ["하루", "animal-cheese-cat", "google", "2026-12-18 12:00+09", "하늘"], ["콩떡", null, "kakao", "2026-12-19 09:00+09", null], ["구름빵", "animal-cheese-cat", "google", "2026-12-20 09:00+09", null], ["<s>앗</s>", null, "kakao", "2026-12-21 09:00+09", "<b>"], ["가나다라마바사아", "animal-mouse", "google", "2026-12-22 09:00+09", "가나다라"], ["👨‍👩‍👧‍👦여름밤🌙", null, "google", "2026-12-23 09:00+09", null], ["철호", null, "kakao", "2026-12-17 09:00+09", null], [null, null, "google", "2026-12-26 01:00+09", null]];
for (const [i, [n, a, by, at, kn]] of PEOPLE.entries()) {
  await db.query("insert into auth.users(id,email,raw_app_meta_data,created_at) values($1,$2,$3,$4)", [U(i), i === 6 ? "averyveryverylongaddress.for.test@example-company.co.kr" : `u${i}@example.com`, JSON.stringify({ provider: by }), at]);
  await db.query("insert into auth.identities values($1,$2,$3)", [U(i), by, String(1000 + i)]);
  if (!n) continue;
  await db.query("insert into profiles(id,nickname,known_name,wear_animal) values($1,$2,$3,$4)", [U(i), n, kn, a]);
  await db.query("insert into tutorial_views(user_id) values($1)", [U(i)]);
}
for (const [a, b] of [[0, 1], [0, 2], [0, 3], [1, 2], [0, 5], [6, 7]]) await db.query("insert into friendships(user_id,friend_id,created_at) values($1,$2,'2026-12-19'),($2,$1,'2026-12-19')", [U(a), U(b)]);
const wk = Object.fromEntries((await db.query("select id,title from weeks")).rows.map((w) => [w.title, w.id]));
const pics = fs.readdirSync(PICS).filter((f) => /^f.*\.jpg$/.test(f));
// 사람, 주, 글, 올린 때, 가린 때. 마지막 것은 파일이 없어요
const PH = [[0, "겨울 산책", "강가 불빛이 트리 같았어", "2026-12-19 16:20+09"], [1, "겨울 산책", "겨울 바다 보러 왔어", "2026-12-18 13:00+09"], [2, "겨울 산책", "여기는 아직 초록색", "2026-12-20 09:10+09", "2026-12-24 09:00+09"], [3, "겨울 산책", "안개 낀 아침", "2026-12-19 08:00+09"], [0, "크리스마스 풍경", "맑아서 더 추운 하늘", "2026-12-25 11:00+09"], [1, "크리스마스 풍경", "하늘이 하얗게 얼었어", "2026-12-25 12:00+09"], [2, "크리스마스 풍경", "해가 벌써 지네", "2026-12-25 17:40+09"], [5, "크리스마스 풍경", '"><b>굵게</b>&amp;', "2026-12-25 18:00+09"], [6, "크리스마스 풍경", "가나다라마바사아자차카타파하가나다라마바", "2026-12-25 19:00+09"], [7, "크리스마스 풍경", "👨‍👩‍👧‍👦🎄✨", "2026-12-25 20:00+09"], [4, "크리스마스 풍경", "파일이 없는 사진", "2026-12-25 21:00+09"]];
const FILE = {};
for (const [i, [u, w, t, at, hid]] of PH.entries()) {
  const f = `${U(u)}/${wk[w]}/${P(i)}.jpg`;
  await db.query("insert into photos(id,user_id,week_id,storage_path,caption,created_at,hidden_at) values($1,$2,$3,$4,$5,$6,$7)", [P(i), U(u), wk[w], f, t, at, hid ?? null]);
  if (i === PH.length - 1) continue;
  await db.query("insert into storage.objects(bucket_id,name) values('photos',$1)", [f]);
  FILE[f] = path.join(PICS, pics[i % pics.length]);
}
for (const [i, [p, u, b]] of [[0, 1, "여기 어디야? 나도 갈래"], [0, 5, '<img src=x onerror="window.HACK=1">'], [1, 0, "파도 소리가 들리는 것 같아"]].entries()) await db.query("insert into comments(id,photo_id,user_id,body,created_at) values($1,$2,$3,$4,'2026-12-21 10:00+09')", [C(i), P(p), U(u), b]);
await db.query("insert into replies(comment_id,user_id,body) values($1,$2,'다음에 같이 가자')", [C(0), U(0)]);
for (const [p, u, k] of [[0, 1, 4], [0, 2, 1], [0, 3, 3], [1, 0, 2], [3, 0, 5]]) await db.query("insert into stickers(photo_id,user_id,kind) values($1,$2,$3)", [P(p), U(u), k]);

// 그 사람인 척 하나씩 차례로 해요
let line = Promise.resolve();
const next = (run) => (line = line.catch(() => {}).then(run));
// head: 데이터베이스가 받는 요청의 머리. 진짜 Supabase처럼 앞단이 본 주소(cf-connecting-ip)를 붙여요
const as = (sub, run, head = {}) => next(async () => {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims',$1,true)", [sub ? JSON.stringify({ sub, role: "authenticated" }) : ""]);
    await db.query("select set_config('request.headers',$1,true)", [JSON.stringify({ ...head, "cf-connecting-ip": "198.51.100.9" })]);
    await db.exec(`set local role ${sub ? "authenticated" : "anon"}`);
    const r = await run();
    await db.exec("commit");
    return r;
  } catch (e) {
    await db.exec("rollback");
    throw e;
  }
});
const whoIs = (q) => {
  try {
    return JSON.parse(Buffer.from((q.headers.authorization ?? "").split(" ")[1].split(".")[1], "base64url")).sub;
  } catch {
    return null;
  }
};
const read = (q) => new Promise((ok) => { let b = ""; q.on("data", (d) => (b += d)); q.on("end", () => ok(b)); });
http.createServer(async (q, s) => {
  const u = new URL(q.url, "http://x"), who = whoIs(q), t = await read(q);
  const say = (c, x) => { s.writeHead(c, { "content-type": "application/json" }); s.end(x === undefined ? "" : JSON.stringify(x)); };
  try {
    if (u.pathname === "/auth/v1/user") return who ? say(200, { id: who, aud: "authenticated", role: "authenticated" }) : say(401, { msg: "x" });
    if (u.pathname.startsWith("/auth/v1/.well-known")) return say(200, { keys: [] });
    if (u.pathname === "/auth/v1/logout") return say(204);
    let m = /^\/rest\/v1\/rpc\/(\w+)$/.exec(u.pathname);
    if (m) {
      const a = Object.entries(t ? JSON.parse(t) : {});
      const r = await as(who, () => db.query(`select public.${m[1]}(${a.map(([k], i) => `${k} => $${i + 1}`)}) as v`, a.map(([, v]) => v)), q.headers);
      return say(200, r.rows[0].v);
    }
    if (u.pathname === "/rest/v1/photos") return say(200, (await as(who, () => db.query("select storage_path from public.photos where id=$1", [u.searchParams.get("id").slice(3)]))).rows);
    m = /^\/storage\/v1\/object\/sign\/photos\/(.+)$/.exec(decodeURIComponent(u.pathname));
    if (m && q.method === "POST") {
      const r = await as(who, () => db.query("select 1 from storage.objects where bucket_id='photos' and name=$1", [m[1]]));
      return r.rows.length ? say(200, { signedURL: `/object/sign/photos/${m[1]}?token=t` }) : say(400, { statusCode: "404", error: "not_found", message: "Object not found" });
    }
    if (m) {
      if (u.searchParams.get("token") !== "t" || !FILE[m[1]]) return say(400, {});
      s.writeHead(200, { "content-type": "image/jpeg", "cache-control": "max-age=600" });
      return s.end(fs.readFileSync(FILE[m[1]]));
    }
    if (u.pathname === "/storage/v1/object/photos" && q.method === "DELETE") return say(200, (await as(who, () => db.query("delete from storage.objects where bucket_id='photos' and name=any($1) returning name", [JSON.parse(t).prefixes]))).rows);
    // 시험이 결과를 들여다보는 자리
    if (u.pathname === "/peek") return say(200, (await next(() => db.query(t))).rows);
    say(404, { message: `흉내 내지 않은 주소: ${q.method} ${u.pathname}` });
  } catch (e) {
    say(e.code === "42501" ? 403 : 400, { code: e.code, message: e.message });
  }
}).listen(+(process.env.FAKE_PORT || 54399), "127.0.0.1", () => log("켰어요"));
