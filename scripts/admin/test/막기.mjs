// 관리자가 아닌 사람과 로그인 안 한 사람이 막히는지, 관리자는 되는지 봐요. fake.mjs와 앱(3417번)을 켠 채로 돌려요
import { C, call, P, peek, U } from "./who.mjs";
let bad = 0;
const ok = (name, yes, more = "") => { if (!yes) bad++; console.log(`${yes ? "ok" : "!!"}  ${name}${yes ? "" : "  " + more}`); };
const DROP = new Set(["date", "keep-alive", "connection"]);
const face = async (r) => JSON.stringify([r.status, [...r.headers].filter(([k]) => !DROP.has(k)), await r.text()]);
await peek("delete from private.admins");
await peek("select ops.make_admin(' 철 호 ')");
ok("SQL Editor에서 닉네임으로 관리자가 됨", (await peek("select user_id from private.admins"))[0]?.user_id === U(8));

// 1) 없는 주소와 글자 하나까지 같은지
for (const [who, n] of [["로그인 안 한 사람", null], ["관리자가 아닌 유저", 0], ["닉네임 정하기 전인 유저", 9]]) {
  for (const [what, a, b] of [["페이지", "/admin", "/zzzzz"], ["사진 주소", `/admin/photo/${P(0)}`, `/zzzzz/photo/${P(0)}`]]) {
    for (const method of ["GET", "HEAD", "OPTIONS", "POST", "PUT", "DELETE"]) {
      const [x, y] = await Promise.all([call(n, a, { method }).then(face), call(n, b, { method }).then(face)]);
      ok(`${who}: ${what} ${method} = 없는 주소`, x === y, `\n${x.slice(0, 300)}\n${y.slice(0, 300)}`);
    }
  }
  for (const k of ["home", "user", "email", "photo", "log", "hide", "show", "remove", "leave"]) {
    const r = await call(n, "/admin", { method: "POST", k, v: { id: k === "photo" || k === "hide" || k === "remove" ? P(0) : U(1), kind: "photo", why: "x" } });
    ok(`${who}: 시키기 ${k} 막힘`, r.status === 405 && !(await r.text()));
  }
}
ok("아무것도 바뀌지 않음", (await peek("select (select count(*) from auth.users)||'/'||(select count(*) from photos)||'/'||(select count(*) from photos where hidden_at is not null)||'/'||(select count(*) from notices) v"))[0].v === "10/11/1/0");
// 앱을 거치지 않고 데이터베이스를 바로 불러도
const { cookie, FAKE } = await import("./who.mjs");
const token = (n) => JSON.parse(Buffer.from(cookie(n)[1].slice(7), "base64url")).access_token;
const rpc = (n, f, a = {}) => fetch(`${FAKE}/rest/v1/rpc/${f}`, { method: "POST", headers: n == null ? {} : { authorization: "Bearer " + token(n) }, body: JSON.stringify(a) });
const ALL = [["admin_home", {}], ["admin_user", { p_id: U(1) }], ["admin_email", { p_id: U(1) }], ["admin_photo", { p_id: P(0) }], ["admin_photo_path", { p_id: P(0) }], ["admin_hide", { p_kind: "사진", p_id: P(0), p_reason: "x" }], ["admin_show", { p_kind: "사진", p_id: P(0) }], ["admin_remove", { p_kind: "사진", p_id: P(0), p_reason: "x" }], ["admin_user_leftovers", { p_id: U(1) }], ["admin_remove_user", { p_id: U(1) }], ["admin_log", {}]];
const names = (await peek("select proname from pg_proc where pronamespace='public'::regnamespace and proname like 'admin\\_%' order by 1")).map((r) => r.proname);
ok("관리자 함수를 빠짐없이 시험함", names.join() === ALL.map((a) => a[0]).sort().join(), names.join());
for (const n of [null, 0]) for (const [f, a] of ALL) ok(`데이터베이스 ${f}: ${n == null ? "로그인 안 한 사람" : "일반 유저"} 거절`, (await rpc(n, f, a)).status === 403);
const sign = (n, path) => fetch(`${FAKE}/storage/v1/object/sign/photos/${path}`, { method: "POST", headers: { authorization: "Bearer " + token(n) } });
const [{ f: late }] = await peek(`select storage_path f from photos where id='${P(8)}'`);
ok("공개 전 사진 파일: 일반 유저 거절", (await sign(0, late)).status === 400);
ok("공개 전 사진 파일: 관리자는 됨", (await sign(8, late)).status === 200);

