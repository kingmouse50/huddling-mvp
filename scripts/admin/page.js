// 관리자 페이지의 움직임. window.AD = { me, home, im } 을 받아요(lib/admin/page.ts)
// 사람들이 쓴 글은 h`…`로만 넣어요. h가 넣는 값의 <, >, &, 따옴표를 모두 글자로 바꿔서, 글이 코드로 움직이지 못해요
"use strict";
const { me, im } = window.AD;
let D = window.AD.home;
delete window.AD;

class H { constructor(s) { this.s = s; } }
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const out = (v) => (v == null || v === false ? "" : v instanceof H ? v.s : Array.isArray(v) ? v.map(out).join("") : String(v).replace(/[&<>"']/g, (c) => ESC[c]));
const h = (s, ...v) => new H(s.reduce((a, x, i) => a + x + (i < v.length ? out(v[i]) : ""), ""));
const $ = (q, e = document) => e.querySelector(q);
const $$ = (q, e = document) => [...e.querySelectorAll(q)];
// 이미 받은 사진은 다시 그릴 때 그대로 옮겨서 깜박이지 않게 해요
const put = (e, x) => {
  const old = new Map($$("img", e).filter((i) => i.complete && i.src.startsWith(location.origin)).map((i) => [i.src, i]));
  e.innerHTML = out(x);
  if (old.size) for (const i of $$("img", e)) {
    const o = old.get(i.src);
    if (!o) continue;
    old.delete(i.src);
    i.replaceWith(o);
    if (!o.naturalWidth) o.closest(".ph")?.classList.add("x");
  }
};

const ICON = {
  u: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/>',
  p: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M4 18l5-4 3 2 4-4 5 5"/>',
  l: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
  out: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 8l-4 4 4 4M6 12h9"/>',
  find: '<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>',
  down: '<path d="M7 10l5 5 5-5"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  more: '<circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
};
const icon = (k, c = "") => new H(`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`);
const NEXT = icon("next", "ch");

// 날짜: 모두 한국 시간
const pad = (n) => String(n).padStart(2, "0");
const kst = (t) => {
  const d = new Date(Date.parse(t) + 9 * 36e5);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), w: "일월화수목금토"[d.getUTCDay()], h: d.getUTCHours(), i: d.getUTCMinutes() };
};
const md = (t) => { const k = kst(t); return `${k.m}월 ${k.d}일`; };
const mdw = (t) => `${md(t)}(${kst(t).w})`;
const hm = (t) => { const k = kst(t); return `${pad(k.h)}:${pad(k.i)}`; };
// 몇 년 몇 월 몇 주차: 앱과 같은 방법으로, 행성이 공개되는 일요일이 그 달의 몇 번째인지 세요
const week = (t) => { const k = kst(t); return `${k.y}년 ${k.m}월 ${Math.ceil(k.d / 7)}주차`; };
const hour = (t) => { const k = kst(t), n = k.h % 12 || 12; return `${k.h < 6 ? "새벽" : k.h < 12 ? "오전" : k.h < 18 ? "오후" : "밤"} ${n}시${k.i ? ` ${k.i}분` : ""}`; };
const open = (w) => Date.parse(w.at) <= Date.now();
const opens = (w) => `${mdw(w.at)} ${hour(w.at)}에 ${open(w) ? "공개됐어요" : "공개돼요"}`;
const day30 = (t) => mdw(new Date(Date.parse(t) + 30 * 864e5).toISOString());

const ANIMAL = { "animal-mouse": ["m", "#D8DAEF"], "animal-cheese-cat": ["c", "#FEEED0"] };
const LOGIN = { kakao: "카카오", google: "구글", email: "이메일" };
const user = (id) => D.users.find((u) => u.id === id);
const photo = (id) => D.photos.find((p) => p.id === id);
const weekOf = (p) => D.weeks.find((w) => w.id === p.w) ?? { t: "", at: p.at };
const name = (u) => (u ? u.n ?? "닉네임 정하기 전" : "탈퇴한 사람");
const face = (u, s) => {
  if (!u || u.n == null) return h`<i class="nf" style="width:${s}px;height:${s}px">${icon("u")}</i>`;
  const [k, c] = ANIMAL[u.a] ?? ["k", "#CFE6FA"];
  return h`<i class="fc" style="width:${s}px;height:${s}px;background:${c}"><img src="${im[k]}" alt="" style="width:${s * 1.6}px;margin:${-s * 0.49}px 0 0 ${-s * 0.31}px"></i>`;
};
const BASE = location.pathname.replace(/\/$/, "");
const pic = (p, big) => h`<img src="${BASE}/photo/${p.id}" alt="${p.t}" ${big ? "" : new H('loading="lazy"')} decoding="async">`;
const wide = matchMedia("(min-width:1080px)");

/* ── 서버에 묻기 ── */
const WHY = { no_reason: "이유를 적어 주세요.", not_found: "이미 지워졌어요.", is_admin: "관리자 계정은 여기에서 지울 수 없어요." };
async function ask(k, v = {}) {
  let r;
  try {
    r = await fetch(BASE, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ k, v }) });
  } catch {
    return { ok: false, say: "인터넷 연결을 확인해 주세요." };
  }
  const j = await r.json().catch(() => null);
  if (!j) return { ok: false, say: "로그인이 풀렸어요. 소우주에 다시 로그인해 주세요." };
  return j.ok ? j : { ok: false, e: j.e, say: WHY[j.e] ?? "하지 못했어요. 잠시 뒤에 다시 해 주세요." };
}
// 한 번 받은 것은 새로 고칠 때까지 다시 묻지 않아요
let KEEP = new Map();
const got = (k, id, then) => {
  const key = k + id;
  const x = KEEP.get(key);
  if (x) return x;
  KEEP.set(key, { wait: 1 });
  const now = KEEP;
  ask(k, { id }).then((r) => { now.set(key, r.ok ? r.d : { bad: r.say }); if (now === KEEP) then(); });
  return { wait: 1 };
};
async function again() {
  const r = await ask("home");
  if (r.ok) { D = r.d; KEEP = new Map(); }
}

