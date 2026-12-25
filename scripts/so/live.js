// 확정된 홈 화면에 진짜 자료를 이어요. 화면 코드가 끝나고 시작하는 줄 바로 앞에서 돌아요.
// 자료의 모양은 lib/so/state.ts, 저장은 app/api/so에 있어요.
(() => {
  const P = parent.PRE_, D0_ = window.START?.d;
  // 안쪽에서 로그인 전(쓸 수 없는 초대장)일 때 쓰는 빈 자료
  const NONE = { ts: Date.now(), nick: "", st: 0, own: [], wear: { hd: "hd_scf", sc: "blue", fr: "0", bb: "0", yd: "", pf: "k", rg: "ws" }, fl: [], inv: [], no: { rm: 0, d: 5, t: 2 }, mo: [{ t: "12월", c: [] }], last: "", phase: "wait", topic: "", seed: 14, cur: { m: "12월", w: 1, t: "", p: 14, id: 0, at: 0 }, ph: null, nx: null, ms: [], gm: null, notices: [] };
  const PLAIN = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="100"><path fill="#D3ECFB" d="M0 0h80v100H0z"/></svg>');
  // 프로필 동물: 키토, 마스(생쥐), 키티(치즈 고양이). 더하면 여기와 lib/so/items.ts에
  const RIG = { k: "kito", m: "mouse", c: "cheese" };
  const { call, len, cut, safe } = P;
  let D = null, ID = {}, CODE = [], SIG = "", OFF = 0, LASTGET = 0, BEG = 0, WS = {}, NT = 0;
  const now = () => Date.now() + OFF;
  const store = { get: (k) => { try { return localStorage[k] || ""; } catch { return ""; } }, set: (k, v) => { try { v ? (localStorage[k] = v) : localStorage.removeItem(k); } catch {} } };
  // 공유하는 창을 그냥 닫아서 아직 아무에게도 보내지 않은 초대장
  const HOLD = { get: () => store.get("so_hold"), set: (v) => store.set("so_hold", v) };
  // 초대장에 적은 받는 사람. 보낸 사람만 알아보면 되니, 서버에 보내지 않고 이 기기에만 적어 둬요
  const WHO = {
    get: () => { try { return JSON.parse(store.get("so_iv")) || {}; } catch { return {}; } },
    set: (o) => store.set("so_iv", Object.keys(o).length ? JSON.stringify(o) : ""),
    put: (code, name) => {
      const o = WHO.get();
      name ? (o[code] = name) : delete o[code];
      WHO.set(o);
    },
  };
  // 홈의 작은 휴대폰(바탕화면에 넣기): 사진을 한 번이라도 올린 사람에게, 넣거나 미룰 때까지 보여요.
  // 예전에는 첫 사진을 올린 그 창에서만 떠서, 카카오톡에서 인터넷 앱으로 옮겨 다시 로그인하면 사라졌어요(12/25 금)
  // so_in: 이 브라우저에서 이미 넣었거나 미뤘어요 / so_add: 카카오톡의 "기본 브라우저로 열기"로 왔어요(shell.js)
  const insOn = (up) => (!P.app && !store.get("so_in") && (up || store.get("so_add")) ? 1 : 0);
  const insOff = () => {
    U.inst = 0;
    store.set("so_in", "1");
    store.set("so_add", "");
  };
  // 시안에 없던 문구예요. 저장하지 못했을 때는 어디서나 이것 하나만 써요
  const fail = (r) => r?.e !== "out" && toast("저장하지 못했어요", "", "잠시 뒤에 다시 해 주세요");
  const sig = (d) => JSON.stringify({ ...d, ts: 0 });

  // ── 별마당: 시안의 보기로 넣어 둔 이달의 선물은 빼고, 받은 것만 넣어요
  for (let i = IT.length; i--; ) if (IT[i].c === "yd") IT.splice(i, 1);
  // 이달의 선물은 받은 것만 마당에 나와요
  const gifts = () => {
    for (const m in GFT) {
      const g = GFT[m];
      if (D.own.includes(g.id) && !IT.some((q) => q.id === g.id)) IT.push({ id: g.id, c: "yd", n: g.t, p: 0, im: g.a });
    }
    // 특별한 주에 받은 것(산타 모자)은 액세서리 맨 앞에
    for (const g of Object.values(SPT)) if (D.own.includes(g.id) && !IT.some((q) => q.id === g.id)) IT.unshift({ id: g.id, c: "hd", n: g.n, p: 0, im: g.im });
  };
  for (const o of [PM, PV]) for (const q in o) delete o[q];
  MINE0.length = 0;
  A.ph8 = PLAIN;

  // ── 받은 자료를 화면이 쓰는 자리에 넣어요
  const soloOf = (c) => (pvF(c).length ? 0 : (c.my || []).length ? 1 : 2);
  // stage: 서버가 알려 준 지금 단계. 튜토리얼을 마친 500 스타가 날아가는 장면이 아직이면 받기 전 숫자로 두어요
  function put(d, hold, stage) {
    D = d;
    SIG = sig(d);
    gifts();
    OFF = d.ts - Date.now();
    FL = d.fl.map((f) => [f.n, f.pf, f.rg, f.hd]);
    ID = Object.fromEntries(d.fl.map((f) => [f.n, f.id]));
    KN_ = Object.fromEntries(d.fl.filter((f) => f.kn).map((f) => [f.n, f.kn]));
    Object.assign(U, { kn: d.kn, nl: d.nl, kl: d.kl });
    for (const o of [DF, DBB, parent.P3.who]) for (const q in o) delete o[q];
    for (const f of d.fl) {
      parent.P3.who[f.n] = RIG[f.pf] || "kito";
      if (f.fr !== "0") DF[f.n] = f.fr;
      if (f.bb !== "0") DBB[f.n] = f.bb;
    }
    parent.P3.who[d.nick] = RIG[d.wear.pf] || "kito";
    const inv = d.inv.filter((q) => q.code !== HOLD.get());
    INV = inv.map((q) => q.d);
    CODE = inv.map((q) => q.code);
    const who = WHO.get();
    IVN = inv.map((q) => who[q.code] || "");
    // 이미 받았거나 기한이 지난 초대장의 이름은 지워요
    if (d !== NONE) WHO.set(Object.fromEntries(Object.entries(who).filter(([c]) => d.inv.some((q) => q.code === c))));
    CUT.clear();
    const mo = JSON.parse(JSON.stringify(d.mo)), re = {};
    let shot = "";
    mo.forEach((m, i) =>
      m.c.forEach((c, j) => {
        if (!c.fr) return;
        c.solo = soloOf(c);
        c.im = c.fr[0]?.[0] || c.my[0]?.src || PLAIN;
        re[i + "_" + j] = c.re;
        if (c.my[0] && !shot) shot = c.my[0].src;
      }),
    );
    A.ph8 = shot || PLAIN;
    let seen = 1;
    try {
      seen = !d.last || localStorage.so_seen === d.last_id ? 1 : 0;
    } catch {}
    Object.assign(U, {
      st: Math.max(0, d.st - (TGW && stage === "home" ? TGIFT : 0)), lq: d.lq || d.last, nick: d.nick, own: new Set(["sc_blue", "fr0", "bb0", "pf_k", ...d.own]), wear: { ...d.wear }, mo, re, last: d.last, phase: hold ? "up" : d.phase, topic: d.topic, seed: d.seed, now: d.cur,
      n: d.ph ? 1 : 0, ph: d.ph ? [d.ph.src] : [], tx: d.ph ? [d.ph.t] : [], used: d.ph ? [-1] : [], pid: d.ph?.id || null, gw: d.ph ? 1 : 0, gift: 0, first: 0, deco: 1, ms: new Set(d.ms), seen, solo: 0, inst: insOn(d.ph || shot),
    });
    if (d.phase === "ready") U.solo = d.solo;
    WS = { ...d.wear };
    WQ = d.nx ? [d.nx] : [];
    Object.assign(ST_, { rm: d.no.rm, d: d.no.d, t: d.no.t });
    set("sp", { v: U.st });
    clock();
  }
  // 지금 화면을 그 자리에서 새 자료로 다시 놓아요
  function redraw() {
    mkTable();
    PI = -1;
    if (U.last && CE[U.last]) plSet(CE[U.last].p);
    home0();
    dress();
    relay();
  }
  const free = () => BEG && !FR.cur && !busy && !SH && !SY && !E.ts.tw.o && ["home", "tbl", "fr", "set", "yard"].includes(view) && !tr;
  let WAIT = 0;
  function whenFree(f) {
    const n = ++WAIT, t = () => (n !== WAIT ? 0 : free() ? f() : setTimeout(t, 900));
    t();
  }
  more_ = () => null;
  put(D0_ || NONE);
  home0();

  // ── 일요일 밤 9시: 서버의 시계로 맞춰요
  function clock() {
    clearTimeout(NT);
    const at = D.cur.at;
    if (at && U.phase !== "ready") NT = setTimeout(() => again(1), Math.min(2e9, Math.max(1500, at - now() + 1200)));
  }
  async function again(force) {
    if (P.guest || !BEG || (!force && Date.now() - LASTGET < 15000)) return;
    LASTGET = Date.now();
    const r = await P.state(), d = r?.d;
    if (!d) return force && setTimeout(() => again(1), 10000);
    // 공개 시각이 지났는데 아직 새 자료가 아니면 잠깐 뒤에 다시
    if (force && d.phase === "up" && d.cur.id === D.cur.id) return void (NT = setTimeout(() => again(1), 4000));
    if (d.phase === "ready" && U.phase === "up")
      return whenFree(() => {
        put(d, 1, r.s);
        redraw();
        const t = () => U.phase === "up" && (toReady() || setTimeout(t, 1500));
        t();
      });
    if (sig(d) === SIG) return;
    whenFree(() => {
      if (U.phase === "ready") return;
      put(d, 0, r.s);
      redraw();
      newsLook();
    });
  }
  window.BACK_ = () => {
    alarmLook();
    again();
  };

  // 씨앗이 행성이 되고, 다음 주 칸에 새 씨앗이 와요(시안의 mature에 진짜 자료를 넣은 것)
  window.MATURE_ = () => {
    const q = seedQ();
    if (!q) return;
    const [i, j] = q.split("_").map(Number), c = U.mo[i].c[j], nx = WQ.shift() || null, was = U.now;
    // 모인 사진이 없으면 행성이 태어나지 않아요
    c.solo = soloOf(c);
    const dry = c.solo === 2;
    if (dry) c.no = 1;
    else c.p = c.seed;
    delete c.seed;
    U.lq = q;
    const n = U.mo[i].c[j + 1];
    if (nx && nx.m !== U.mo[i].t) {
      U.mo.unshift({ t: nx.m, c: Array.from({ length: nx.n }, (_, z) => (z + 1 === nx.w ? { w: z + 1, t: nx.t, seed: nx.p, id: nx.id, my: [], fr: [], re: [] } : { w: z + 1 })) });
      U.lq = `${i + 1}_${j}`;
      const r = {};
      for (const a in U.re) r[a.replace(/^\d+/, (v) => +v + 1)] = U.re[a];
      U.re = r;
    } else if (n) Object.assign(n, { seed: nx ? nx.p : 14, t: nx ? nx.t : "", id: nx?.id, my: [], fr: [], re: [] });
    U.last = dry ? "" : U.lq;
    U.now = nx || { m: was.m, w: 0, t: "", p: 14, id: 0, at: 0 };
    D = { ...D, cur: U.now, last_id: dry ? "" : String(was.id) };
    mkTable();
    Object.assign(U, { n: 0, ph: [], tx: [], used: [], pid: null, gw: 0, solo: 0, seen: 0, topic: U.now.t, seed: U.now.p, phase: nx ? "up" : "wait" });
    home0();
    geo();
    clock();
    call("reveal", { id: was.id });
  };

  // 태어날 때 모이는 별은 그 주에 모인 사진 수만큼(여덟 개까지)
  const born = () => {
    const c = CE[seedQ()];
    return c ? [...(c.my || []).map((m) => m.src), ...pvF(c).map((f) => f[0])].slice(0, 8) : [];
  };
  const bornT = (n) => (n > 3 ? Math.max(2.7, 1.83 + BG[n - 1]) : n ? 2.1 + 0.28 * (n - 1) : 1.5);

  // ── 저장
  // 꾸미기와 프로필: 바뀐 것만 차례로
  let wt = 0, wq = Promise.resolve();
  function wear() {
    clearTimeout(wt);
    wt = setTimeout(() => {
      wq = wq.then(async () => {
        for (const k of Object.keys(WS)) {
          const v = U.wear[k];
          if (v === WS[k]) continue;
          const r = await call(k === "rg" ? "ring" : "wear", { k, v });
          if (r.ok) WS[k] = v;
          else {
            U.wear = { ...WS };
            dress();
            if (view === "yard") {
              yCards();
              stage(0.3, 1);
            }
            return fail(r);
          }
        }
      });
    }, 500);
  }
  {
    const p0 = pickI, b0 = buy, o0 = VW.yard.out;
    pickI = (i) => {
      p0(i);
      wear();
    };
    buy = async (q) => {
      if (busy) return;
      busy = 1;
      const r = await call("buy", { id: q.id });
      busy = 0;
      if (!r.ok) return fail(r);
      // 서버에서는 사자마자 쓴 것으로 적혀요. 별이 날아가는 동안 저장이 끼어들어 벗겨지지 않게 여기서도 바로 맞춰요
      WS[q.c] = U.wear[q.c] = val(q);
      b0(q);
      // 아직 안 연 행성의 스타는 태어나는 장면에서 쌓여요
      U.st = Math.max(0, r.st - (U.phase === "ready" ? EA.due() : 0));
    };
    VW.yard.out = function (...a) {
      o0.apply(this, a);
      wear();
    };
  }
  // 다른 휴대폰에서 먼저 이름을 바꿨을 때: 서버가 아는 날짜로 맞춰요
  const nameFail = async (r) => {
    if (r.e !== "wait") return fail(r);
    toast("아직 바꿀 수 없어요");
    const d = (await P.state())?.d;
    if (!d) return;
    for (const k of ["nick", "kn", "nl", "kl"]) U[k] = D[k] = d[k];
    P.nick = d.nick;
    parent.P3.who[U.nick] = RIG[U.wear.pf] || "kito";
    const b = Q("#s_me b");
    if (b) b.textContent = U.nick;
    nmDraw();
  };
  const nick = async (v, btn) => {
    btn.disabled = true;
    const r = await call("nick", { v });
    // 이미 있는 닉네임이면 시트를 닫지 않고 글 칸 아래에서 알려 줘요
    if (r.e === "taken" && btn.isConnected) {
      btn.disabled = false;
      return nkErr();
    }
    closeSheet();
    if (!r.ok) return nameFail(r);
    delete parent.P3.who[U.nick];
    U.nick = P.nick = D.nick = safe(v);
    parent.P3.who[U.nick] = RIG[U.wear.pf] || "kito";
    const b = Q("#s_me b");
    if (b) {
      b.textContent = U.nick;
      bump(b);
    }
    U.nl = D.nl = nlDay();
    nmDraw();
    toast("닉네임을 바꿨어요");
  };
  // 친구들이 아는 이름: 서버에서 된 다음에 바뀌어요. 비우면 지워져요
  knSave = async (v, btn) => {
    if (btn) btn.disabled = true;
    const r = await call("known", { v });
    if (!r.ok) {
      closeSheet();
      return nameFail(r);
    }
    if (U.kn && !U.kl) U.kl = D.kl = nlDay();
    U.kn = D.kn = safe(v);
    knDone();
  };
  // 친구 끊기와 신고: 서버에서 된 다음에 움직여요
  {
    const g0 = frGone;
    frGone = async function (n, t, s, why) {
      if (busy) return;
      busy = 1;
      const r = await call(why ? "report" : "unfriend", { id: ID[n], why });
      busy = 0;
      if (!r.ok) return fail(r);
      g0(n, t, s);
      on(0.5, () => {
        for (const m of U.mo) for (const c of m.c) if (c.fr) c.solo = soloOf(c);
        // 그 친구의 사진만 있던 행성은 볼 사진이 없어져서 같이 빠져요
        for (const m of U.mo) for (const c of m.c) if (c.p != null && c.solo === 2) {
          c.no = 1;
          delete c.p;
        }
        mkTable();
        if (U.last && CE[U.last]?.no) U.last = "";
      });
    };
  }
  // 초대장
  const link = (code) => parent.location.origin + "/invite/" + code;
  const copy = (text) => {
    // 서버의 답을 기다리는 동안에도 복사할 수 있게, 약속(Promise)을 넣어요
    const t = Promise.resolve(text);
    const plain = () => t.then((s) => navigator.clipboard.writeText(s)).then(() => true);
    try {
      if (window.ClipboardItem) return navigator.clipboard.write([new ClipboardItem({ "text/plain": t.then((s) => new Blob([s], { type: "text/plain" })) })]).then(() => true).catch(plain).catch(() => false);
      return plain().catch(() => false);
    } catch {
      return Promise.resolve(false);
    }
  };
  const share = (code) => parent.navigator.share({ url: link(code) }).then(() => 1, (e) => (e?.name === "AbortError" ? 0 : -1));
  const TOLD = ["링크를 복사했어요", "", "친구에게 붙여 넣어 주세요"];
  // s가 1이면 휴대폰의 공유하는 창, 2면 링크 복사
  sent = async function (s) {
    if (busy) return;
    busy = 1;
    const old = D.inv.find((q) => q.code === HOLD.get());
    const got = old ? Promise.resolve({ ok: true, ...old }) : call("invite"), url = got.then((r) => (r.ok ? link(r.code) : Promise.reject(r)));
    url.catch(() => {});
    let cp = s === 1 ? null : copy(url), r = await got;
    if (!r.ok) {
      busy = 0;
      closeSheet();
      return r.e === "limit" ? toast("보낸 초대장이 20장이에요", "", "먼저 만든 초대장을 보내 주세요") : fail(r);
    }
    if (!old) D.inv.unshift({ code: r.code, d: r.d });
    HOLD.set(r.code);
    let copied = cp && (await cp);
    if (!cp) {
      const q = await share(r.code);
      busy = 0;
      // 보내지 않고 닫았으면 그대로 둬요. 다음에 누르면 같은 초대장을 써요
      if (!q) return;
      if (q < 0) copied = await copy(link(r.code));
    }
    HOLD.set("");
    const e = $("evb");
    if (e)
      ani(0.42, (u) => {
        e.style.transform = `translate(${120 * u}px,${-240 * u * u - 30 * u}px) rotate(${-2 + 22 * u}deg) scale(${1 - 0.3 * u})`;
        e.style.opacity = 1 - Math.max(0, u - 0.7) / 0.3;
      }, "i");
    busy = 1;
    on(e ? 0.36 : 0.02, () => {
      busy = 0;
      closeSheet();
      INV.unshift(r.d);
      CODE.unshift(r.code);
      IVN.unshift(IVT);
      WHO.put(r.code, IVT);
      if (view === "fr") {
        frDraw();
        const v = QA(".iv,.ivc", $("v_fr"))[0];
        if (v) {
          ani(0.36, (u) => {
            v.style.opacity = u;
            v.style.transform = `translateY(${(1 - u) * 16}px)`;
          }, "o", 0.1);
          on(0.02, () => seeRow(v));
        }
        const w = WP.fr();
        go("hill", w.hill, 0.4, "io");
        go("kt", w.kt, 0.4, "io");
        skyTo("fr", 0.4);
      }
      copied ? toast(...TOLD) : toast("초대장을 만들었어요");
    });
  };
  ivSave = (i, name) => WHO.put(CODE[i], name);
  // 보낸 초대장 "다시 보내기"
  copyL = async (e) => {
    const code = CODE[+e.currentTarget.dataset.c];
    if (sb() && parent.navigator.share && (await share(code)) >= 0) return;
    toast(...((await copy(link(code))) ? TOLD : ["복사하지 못했어요"]));
  };

  // ── 알림
  async function alarmLook() {
    if (P.guest) return;
    const s = await P.push.st(), al = s === "on" ? 1 : 0, no = s === "no" ? 1 : 0;
    if (ST_.al === al && !!ST_.no === !!no) return;
    ST_.al = al;
    ST_.no = no;
    if (view === "set" && !SH && !FR.cur) setDraw();
  }
  Object.assign(ST_, { al: 0, no: 0 });
  let AB = 0;
  const settle = () => {
    setDraw();
    const w = WP.set();
    go("hill", w.hill, 0.4, "io");
    go("kt", w.kt, 0.4, "io");
  };
  const alarm = async (f) => {
    if (AB) return;
    AB = 1;
    const s = ST_.al ? await P.push.off() : await P.push.on();
    AB = 0;
    if (s === (ST_.al ? "off" : "on")) return f();
    if (s === "inst") {
      toast("바탕화면에 넣으면 켤 수 있어요");
      return on(0.9, () => view === "set" && inst());
    }
    if (s === "no") {
      ST_.no = 1;
      return settle();
    }
    if (s === "err") fail();
  };
  const alarmBack = async () => {
    const s = await P.push.on();
    if (s !== "on") return s === "err" ? fail() : toast("아직 꺼져 있어요");
    ST_.no = 0;
    ST_.al = 1;
    settle();
    toast("알림을 켰어요");
  };
  // 설정의 "켜기": 휴대폰이 묻는 창을 바로 띄워요. 이미 막아 둔 휴대폰은 다시 묻지 않아서, 그때만 켜는 방법을 알려 줘요
  const alarmAsk = async () => {
    if (AB) return;
    AB = 1;
    const s = await P.push.on();
    AB = 0;
    if (s === "on") return alOn();
    if (s === "no") return howAl();
    if (s === "err") fail();
  };
  const alarmFirst = async () => {
    const s = await P.push.on();
    if (s === "on") {
      ST_.al = 1;
      toast("알림을 켰어요");
    } else if (s === "no") ST_.no = 1;
    else if (s === "err") fail();
  };
  let rt = 0;
  const remind = () => {
    clearTimeout(rt);
    rt = setTimeout(async () => {
      const r = await call("remind", { on: ST_.rm ? 1 : 0, d: ST_.d, t: ST_.t });
      if (!r.ok) fail(r);
    }, 600);
  };

  // ── 바탕화면에 넣기
  const UA = navigator.userAgent, KKO = /KAKAOTALK/i.test(UA), AND = /Android/i.test(UA), OSV = +(/Version\/(\d+)/.exec(UA)?.[1] || 0);
  U.os = AND ? "and" : !P.ios ? "i27" : /CriOS/.test(UA) ? "cri" : OSV >= 27 ? "i27" : OSV === 26 ? "i26" : "i18";
  askAnd = async () => {
    const a = P.ask;
    if (!a) return nav("inst");
    P.ask = null;
    a.prompt();
    const c = await a.userChoice.catch(() => null);
    if (c?.outcome !== "accepted") return void (P.ask = a);
    if (U.inst) {
      go("ib", { y: G.ib.y - 50 * k, s: G.ib.s * 1.1 }, 0.34, "o", 0.1);
      go("ib", { o: 0 }, 0.2, "l", 0.22);
    }
    insOff();
    on(0.4, () => toast(ph ? "바탕화면에 넣었어요" : "앱으로 설치했어요"));
    if (view === "set") on(0.5, setDraw);
  };
  inst = () => (KKO ? kko() : P.ask ? askAnd() : nav("inst"));
  {
    const d0 = instDone;
    instDone = function (ok) {
      d0(ok);
      insOff();
    };
  }
  // PC는 설치 창을 띄울 수 있을 때만 그 줄이 보여요. 이미 설치한 앱에서도 숨겨요
  {
    const d0 = setDraw;
    setDraw = function () {
      d0();
      const e = Q("#s_in", $("v_set")), hr = e?.nextElementSibling;
      if (!e || !(P.app || (!ph && !P.ask))) return;
      if (hr?.tagName === "HR") hr.remove();
      e.remove();
    };
  }
  $("ib").addEventListener("click", (e) => {
    e.stopImmediatePropagation();
    press("ib");
    inst();
  }, true);

  // ── 드나들기
  const leaveAll = async () => {
    if (busy) return;
    busy = 1;
    const r = await call("leave");
    busy = 0;
    if (!r.ok) return fail(r);
    away("login", "탈퇴했어요");
  };
  {
    const a0 = away;
    away = async (q, t, m) => {
      if (q === "login" && m) {
        const r = await call("logout");
        if (!r.ok) return fail(r);
      }
      a0(q, t, m);
    };
  }

  // ── 새 소식: 친구가 됐을 때, 내 사진에 온 글과 이모지. 마지막으로 본 때는 이 휴대폰에만 적어요
  const when = (t) => {
    const m = (now() - t) / 6e4, a = new Date(now()), b = new Date(t), d = Math.round((new Date(a.getFullYear(), a.getMonth(), a.getDate()) - new Date(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5);
    return m < 60 ? "방금" : d < 1 ? `${Math.floor(m / 60)}시간 전` : d < 7 ? `${DY[b.getDay()]}요일` : d < 14 ? "지난주" : `${b.getMonth() + 1}/${b.getDate()}`;
  };
  const news = () => {
    const L = [], seen = Math.max(+store.get("so_news") || 0, now() - 14 * 864e5), add = (at, q) => at && L.push({ ...q, at, w: when(at), z: at > seen ? 1 : 0 });
    for (const f of D.fl) add(f.at, { k: "fr", n: f.n });
    U.mo.forEach((m, i) => m.c.forEach((c, j) => c.p != null && (c.my || []).forEach((p) => (p.r || []).forEach((r) => add(r.at, { k: r.c ? "gl" : "em", n: r.n, q: r.c, s: r.s, p: p.src, g: `${i}_${j}` })))));
    return L.sort((a, b) => b.at - a.at).slice(0, 30);
  };
  const newsSeen = () => store.set("so_news", String(now()));
  // 새 자료를 받은 뒤: 새로 온 것이 있으면 편지가 내려와요
  const newsLook = () => {
    const N = window.NWS;
    if (!N) return;
    N.L = news();
    const z = N.L.some((q) => q.z);
    if (z && !N.n) N.come();
    else if (!z) N.n = 0;
  };

  // ── 끼운 화면(올리기, 행성 보기, 내 사진)이 부르는 것
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  // 사진 고르는 창. 고르면 줄인 사진을, 그만두면 빈 것을 돌려줘요
  const pin = document.createElement("input");
  pin.type = "file";
  // PC의 파일 창은 .heic를 그림으로 치지 않을 수 있어요. 아이폰에서는 넣지 않아야 휴대폰이 알아서 JPEG로 바꿔 줘요
  pin.accept = P.ios || /Android/.test(navigator.userAgent) ? "image/*" : "image/*,.heic,.heif";
  pin.tabIndex = -1;
  pin.setAttribute("aria-hidden", "true");
  pin.style.cssText = "position:fixed;left:-999px;top:0;opacity:0;width:1px;height:1px";
  document.body.append(pin);
  let pcb = null;
  const pend = (v) => {
    const f = pcb;
    pcb = null;
    removeEventListener("pointerdown", pno, true);
    FW.up?.removeEventListener("pointerdown", pno, true);
    f?.(v);
  };
  const pno = () => pend(null);
  pin.addEventListener("cancel", pno);
  pin.addEventListener("change", async () => {
    const f = pin.files[0], cb = pcb;
    pin.value = "";
    if (!f) return pno();
    // 사진을 줄이는 동안에는 다른 곳을 눌러도 그만두지 않아요
    removeEventListener("pointerdown", pno, true);
    FW.up?.removeEventListener("pointerdown", pno, true);
    const src = await P.small(f).catch(() => null);
    if (cb === pcb) pend(src ? { src } : { bad: 1 });
  });
  Object.assign(window.SH_, {
    len,
    cut,
    safe,
    // 배경색은 동물마다 정해져 있어요. 쓰고 있는 액세서리까지 같이 그려요
    face: (p, hd, z) => face(p, "", z, hd),
    pick(cb) {
      pcb = cb;
      pin.click();
      setTimeout(() => {
        if (!pcb) return;
        // "그만두기"를 알려 주지 않는 브라우저에서는, 화면을 다시 누르면 그만둔 것으로 봐요
        addEventListener("pointerdown", pno, true);
        FW.up?.addEventListener("pointerdown", pno, true);
      }, 600);
    },
    async save(q, cb) {
      const t0 = performance.now(), w = U.now.id;
      let r;
      if (q.k === "del") r = await call("unphoto", { id: U.pid });
      else if (q.src) r = await P.photo({ src: q.src, t: q.t, w, old: q.k === "edit" ? U.pid : "" });
      else r = await call("text", { id: U.pid, t: q.t });
      // 답을 듣지 못했어도 사진은 올라갔을 수 있어요. 서버에 이번 주 사진이 있으면 올린 것으로 봐요
      if (q.k === "add" && (r.e === "net" || r.e === "slow")) {
        const s = (await P.state())?.d;
        if (s?.ph && s.cur.id === w) r = { ok: true, id: s.ph.id };
      }
      if (r.id) U.pid = r.id;
      if (r.ok && q.k === "del") U.pid = null;
      if (r.ok) SIG = "";
      await wait(Math.max(0, { add: 1250, edit: 850, del: 0 }[q.k] - (performance.now() - t0)));
      // 두 번째 값은 되지 않은 까닭이에요(shell.js의 ask). 까닭마다 다른 문구는 디자인이 정해지면 써요
      cb(!!r.ok, r.e);
    },
  });
  {
    const s = (L) => L.map((q) => ({ ...q, t: safe(q.t) })), d0 = UPH.done, e0 = UPH.edited, n0 = UPH.end;
    UPH.done = (L) => {
      d0(s(L));
      if (!insOn(1)) U.first = 0;
    };
    UPH.edited = (L) => e0(s(L));
    UPH.end = (...a) => {
      n0(...a);
      U.used = U.n ? [-1] : [];
    };
    const o0 = openPl;
    openPl = function (q, ...a) {
      if (CE[q] && q === U.last)
        try {
          localStorage.so_seen = String(D.last_id);
        } catch {}
      return o0.call(this, q, ...a);
    };
  }
  // 이모지와 글 남기기
  RVH.save = async ({ k: z, i, v, was }) => {
    const q = FQ.q, f = pvF(CE[q])[i];
    if (!f) return;
    const r = await call(z === "s" ? "sticker" : "comment", { id: f[3], v });
    if (r.ok) return;
    if (U.re[q]?.[i]) U.re[q][i][z] = was;
    if (FQ.q === q && FR.cur === "rv") FW.rv.eval("info(),cards_?.()");
    fail(r);
  };
  // 답글과 내 사진 지우기
  MYH.save = async ({ a, v, was }) => {
    const r = await call(v ? "reply" : "unreply", { id: a.id, v });
    if (r.ok) return;
    a.a = was;
    fail(r);
  };
  MYH.del = async ({ m, cb }) => {
    const r = await call("unphoto", { id: m.id });
    cb(r.ok);
    if (!r.ok) fail(r);
  };
  const RVL = `(()=>{const S=window.parent.SH_,p0=pick,k0=stick_,s0=send,d0=del;window.cards_=()=>{for(const c of ord){const s=ST[c].s,id='k'+c;if(!E[id])continue;if(s)$('ki'+c)&&($('ki'+c).src=PT['s'+s]);go(id,{o:s?1:0},.2,'l')}};
pick=function(i){const c=top_(),was=ST[c]?.s;p0(i);if(was&&ST[c]&&!ST[c].s)S.rv('save',{k:'s',i:c,v:0,was})};
stick_=function(i,c,...a){const was=ST[c].s;k0(i,c,...a);if(ST[c].s!==was)S.rv('save',{k:'s',i:c,v:ST[c].s,was})};
send=function(){const c=top_(),had=ST[c].c;$('inp').value=S.safe(S.cut($('inp').value,40));s0();if(!had&&ST[c].c)S.rv('save',{k:'c',i:c,v:ST[c].c,was:''})};
del=function(){const c=top_(),was=ST[c].c;d0();if(was&&!ST[c].c)S.rv('save',{k:'c',i:c,v:'',was})};$('del').onclick=()=>del()})()`;
  const MYL = `(()=>{const S=window.parent.SH_,s0=send,d0=delR,y0=askYes,a1=av;
av=(a,z,st,me)=>{if(me||!a||a[1]!==':')return a1(a,z,st,me);const[p,hd]=a.split(':');return '<span class="av meh" style="width:'+z+'px;height:'+z+'px">'+S.face(p,hd,z)+(st?'<img class="as" src="'+PT['s'+st]+'" alt="'+PT.L[st]+'">':'')+'</span>'};
send=function(){const r=rp;if(!r)return;const was=r.a.a;s0();if(r.a.a&&r.a.a!==was)S.my('save',{a:r.a,v:r.a.a,was})};$('sb').onclick=()=>send();
delR=function(e,a){const was=a.a;d0(e,a);S.my('save',{a,v:'',was})};
let dl=0;askYes=function(){if(!ask||busy||dl)return;dl=1;S.my('del',{m:L[cu],cb:ok=>{dl=0;ok?y0():askOff()}})};$('ay').onclick=()=>askYes()})()`;
  const frame = (n, w) => {
    P.hook(w);
    if (n === "rv") w.eval(RVL);
    if (n === "my") w.eval(MYL);
  };

  // ── 상태 화면(쓸 수 없는 초대장, 끊겼을 때)
  {
    const g0 = stGo;
    stGo = async function () {
      if (P.guest) return void (SS.kd === "off" ? parent.location.reload() : (parent.location.href = "/"));
      if (SS.kd !== "off" && SS.kd !== "err") return g0();
      if (SS.b) return;
      SS.b = 1;
      const b = $("btn").querySelector("b");
      b.innerHTML = '<span class="dts"><i></i><i></i><i></i></span>';
      const [r] = await Promise.all([P.state(), wait(1100)]);
      if (!r?.d) {
        SS.b = 0;
        b.textContent = "다시 시도";
        return;
      }
      SS.ok = T;
      b.textContent = "이어졌어요";
      put(r.d);
      mkTable();
      on(0.85, () => nav("home"));
    };
  }
  // 이달의 선물: 첫 달에는 다음 달 것을 알려 줘요
  {
    const g0 = gift;
    gift = () => {
      const q = WQ;
      if (D.gm) WQ = [D.gm];
      g0();
      WQ = q;
    };
  }
  // 크리스마스 행성을 다 본 뒤의 선물(산타 모자): 서버에서 받은 다음에 써요(SQL의 take_week_gift)
  {
    const k0 = sntOk;
    sntOk = function (w) {
      if (view !== "snt" || !SN.ok || busy) return;
      const g = SN.g, id = CE[SN.t]?.id;
      k0(w);
      call("weekgift", { id }).then((r) => {
        if (r.ok) return w && wear();
        U.own.delete(g.id);
        U.wear = { ...WS };
        dress();
        fail(r);
      });
    };
  }
  // 월말 정산을 처음 볼 때: 봤다고 적고, 선물도 서버에서 받아요(SQL의 open_month_recap)
  {
    const i0 = VW.mon.in;
    VW.mon.in = function (...a) {
      i0.apply(this, a);
      if (MN.again) return;
      WS.yd = U.wear.yd;
      SIG = "";
      const id = U.mo[MN.i].c.at(-1).id, go_ = (n) => call("recap", { id }).then((r) => !r.ok && r.e !== "out" && n && setTimeout(() => go_(n - 1), 5000));
      go_(3);
    };
  }
  // 휴대폰의 뒤로 가기(shell.js의 popstate). 한 칸 뒤로 갔으면 1, 갈 곳이 없으면 0
  window.DEEP_ = () => !P.guest && BEG && (SH || FR.cur || !["home", "st"].includes(view));
  window.KEYBACK_ = () => {
    if (!window.DEEP_()) return 0;
    if (SH) closeSheet();
    else if (FR.cur) FW[FR.cur].eval({
      up: "ask?askOff():goBack()",
      rv: "open?shut():kb?$('inp').blur():$('bk').click()",
      my: "ask?askOff():rp?closeR():$('bk').click()",
    }[FR.cur]);
    else if (busy || view === "born" || view === "mon") return 1;
    else if (tgt("bk", "o") > 0.5) $("bk").click();
    else nav("home");
    return 1;
  };
  // 운영팀이 보낸 알림
  function notes() {
    const q = D.notices.shift();
    if (!q) return;
    sheet(`<div class="fo"><h2>${q.t}</h2><p>${q.b}</p><div class="b1"><button class="by" id="nok"><span>확인</span></button></div></div>`, {
      t: q.t,
      nox: 1,
      wire: (r) =>
        (Q("#nok", r).onclick = () => {
          closeSheet();
          call("notice", { id: q.id });
          on(0.4, notes);
        }),
    });
  }
  {
    const b0 = boot;
    boot = function (z) {
      BEG = 1;
      LASTGET = Date.now();
      b0(z);
      alarmLook();
      const st = P.st;
      P.st = "";
      // 로그인하지 않은 사람에게는 홈을 보이지 않고 바로 안내 화면으로 가요
      if (st && P.guest) {
        nav("st", st);
        return P.seen();
      }
      if (st) return on(0.7, () => nav("st", st));
      if (D.notices.length) return on(1.8, () => free() && notes());
      // 바탕화면에서 처음 열었을 때 한 번만 알림을 물어요
      let asked = 1;
      try {
        asked = localStorage.so_al;
        if (P.app && !asked && P.push.can() && Notification.permission === "default")
          on(2.6, () => {
            if (!free() || U.phase === "ready") return;
            localStorage.so_al = 1;
            askAl();
          });
      } catch {}
    };
  }
  Object.assign(window, {
    IVN_: P.by, bornPh_: born, bornN_: () => born().length, bornT_: bornT, len_: len, cut_: cut, nick_: nick, wear_: wear, alarm_: alarm, alarmAsk_: alarmAsk, alarmBack_: alarmBack, alarmFirst_: alarmFirst, remind_: remind, leaveAll_: leaveAll, frame_: frame,
    news_: news, newsSeen_: newsSeen,
    out_: () => P.outside("/home?add=1"),
  });
})();
