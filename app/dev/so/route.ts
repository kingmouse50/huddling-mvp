import type { NextRequest } from "next/server";
import { shell } from "@/lib/so/page";
import type { SoData } from "@/lib/so/state";

// 만드는 동안에만 열리는 확인용 주소예요. 로그인하지 않고 지어낸 자료로 화면을 봐요.
// /dev/so?s=out|name|tut|home&k=first|up|done|ready|past|month|month4|notice|wait&i=ok|used|...
// 배포한 주소에서는 "없는 주소"로 답해요.
const pic = (c: string, t: string) =>
  "data:image/svg+xml," +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="896"><rect width="720" height="896" fill="${c}"/><circle cx="360" cy="380" r="180" fill="#fff" opacity=".6"/><text x="360" y="410" font-size="80" text-anchor="middle" fill="#2A294F">${t}</text></svg>`);

function data(k: string, now: number): SoData {
  const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
  const up = { m: "1월", w: 1, n: 5, t: "크리스마스 풍경", p: 80, id: 14, at: now + (k === "nine" ? 25e3 : 2 * 864e5) };
  const nx = { m: "1월", w: 2, n: 5, t: "겨울 하늘", p: 60, id: 15, at: now + 7 * 864e5 };
  const my = { id: id(1), src: pic("#F7C9D4", "나"), t: "우리 집 트리", r: [] as never[] };
  const fr: [string, string, string, string][] = [
    [pic("#BFE3C8", "보리"), "보리", "동네 카페 창가", id(2)],
    [pic("#FBE3A8", "여름"), "여름비", "눈사람 만들었어요", id(3)],
  ];
  const re = fr.map(() => ({ s: 0, c: "" }));
  // 첫 주제는 1/3(일)까지라 1월 1주차예요(12/25 금)
  const rest = [{ w: 2 }, { w: 3 }, { w: 4 }, { w: 5 }];
  const base: SoData = {
    ts: now,
    nick: "달토끼",
    kn: "",
    nl: "",
    kl: "",
    st: 100,
    own: [],
    wear: { hd: "hd_scf", sc: "blue", fr: "0", bb: "0", yd: "", pf: "k", rg: "wy" },
    fl: [
      { id: id(11), n: "보리", kn: "민서", pf: "k", rg: "ws", hd: "hd_scf", fr: "0", bb: "0", at: now - 3 * 36e5 },
      { id: id(12), n: "여름비", kn: "", pf: "m", rg: "ws", hd: "hd_scf", fr: "0", bb: "0", at: now - 2 * 864e5 },
    ],
    inv: [{ code: "ABC123", d: "1/1(금)" }],
    no: { rm: 1, d: 4, t: 3 },
    mo: [{ t: "1월", c: [{ w: 1, id: 14, t: up.t, seed: 80, my: [], fr: [], re: [] }, ...rest] }],
    last: "",
    lq: "",
    last_id: "",
    phase: "up",
    topic: up.t,
    seed: 80,
    cur: up,
    ph: null,
    nx: null,
    gm: { m: "2월", n: 4 },
    ms: [],
    solo: 2,
    notices: [],
  };
  if (k === "first") return { ...base, st: 0, fl: [], inv: [] };
  if (k === "wait") return { ...base, phase: "wait", topic: "", seed: 14, cur: { ...up, t: "", p: 14, id: 0, at: 0 }, mo: [{ t: "1월", c: [{ w: 1, t: "", seed: 14, my: [], fr: [], re: [] }, ...rest] }] };
  if (k === "done") return { ...base, ph: { id: my.id, src: my.src, t: my.t }, mo: [{ t: "1월", c: [{ ...base.mo[0].c[0], my: [my] }, ...rest] }] };
  if (k === "ready" || k === "solo" || k === "none")
    return {
      ...base,
      phase: "ready",
      cur: { ...up, at: now - 6e4 },
      nx,
      ph: k === "none" ? null : { id: my.id, src: my.src, t: my.t },
      solo: k === "ready" ? 0 : k === "solo" ? 1 : 2,
      mo: [{ t: "1월", c: [{ ...base.mo[0].c[0], my: k === "none" ? [] : [my], fr: k === "ready" ? fr : [], re: k === "ready" ? re : [] }, ...rest] }],
    };
  if (k === "notice") return { ...base, notices: [{ id: 7, t: "사진을 지웠어요", b: "“눈사람” 사진을 약관에 따라 지웠어요. 이유: 다른 사람의 얼굴이 허락 없이 나왔어요." }, { id: 8, t: "점검 안내", b: "1/2(토) 새벽 2시부터 10분 동안 쉬어요." }] };
  // 1월의 마지막 행성이 태어난 날. month는 다섯 주를 모두, month4는 네 주를 올린 달
  if (k === "month" || k === "month4") {
    const t = ["겨울 하늘", "따뜻한 음료", "창밖 풍경", "나의 책상", "저녁 산책"];
    const p = [60, 43, 12, 20, 31];
    const r = [{ n: "보리", s: 1, c: "예뻐요", p: "k:hd_flw", a: "", id: id(21), at: now - 5 * 36e5 }, { n: "여름비", s: 5, c: "", p: "m:hd_gl", a: "", id: "", at: now - 864e5 }];
    const c = t.map((q, i) => ({ w: i + 1, id: 15 + i, t: q, ...(i < 4 ? { p: p[i] } : { seed: p[i] }), my: k === "month4" && i === 2 ? [] : [{ id: id(30 + i), src: pic("#F7C9D4", String(i + 1)), t: q, r: i < 4 ? r : [] }], fr, re }));
    const cur = { m: "1월", w: 5, n: 5, t: t[4], p: p[4], id: 19, at: now - 6e4 };
    return {
      ...base,
      phase: "ready",
      topic: cur.t,
      seed: cur.p,
      cur,
      nx: { m: "2월", w: 1, n: 4, t: "하얀 것", p: 13, id: 20, at: now + 7 * 864e5 },
      gm: { m: "2월", n: 4 },
      last: "0_3",
      lq: "0_3",
      last_id: "18",
      solo: 0,
      ph: { id: id(34), src: pic("#F7C9D4", "5"), t: t[4] },
      mo: [{ t: "1월", c }, { t: "12월", c: [{ w: 4, id: 14, t: up.t, p: 80, my: [my], fr, re }] }],
    };
  }
  if (k === "past") {
    const r = [{ n: "보리", s: 1, c: "트리가 정말 커요", p: "k:hd_flw", a: "", id: id(21), at: now - 5 * 36e5 }, { n: "여름비", s: 5, c: "", p: "m:hd_gl", a: "", id: "", at: now - 864e5 }];
    return {
      ...base,
      phase: "up",
      topic: nx.t,
      seed: 60,
      cur: nx,
      last: "0_0",
      lq: "0_0",
      last_id: "14",
      mo: [
        { t: "1월", c: [{ w: 1, id: 14, t: up.t, p: 80, my: [{ ...my, r }], fr, re: [{ s: 2, c: "" }, { s: 0, c: "귀여워요" }] }, { w: 2, id: 15, t: nx.t, seed: 60, my: [], fr: [], re: [] }, ...rest.slice(1)] },
      ],
      ms: [],
    };
  }
  return base;
}

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  if (process.env.NODE_ENV !== "development") return new Response("없는 주소예요.", { status: 404 });
  const s = q.get("s") ?? "home";
  const k = q.get("k") ?? "up";
  const i = q.get("i");
  const now = Date.now();
  const d = s === "out" || s === "name" ? null : data(k, now);
  const after = k === "nine" ? data("ready", now) : k === "first" ? data("first", now) : d ?? data("first", now);
  // 서버 대신 답해 주는 자리. 부른 것은 window.LOG에 남아요
  const mock = `<script>window.LOG=[];(function(){var ST=${JSON.stringify(after).replace(/</g, "\\u003c")},n=100;window.SO_CALL=function(u,o){var b=o&&typeof o.body=='string'?JSON.parse(o.body):null,k=b?b.k:u.indexOf('photo')>0?'photo':'state',v=b?b.v:o&&o.body?Object.fromEntries([].slice.call(o.body.entries()).map(function(e){return[e[0],e[1].size||e[1]]})):{};LOG.push([k,v]);return new Promise(function(ok){setTimeout(function(){if(window.BAD&&(window.BAD===1||window.BAD===k))return ok({ok:false,e:window.BADE||'fail'});if(k=='start'){ST.nick=v.nick;ST.kn=v.known||''}if(k=='nick'){ST.nick=v.v;ST.nl='1/8(금)'}if(k=='known'){if(ST.kn&&!ST.kl)ST.kl='1/8(금)';ST.kn=v.v}ok(k=='state'?{ok:true,s:'home',d:Object.assign(ST,{ts:Date.now()})}:k=='invite'?{ok:true,code:'NEW'+(n++),d:'1/1(금)'}:k=='photo'?{ok:true,id:'00000000-0000-4000-8000-'+('000000000'+n++).slice(-12).padStart(12,'0')}:k=='buy'?{ok:true,st:window.ST_||0}:{ok:true})},window.SLOW||180)})}})()</script>`;
  return shell({ s, nick: d?.nick ?? "", d, inv: i ? { code: "ABC123", by: i === "ok" || i === "me" || i === "fr" ? "보리" : "", st: i } : undefined, e: q.has("e") ? 1 : 0 }, mock);
}