/* ── 어디를 보고 있는지: #u/사람/더보기, #p/사진, #l/접속 기록 ── */
const now = () => { const [t, id, m] = location.hash.slice(1).split("/"); return { t: t === "p" || t === "l" ? t : "u", id: id || "", m: m || "" }; };
const go = (hash, swap) => {
  const d = history.state?.d ?? 0;
  if (swap) history.replaceState({ d }, "", hash);
  else history.pushState({ d: d + 1 }, "", hash);
  draw();
};
const back = () => {
  if (history.state?.d) return history.back();
  const n = now();
  go(n.m ? `#${n.t}/${n.id}` : `#${n.t}`, true);
};

const F = { q: "", w: "", hid: false };
const key = (s) => String(s ?? "").normalize("NFKC").toLowerCase().replace(/\s+/g, "");
const count = (id) => D.photos.filter((p) => p.u === id).length;
const inWeek = () => D.photos.filter((p) => !F.w || String(p.w) === F.w);
const people = () => D.users.filter((u) => !F.q || key(u.n).includes(key(F.q)));

/* ── 왼쪽 목록 ── */
function users() {
  const L = people();
  return h`<div class="card"><div class="tr h"><span>닉네임</span><span>로그인</span><span>들어온 날</span><span class="c">사진</span><span class="c">친구</span></div>
${L.map((u) => { const c = count(u.id); return h`<button class="tr" data-go="#u/${u.id}" data-id="${u.id}"><span class="n ${u.n == null ? "no" : ""}">${face(u, 40)}<p class="el">${name(u)}<small>사진 ${c}, 친구 ${u.f}</small></p></span><span class="pc">${LOGIN[u.by] ?? u.by}</span><span class="d">${md(u.at)}</span><span class="c pc">${c}</span><span class="c pc">${u.f}</span></button>`; })}
${L.length ? "" : h`<p class="em big">찾는 닉네임이 없어요.</p>`}</div>`;
}
const cell = (p) => h`<button class="ce" data-go="#p/${p.id}" data-id="${p.id}"><span class="ph">${pic(p)}${p.h ? h`<span class="bg o">가림</span>` : ""}</span><span class="cp">${face(user(p.u), 24)}<span class="el">${name(user(p.u))}</span><em>${md(p.at)}</em></span><span class="ct" style="display:block">${p.t}</span></button>`;
function photos() {
  const L = inWeek().filter((p) => !F.hid || p.h);
  if (F.hid && !L.length) return h`<p class="em big">가린 사진이 없어요.</p>`;
  return D.weeks.filter((w) => !F.w || String(w.id) === F.w).map((w) => {
    const g = L.filter((p) => p.w === w.id);
    if (F.hid && !g.length) return "";
    return h`<section><div class="wk"><h2>${week(w.at)}</h2><b>${w.t}</b><em>${opens(w)}</em></div>${g.length ? h`<div class="gr">${g.map(cell)}</div>` : h`<p class="em">아직 올라온 사진이 없어요.</p>`}</section>`;
  });
}
/* ── 접속 기록 ── */
// 서버는 한 일을 한 줄씩 줘요. 같은 사람이 같은 곳에서 30분 안에 이어서 한 것을 한 번 들어온 것으로 묶어요
let LOG = { rows: [], older: false, wait: false, bad: "" };
async function logs(before) {
  const L = LOG;
  L.wait = true;
  const r = await ask("log", before ? { before } : {});
  if (L !== LOG) return;
  L.wait = false;
  if (r.ok) { L.rows.push(...r.d); L.older = r.d.length === 500; } else if (before) toast(r.say); else L.bad = r.say;
  if (now().t === "l") { list(); pane(); }
}
function visits() {
  const last = new Map(), all = [];
  for (const r of [...LOG.rows].reverse()) {
    const k = r.a + "/" + r.ip;
    let v = last.get(k);
    if (!v || Date.parse(r.at) - Date.parse(v.rows.at(-1).at) > 18e5) { v = { id: String(r.i), a: r.a, ip: r.ip, at: r.at, rows: [] }; last.set(k, v); all.push(v); }
    v.rows.push(r);
  }
  return all.reverse();
}
const visit = (id) => visits().find((v) => v.rows.some((r) => String(r.i) === id));
const admin = (v) => (v.a ? name(user(v.a)) : "SQL Editor");
const whose = (id) => { const u = user(id); return !u ? "탈퇴한 사람" : u.n == null ? "닉네임 정하기 전인 사람" : `${u.n} 님`; };
const KIND = { "사진": "사진을", "친구에게 쓴 글": "글을", "답글": "답글을" };
const DID = {
  home: () => "유저와 사진 목록을 봤어요",
  user: (r) => `${whose(r.u)}의 정보를 봤어요`,
  email: (r) => `${whose(r.u)}의 이메일을 봤어요`,
  photo: (r) => `${whose(r.u)}의 사진과 받은 글을 봤어요`,
  file: (r) => `사진 ${r.n.size}장을 열었어요`,
  log: () => "접속 기록을 봤어요",
  leftovers: (r) => `${whose(r.u)}의 계정을 지우기 전에 살펴봤어요`,
  hide: (r) => `${whose(r.u)}의 ${KIND[r.w]} 가렸어요`,
  show: (r) => `${whose(r.u)}의 ${KIND[r.w]} 다시 보이게 했어요`,
  remove: (r) => `${whose(r.u)}의 ${KIND[r.w]} 지웠어요`,
  leave: (r) => `${whose(r.u)}의 계정을 지웠어요`,
  admin_on: (r) => `${whose(r.u)}을 관리자로 적었어요`,
  admin_off: (r) => `${whose(r.u)}을 관리자에서 뺐어요`,
};
const SEE = ["home", "user", "email", "photo", "log", "leftovers"];
// 한 번 들어온 동안 같은 것을 여러 번 본 것은 한 줄로, 연 사진은 모두 한 줄로 묶어요. 바꾼 것은 하나도 묶지 않아요
const acts = (v) => {
  const m = new Map();
  for (const r of v.rows) {
    const k = r.k === "file" ? "file" : SEE.includes(r.k) ? `${r.k}/${r.u}/${r.p}` : r.i;
    if (!m.has(k)) m.set(k, { ...r, n: new Set(), by: new Set() });
    if (r.k === "file") { m.get(k).n.add(r.p); m.get(k).by.add(r.u); }
  }
  return [...m.values()];
};
const names = (by) => { const a = [...new Set([...by].map((id) => name(user(id))))]; return a.slice(0, 3).join(", ") + (a.length > 3 ? ` 외 ${a.length - 3}명` : ""); };
function records() {
  if (LOG.bad) return h`<p class="em big">${LOG.bad}</p>`;
  return h`<div class="card"><div class="tr lo h"><span>들어온 때</span><span>관리자</span><span>접속한 곳</span><span class="c">한 일</span></div>
${visits().map((v) => h`<button class="tr lo" data-go="#l/${v.id}" data-id="${v.id}"><span class="n"><p class="el">${mdw(v.at)} ${hm(v.at)}<small>${admin(v)}${v.ip ? `, ${v.ip}` : ""}</small></p></span><span class="pc el">${admin(v)}</span><span class="pc el">${v.ip}</span><span class="c d">${acts(v).length}건</span></button>`)}
${LOG.older ? h`<div class="od"><button class="btn g" data-older ${LOG.wait ? "disabled" : ""}>더 보기</button></div>` : ""}</div>`;
}
const oneVisit = (v) => ({
  body: h`<h2 style="margin-bottom:8px">${kst(v.at).y}년 ${mdw(v.at)} ${hm(v.at)}</h2>${kv("관리자", admin(v))}${v.a ? kv("접속한 곳", v.ip ?? "알 수 없음", !v.ip) : ""}<div class="hr"></div>${acts(v).map((r) => h`<div class="lg"><span>${hm(r.at)}</span><p>${DID[r.k]?.(r) ?? r.k}${r.k === "file" ? h`<small>${names(r.by)}</small>` : ""}</p></div>`)}`,
});