const rows = (w = "true") => peek(`select id,act,kind,ip,via,admin_id a,user_id u,item_id i from private.admin_log where ${w} order by id`);
ok("막힌 사람의 것은 기록에 없음", (await rows("act not like 'admin%'")).length === 0);
ok("관리자로 적은 것과 뺀 것이 3년짜리로 적힘", (await peek("select act,user_id u,admin_id a,keep_until>now()+interval '1095 days' y from private.admin_log order by id desc limit 1")).every((r) => r.act === "admin_on" && r.u === U(8) && r.a === null && r.y));
ok("관리자 함수가 모두 적을 수 있는 종류임", !(await peek("select 1 from pg_proc where pronamespace='public'::regnamespace and proname like 'admin\\_%' and (provolatile<>'v' or not prosecdef)")).length);

// 2) 관리자
const page = await call(8, "/admin"), html = await page.text(), csp = /security-policy" content="([^"]+)/.exec(html)?.[1];
ok("관리자: 페이지가 열림", page.status === 200 && html.includes("<title>소우주 관리자</title>"));
ok("관리자: 이메일은 처음 화면에 없음", !/@example/.test(html));
ok("관리자: 사람들이 쓴 글이 코드로 들어가지 않음", !html.includes("<s>앗") && !html.includes('"><b>'));
ok("관리자: 저장하지 않고 검색에 안 나옴", /no-store/.test(page.headers.get("cache-control")) && /noindex/.test(page.headers.get("x-robots-tag")));
ok("관리자: 다른 곳으로 못 나가게 막는 표시", /default-src 'none'.*script-src 'nonce-/.test(csp) && html.indexOf("security-policy") < html.indexOf("<script") && /frame-ancestors 'self'/.test(page.headers.get("content-security-policy")), csp);
const pic = await call(8, `/admin/photo/${P(8)}`);
ok("관리자: 공개 전 사진이 열림", pic.status === 302 && (await fetch(pic.headers.get("location"))).status === 200);
ok("관리자: 가린 사진이 열림", (await call(8, `/admin/photo/${P(2)}`)).status === 302);
ok("관리자여도 앱의 사진 주소로는 친구가 아닌 사람의 사진이 안 열림", (await call(8, `/photo/${P(0)}`)).status === 404);
const job = async (k, v) => (await call(8, "/admin", { method: "POST", k, v })).json();
ok("관리자: 이메일 한 사람만", (await job("email", { id: U(1) })).d === "u1@example.com");
ok("관리자: 이유 없이는 못 가림", (await job("hide", { kind: "photo", id: P(0), why: "  " })).e === "no_reason");
ok("관리자: 모르는 종류는 못 함", !(await job("hide", { kind: "users", id: P(0), why: "x" })).ok);
ok("관리자: 없는 일은 못 시킴", (await job("toString", {})).e === "what");
ok("관리자: 다른 사이트에서 몰래 보낸 것은 막힘", (await call(8, "/admin", { method: "POST", k: "home", head: { "sec-fetch-site": "cross-site" } })).status === 405);
ok("관리자: 자기 계정은 못 지움", (await job("leave", { id: U(8) })).e === "is_admin" && (await peek(`select 1 from auth.users where id='${U(8)}'`)).length === 1);
const long = await job("hide", { kind: "comment", id: C(1), why: "가".repeat(100) });
ok("관리자: 가장 긴 이유로 글 가리기", long.ok && (await peek(`select length(body) n from notices where user_id='${U(5)}'`))[0].n <= 400);
await job("show", { kind: "comment", id: C(1) });
await peek("delete from notices");
// 3) 접속 기록
const seen = async (k, v, want) => {
  const from = (await rows()).at(-1).id, r = await (await call(8, "/admin", { method: "POST", k, v, head: { "x-real-ip": "203.0.113.7" } })).json(), L = await rows(`id>${from}`);
  ok(`기록: ${k}`, r.ok && L.map((x) => [x.act, x.kind, x.u, x.i].join()).join("/") === want.map((x) => [x[0], x[1], x[2], x[3]].join()).join("/") && L.every((x) => x.a === U(8) && x.ip === "203.0.113.7" && x.via === "198.51.100.9"), JSON.stringify([r.ok, L]));
  return r;
};
await seen("home", {}, [["home"]]);
await seen("user", { id: U(1) }, [["user", , U(1)]]);
await seen("email", { id: U(1) }, [["email", , U(1)]]);
await seen("photo", { id: P(0) }, [["photo", , U(0), P(0)]]);
await seen("hide", { kind: "photo", id: P(1), why: "x" }, [["hide", "사진", U(1), P(1)]]);
await seen("show", { kind: "photo", id: P(1) }, [["show", "사진", U(1), P(1)]]);
await seen("hide", { kind: "comment", id: C(1), why: "x" }, [["hide", "친구에게 쓴 글", U(5), C(1)]]);
await seen("remove", { kind: "reply", id: C(0), why: "x" }, [["remove", "답글", U(0), C(0)]]);
await seen("remove", { kind: "photo", id: P(1), why: "x" }, [["file", , U(1), P(1)], ["remove", "사진", U(1), P(1)]]);
await seen("leave", { id: U(7) }, [["leftovers", , U(7)], ["leave", , U(7)]]);
ok("기록: 탈퇴해도 남음", (await rows(`user_id='${U(7)}'`)).length === 2 && !(await peek(`select 1 from auth.users where id='${U(7)}'`)).length);
await call(8, `/admin/photo/${P(8)}`, { head: { "x-real-ip": "2001:db8::7" } });
ok("기록: 사진 파일을 연 것과 긴 주소", (await rows()).slice(-1).every((r) => r.act === "file" && r.u === U(6) && r.i === P(8) && r.ip === "2001:db8::7"));
await call(8, "/admin", { head: { "x-real-ip": "<b>1.2.3.4</b>; drop" } });
ok("기록: 주소가 아닌 글자는 버림", /^[0-9a-f:.]*$/i.test((await rows()).at(-1).ip), (await rows()).at(-1).ip);
await rpc(8, "admin_email", { p_id: U(2) });
ok("기록: 페이지를 거치지 않고 불러도 적힘", (await rows()).slice(-1).every((r) => r.act === "email" && r.ip === null && r.via === "198.51.100.9"));
const got = await seen("log", {}, [["log"]]);
ok("기록 보기: 새것부터이고, 보낸 주소가 나옴", got.d[0].k === "log" && got.d[0].ip === "203.0.113.7" && got.d[1].ip === "198.51.100.9" && got.d.every((r, i) => !i || r.i < got.d[i - 1].i));
ok("기록 보기: 앞선 것만", (await job("log", { before: got.d[3].i })).d[0].i === got.d[4].i && !(await job("log", { before: "1; drop" })).ok);
const n = (await rows()).length;
for (const q of ["delete from private.admin_log", "update private.admin_log set ip='x'", "truncate private.admin_log"]) await peek(q);
ok("기록: 데이터베이스 주인도 고치거나 지우지 못함", (await rows()).length === n && !(await rows("ip='x'")).length);
await peek("insert into private.admin_log(act,keep_until) values('home',now()-interval '1 day')");
const [{ cmd }] = await peek("select cmd from cron.jobs where name='delete-old-admin-log'");
await peek(cmd);
ok("기록: 기간이 지난 것만 저절로 지워짐", (await rows()).length === n);
await peek("alter table private.admin_log rename to admin_log_");
ok("적지 못하면 페이지가 안 열림", (await call(8, "/admin")).status === 503 && (await call(8, `/admin/photo/${P(8)}`)).status === 404);
const no1 = await job("email", { id: U(1) }), no2 = await job("hide", { kind: "photo", id: P(0), why: "x" });
ok("적지 못하면 보지도 가리지도 못함", !no1.ok && no1.d === undefined && !no2.ok && (await peek(`select hidden_at is null h from photos where id='${P(0)}'`))[0].h);
await peek("alter table private.admin_log_ rename to admin_log");
await peek("select ops.drop_admin('철호')");
ok("기록: 관리자에서 뺀 것도 적힘", (await rows()).slice(-1).every((r) => r.act === "admin_off" && r.u === U(8)));
ok("관리자에서 빼면 바로 막힘", (await call(8, "/admin")).status === 404);
await peek("select ops.make_admin('철호')");
console.log(bad ? `${bad}개가 걸렸어요.` : "모두 통과했어요.");
process.exit(bad ? 1 : 0);