const heads = {
  l: () => h`<h1>접속 기록</h1>`,
  u: () => h`<h1>유저</h1><div class="sp"></div><label class="sf">${icon("find")}<input type="search" id="q" placeholder="닉네임으로 찾기" aria-label="닉네임으로 찾기" autocomplete="off" value="${F.q}"></label>`,
  p: () => h`<h1>사진</h1><div class="dd"><select id="w" aria-label="주차 고르기"><option value="">모든 주차</option>${D.weeks.map((w) => h`<option value="${w.id}" ${String(w.id) === F.w ? "selected" : ""}>${week(w.at)}</option>`)}</select>${icon("down")}</div><div class="sp"></div><div class="sg"><button data-hid="" class="${F.hid ? "" : "on"}" aria-pressed="${!F.hid}">전체 ${inWeek().length}</button><button data-hid="1" class="${F.hid ? "on" : ""}" aria-pressed="${F.hid}">가린 것 ${inWeek().filter((p) => p.h).length}</button></div>`,
};

/* ── 오른쪽 한 장 ── */
const kv = (a, b, no) => h`<div class="kv"><span>${a}</span><b class="${no ? "no" : ""}">${b}</b></div>`;
const load = (x) => (x.bad ? h`<p class="em">${x.bad}</p>` : "");
function onePerson(u, more) {
  const x = got("user", u.id, pane);
  if (more) return { back: 1, body: h`<button class="back" data-back>${icon("back")}${name(u)}</button>${more === "f" ? friends(x) : wrote(x)}` };
  const mine = D.photos.filter((p) => p.u === u.id);
  const mail = KEEP.get("email" + u.id);
  return {
    body: h`<div class="who">${face(u, 72)}<h2>${name(u)}</h2></div>
${u.n == null ? "" : x.wait || x.bad ? kv("친구들이 아는 이름", "") : kv("친구들이 아는 이름", x.kn ?? "안 적음", x.kn == null)}
${kv("로그인", LOGIN[u.by] ?? u.by)}
${kv("이메일", mail && !mail.wait && !mail.bad ? mail.v ?? "없음" : h`<button data-mail="${u.id}" ${mail?.wait ? "disabled" : ""}>보기</button>`)}
${kv("들어온 날", `${kst(u.at).y}년 ${mdw(u.at)}`)}
${u.n == null ? "" : kv("스타", x.wait || x.bad ? "" : Number(x.st).toLocaleString("ko-KR"))}${load(x)}
${u.n == null ? "" : h`<div class="hr"></div><div class="tt">올린 사진</div>
${mine.length ? mine.map((p) => { const w = weekOf(p); return h`<button class="mp" data-go="#p/${p.id}"><span class="ph">${pic(p)}</span><p><b>${week(w.at)}</b><small>${w.t}</small></p>${p.h ? h`<span class="bg o">가림</span>` : open(w) ? "" : h`<span class="bg">공개 전</span>`}${NEXT}</button>`; }) : h`<p class="em" style="padding:4px 0">올린 사진이 없어요.</p>`}
<div class="hr"></div><button class="go" data-go="#u/${u.id}/w">친구에게 남긴 글과 이모지<b></b>${NEXT}</button><button class="go" data-go="#u/${u.id}/f">친구<b>${u.f}</b>${NEXT}</button>`}`,
    foot: u.id === me ? "" : h`<button class="btn r" data-leave="${u.id}">계정 지우기</button>`,
  };
}
const friends = (x) => h`<h2 style="margin-bottom:8px">친구</h2>${load(x)}${x.wait || x.bad ? "" : x.fr.length ? x.fr.map((id) => h`<button class="mp" data-go="#u/${id}">${face(user(id), 40)}<p class="el"><b class="el">${name(user(id))}</b></p>${NEXT}</button>`) : h`<p class="em">아직 친구가 없어요.</p>`}`;
// 이모지와 한마디는 사진 한 장에 하나씩이라 한 줄로 묶고, 답글은 따로 보여 줘요
const said = (x) => {
  const m = new Map();
  for (const s of x.s) m.set(s.p, { p: s.p, k: s.k, at: s.at });
  for (const c of x.c) m.set(c.p, { ...m.get(c.p), p: c.p, b: c.b, h: c.h, at: c.at });
  return [...m.values(), ...x.r.map((r) => ({ p: r.p, b: r.b, h: r.h, at: r.at, to: r.to }))].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
};
const wrote = (x) => h`<h2 style="margin-bottom:8px">친구에게 남긴 글과 이모지</h2>${load(x)}${x.wait || x.bad ? "" : said(x).length ? said(x).map((r) => {
  const p = photo(r.p);
  return h`<button class="mp" data-go="#p/${r.p}"><span class="ph">${p ? pic(p) : ""}</span><p><b>${r.to ? `${name(user(r.to))} 님에게 답글` : `${name(user(p?.u))} 님의 사진`}</b><small>${r.b ?? md(r.at)}</small></p>${r.h ? h`<span class="bg o">가림</span>` : ""}${r.k ? h`<img src="${im["e" + r.k]}" alt="이모지">` : ""}</button>`;
}) : h`<p class="em">아직 남긴 것이 없어요.</p>`}`;

const more = (kind, id, by, b, hid) => h`<button class="mo" data-word="${JSON.stringify({ kind, id, by, b, hid: !!hid })}" aria-label="${name(user(by))} 님의 글 더보기">${icon("more")}</button>`;
const tag = (v) => (v ? h`<span class="bg o">가림</span>` : "");
function onePhoto(p) {
  const w = weekOf(p), u = user(p.u), x = got("photo", p.id, pane);
  let rows = "";
  if (!x.wait && !x.bad) {
    const by = new Map();
    for (const s of x.s) by.set(s.u, { u: s.u, k: s.k });
    for (const c of x.c) by.set(c.u, { ...by.get(c.u), u: c.u, c });
    rows = [...by.values()].map((g) => h`<div class="gt">${face(user(g.u), 32)}<p><b>${name(user(g.u))}${tag(g.c?.h)}</b>${g.c?.b}</p>${g.k ? h`<img src="${im["e" + g.k]}" alt="이모지">` : ""}${g.c ? more("comment", g.c.id, g.u, g.c.b, g.c.h) : ""}</div>${g.c?.r ? h`<div class="gt re"><p><b>${name(user(g.c.r.u))}</b>${g.c.r.b}${tag(g.c.r.h)}</p>${more("reply", g.c.id, g.c.r.u, g.c.r.b, g.c.r.h)}</div>` : ""}`);
  }
  return {
    body: h`<div class="ph">${pic(p, 1)}</div>${p.h ? h`<p class="hn">가려 뒀어요. ${day30(p.h)}에 저절로 다시 보여요.</p>` : ""}
<h2 style="margin-top:14px">${week(w.at)}</h2><div class="sub">${w.t}</div>
<button class="pw" data-go="#u/${p.u}">${face(u, 32)}<b class="el">${name(u)}</b><em>${mdw(p.at)} ${hm(p.at)}에 올림</em></button><p style="margin-top:4px">${p.t}</p>${load(x)}
${rows.length ? h`<div class="hr"></div>${rows}` : ""}`,
    foot: h`<button class="btn g" data-do="${p.h ? "show" : "hide"}" data-kind="photo" data-id="${p.id}">${p.h ? "다시 보이게 하기" : "가리기"}</button><button class="btn r" data-do="remove" data-kind="photo" data-id="${p.id}">지우기</button>`,
  };
}

/* ── 그리기 ── */
const LIST = $("#ls"), PANE = $("#pane"), TOP = $("#top");
const at = { u: 0, p: 0, l: 0 };
let shown = "", was = "";
function nav() {
  const t = now().t, M = [["u", "유저", D.users.length], ["p", "사진", D.photos.length], ["l", "접속 기록"]];
  put($("#side"), h`<div class="logo"><img src="${im.logo}" alt="">소우주 관리자</div>${M.map((m) => h`<button class="mn ${m[0] === t ? "on" : ""}" data-tab="${m[0]}" ${m[0] === t ? new H('aria-current="page"') : ""}>${icon(m[0])}${m[1]}${m[2] == null ? "" : h`<b>${m[2]}</b>`}</button>`)}<button class="mn out" data-out>${icon("out")}로그아웃</button>`);
  put($("#tb"), h`${M.map((m) => h`<button class="${m[0] === t ? "on" : ""}" data-tab="${m[0]}" ${m[0] === t ? new H('aria-current="page"') : ""}>${icon(m[0])}${m[1]}</button>`)}`);
}
function list() { put(LIST, h`${{ u: users, p: photos, l: records }[now().t]()}`); mark(); }
// 넓은 화면에서는 오른쪽이 비지 않게 맨 위의 것을 보여 줘요
const chosen = () => { const n = now(); if (n.t === "l") return (n.id ? visit(n.id) : wide.matches && visits()[0])?.id ?? n.id; return n.id || (wide.matches ? (n.t === "p" ? inWeek().filter((p) => !F.hid || p.h)[0]?.id : people()[0]?.id) ?? "" : ""); };
const mark = () => { const id = chosen(); for (const e of $$("[data-id]", LIST)) { e.classList.toggle("on", e.dataset.id === id); if (e.dataset.id === id) e.setAttribute("aria-current", "true"); else e.removeAttribute("aria-current"); } };
function pane() {
  const n = now(), id = chosen(), x = id && { u: user, p: photo, l: visit }[n.t](id);
  document.body.classList.toggle("det", !!n.id);
  const v = x ? { u: () => onePerson(x, n.m), p: () => onePhoto(x), l: () => oneVisit(x) }[n.t]() : { body: n.id && !(n.t === "l" && LOG.wait) ? h`<p class="em big">${{ u: "지워진 계정이에요.", p: "지워진 사진이에요.", l: "기록을 찾지 못했어요." }[n.t]}</p>` : "" };
  const me = `${n.t}/${id}/${n.m}`, top = me === was ? $(".pb", PANE)?.scrollTop ?? 0 : 0;
  put(PANE, h`<div class="bk"><button data-back aria-label="뒤로">${icon("back")}</button></div><div class="pb"><div class="pi">${v.body}</div></div>${v.foot ? h`<div class="pf">${v.foot}</div>` : ""}`);
  const b = $(".pb", PANE);
  b.scrollTop = top;
  // 아래에 더 있으면 버튼 위에 줄을 그어요
  $(".pf", PANE)?.classList.toggle("ln", b.scrollHeight > b.clientHeight);
  was = me;
}
function draw(fresh) {
  const n = now();
  if (n.t === "l" && shown !== "l") { LOG = { rows: [], older: false, wait: false, bad: "" }; logs(); }
  if (fresh || shown !== n.t) {
    if (shown) at[shown] = LIST.scrollTop;
    if (fresh !== "list") { const f = document.activeElement?.id; put(TOP, heads[n.t]()); if (f === "w") $("#w")?.focus(); }
    nav(); list();
    LIST.scrollTop = at[n.t];
    shown = n.t;
  } else mark();
  pane();
  if (wide.matches && n.id) $(".on[data-id]", LIST)?.scrollIntoView({ block: "nearest" });
}

/* ── 창 ── */
const DLG = $("#dlg");
let said_ = 0;
// 창이 열려 있어도 그 위에 보이게 popover로 띄워요
function toast(s) {
  const t = $("#toast");
  t.textContent = s;
  if (t.showPopover) { if (t.matches(":popover-open")) t.hidePopover(); t.showPopover(); }
  requestAnimationFrame(() => t.classList.add("on"));
  clearTimeout(said_);
  said_ = setTimeout(() => t.classList.remove("on"), 3200);
}
function dialog(x) { put(DLG, x); if (!DLG.open) DLG.showModal(); }
const WORD = { photo: "사진", comment: "글", reply: "글" };
const clean = (s) => s.replace(/\s+/g, " ").trim();
// 올린 사람이 받는 알림. 서버가 보내는 글(SQL의 ops.hide, ops.remove)과 똑같이 적어요
const news = (act, k, t, why) => (act === "hide"
  ? [`${WORD[k]}을 잠시 가렸어요`, `"${t}" ${WORD[k]}이 지금은 친구에게 보이지 않아요. 이유: ${why} 살펴보는 동안 최대 30일까지 가려 둬요.`]
  : [`${WORD[k]}을 지웠어요`, `"${t}" ${WORD[k]}을 약관에 따라 지웠어요. 이유: ${why} 맞지 않다고 생각하면 sowooju50@gmail.com으로 알려 주세요.`]);
const NOTE = { hide: { photo: "친구에게 보이지 않아요. 30일이 지나면 저절로 다시 보여요.", comment: "받은 친구에게 보이지 않아요. 30일이 지나면 저절로 다시 보여요." }, remove: { photo: "되돌릴 수 없어요. 이 사진에 달린 글과 이모지도 함께 지워져요.", comment: "되돌릴 수 없어요. 이 글에 달린 답글도 함께 지워져요.", reply: "되돌릴 수 없어요." } };
function reason(act, kind, id, by, t) {
  const v = act === "hide" ? "가리" : "지우", who = name(user(by));
  dialog(h`<form id="why"><h2>이 ${WORD[kind]}을 ${act === "hide" ? "가릴" : "지울"}까요?</h2><p class="s">${NOTE[act][kind] ?? NOTE[act].comment}</p><label class="lb" for="r">${v}는 이유</label><textarea class="tf" id="r" maxlength="100" placeholder="예: 다른 사람의 얼굴이 허락 없이 나왔어요."></textarea><div class="lb">${who} 님이 앱에서 받는 알림</div><div class="nt" id="nw"></div><div class="bs"><button type="button" class="btn g" data-close>닫기</button><button class="btn ${act === "hide" ? "" : "R"}" disabled>${v}기</button></div></form>`);
  const r = $("#r"), b = $("form .btn:last-child", DLG);
  const see = () => { const why = clean(r.value), [a, c] = news(act, kind, t, why || "…"); put($("#nw"), h`<b>${a}</b>${c}`); b.disabled = !why; };
  r.oninput = see; see(); r.focus();
  $("#why").onsubmit = async (e) => {
    e.preventDefault();
    const why = clean(r.value);
    if (!why || b.disabled) return;
    b.disabled = r.disabled = true;
    const x = await ask(act, { kind, id, why });
    if (!x.ok && x.e !== "not_found") { b.disabled = r.disabled = false; return toast(x.say); }
    await again();
    DLG.close();
    if (act === "remove" && kind === "photo") { const n = now(); if (n.t === "p" && n.id === id) go("#p", true); }
    draw(true);
    toast(!x.ok ? x.say : x.left ? "지웠어요. 사진 파일은 지우지 못해서 저장소에 남아 있어요." : `${act === "hide" ? "가렸" : "지웠"}어요. ${who} 님에게 앱에서 알렸어요.`);
  };
}
async function show(kind, id, b) {
  if (b) b.disabled = true;
  const x = await ask("show", { kind, id });
  if (x.ok) { await again(); if (DLG.open) DLG.close(); draw(true); toast("다시 보이게 했어요."); } else { if (b) b.disabled = false; toast(x.say); }
}
function word(w) {
  dialog(h`<button class="x0" data-close aria-label="닫기">${icon("x")}</button><h2 style="padding-right:40px">${name(user(w.by))} 님의 ${w.kind === "reply" ? "답글" : "글"}</h2><div class="nt" style="margin-top:16px;font-size:16px;line-height:24px">${w.b}</div><div class="bs"><button class="btn g" data-w="${w.hid ? "show" : "hide"}">${w.hid ? "다시 보이게 하기" : "가리기"}</button><button class="btn r" data-w="remove">지우기</button></div>`);
  for (const b of $$("[data-w]", DLG)) b.onclick = () => (b.dataset.w === "show" ? show(w.kind, w.id, b) : reason(b.dataset.w, w.kind, w.id, w.by, w.b));
}
function leave(u) {
  dialog(h`<h2>${u.n == null ? "이" : `${u.n} 님의`} 계정을 지울까요?</h2><p class="s">사진, 글, 이모지, 친구 관계, 스타가 모두 지워지고 되돌릴 수 없어요.</p><div class="bs"><button class="btn g" data-close>닫기</button><button class="btn R" id="lv">지우기</button></div>`);
  $("#lv").onclick = async (e) => {
    e.target.disabled = true;
    const x = await ask("leave", { id: u.id });
    if (!x.ok && x.e !== "not_found") { e.target.disabled = false; return toast(x.say); }
    await again();
    DLG.close();
    if (now().id === u.id) go("#u", true);
    draw(true);
    toast(x.ok ? "계정을 지웠어요." : x.say);
  };
}

/* ── 누르기 ── */
document.addEventListener("click", async (e) => {
  if (e.target === DLG) { const r = DLG.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) DLG.close(); return; }
  const b = e.target.closest("button");
  if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.go !== undefined) return location.hash === d.go ? undefined : go(d.go);
  if (d.tab) return now().t === d.tab && !now().id ? LIST.scrollTo({ top: 0 }) : go("#" + d.tab);
  if (d.back !== undefined) return back();
  if (d.close !== undefined) return DLG.close();
  if (d.hid !== undefined) { F.hid = !!d.hid; LIST.scrollTop = 0; if (now().id) go("#p", true); return draw(true); }
  if (d.mail) {
    b.disabled = true;
    const k = KEEP, r = await ask("email", { id: d.mail });
    if (r.ok) { k.set("email" + d.mail, { v: r.d }); return pane(); }
    b.disabled = false;
    return toast(r.say);
  }
  if (d.older !== undefined) { b.disabled = true; return logs(LOG.rows.at(-1).i); }
  if (d.word) return word(JSON.parse(d.word));
  if (d.do === "show") return show(d.kind, d.id, b);
  if (d.do) { const p = photo(d.id); return reason(d.do, d.kind, d.id, p.u, p.t); }
  if (d.leave) return leave(user(d.leave));
  if (d.out !== undefined) {
    b.disabled = true;
    const r = await fetch("/api/so", { method: "POST", headers: { "content-type": "application/json" }, body: '{"k":"logout"}' }).then((q) => q.json()).catch(() => null);
    if (r?.ok) return location.replace("/");
    b.disabled = false;
    toast("하지 못했어요. 잠시 뒤에 다시 해 주세요.");
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "q") { F.q = e.target.value; LIST.scrollTop = 0; if (now().id) history.replaceState(history.state, "", "#u"); draw("list"); }
  if (e.target.id === "w") { F.w = e.target.value; LIST.scrollTop = 0; if (now().id) history.replaceState(history.state, "", "#p"); draw(true); }
});
// 사진 파일이 없을 때(그림이 깨진 표시 대신 글로)
document.addEventListener("error", (e) => { if (e.target.tagName === "IMG") e.target.closest(".ph")?.classList.add("x"); }, true);
addEventListener("popstate", () => { if (DLG.open) DLG.close(); draw(); });
wide.addEventListener("change", () => draw(true));
// 자판이 올라와도 창이 보이는 곳의 가운데에 있게
const vv = window.visualViewport, fit = () => { const s = document.documentElement.style; s.setProperty("--vh", vv.height + "px"); s.setProperty("--vt", vv.offsetTop + "px"); };
if (vv) { vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); fit(); }
draw(true);
