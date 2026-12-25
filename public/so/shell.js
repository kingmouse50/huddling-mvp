// 바깥 틀: 첫 화면, 초대, 튜토리얼, 홈을 이어 주고, 서버와 주고받는 일을 한곳에서 해요.
// 안쪽 화면은 window.PRE_(안에서는 PAR, PP)로 이 틀을 불러요.
(() => {
  const $ = (i) => document.getElementById(i), SO = window.SO, V = "?v=" + SO.v, FW = {};
  const NAME = { login: "첫 화면", inv: "초대", tut: "튜토리얼", app: "소우주" }, Z = { tut: 2, login: 3, inv: 3 };
  const KKO = /KAKAOTALK/i.test(navigator.userAgent);
  let seq = 0;
  // 카카오톡의 "기본 브라우저로 열기"로 온 사람은 바탕화면에 넣으려던 것이라, 다시 로그인한 뒤에도 홈의 안내를 이어서 보여 줘요(live.js의 insOn)
  if (new URLSearchParams(location.search).has("add"))
    try {
      localStorage.so_add = 1;
      localStorage.removeItem("so_in"); // 전에 미뤘더라도 다시 넣으려고 온 것이에요
      history.replaceState(history.state, "", location.pathname);
    } catch {}

  // ── 글자: 서버(public.text_length)와 같은 규칙으로 세고 잘라요
  const len = (s) =>
    Array.from(
      String(s).trim().normalize("NFC").replace(/[\uFE0E\uFE0F\u20E3\u{1F3FB}-\u{1F3FF}\u{E0020}-\u{E007F}]/gu, "").replace(/\u200D.?/gsu, "").replace(/[\u{1F1E6}-\u{1F1FF}]{2}/gu, "F"),
    ).length;
  const seg = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter("ko", { granularity: "grapheme" }) : null;
  const cut = (s, n) => {
    const L = seg ? [...seg.segment(s)].map((q) => q.segment) : [...s];
    while (L.length && len(L.join("")) > n) L.pop();
    return L.join("");
  };
  // 화면 코드에 그대로 들어가도 괜찮은 글자로(lib/so/state.ts의 safe와 같아요)
  const SAFE = { "<": "＜", ">": "＞", "&": "＆", '"': "＂", "\\": "＼" };
  const safe = (s) => String(s ?? "").replace(/[<>&"\\]/g, (m) => SAFE[m]).replace(/\s+/g, " ");

  // ── 서버
  // 되지 않은 까닭: net 인터넷이 끊김 / slow 너무 느림 / fail 서버가 잠깐 안 됨 / out 로그인이 풀림
  //                closed 밤 9시가 지남 / limit 이미 올림 / big·bad 사진이나 글이 맞지 않음
  async function ask(url, o, ms = 20000) {
    if (window.SO_CALL) return window.SO_CALL(url, o);
    if (navigator.onLine === false) return { ok: false, e: "net" };
    const c = new AbortController(), tm = setTimeout(() => c.abort(), ms);
    try {
      const r = await fetch(url, { cache: "no-store", credentials: "same-origin", signal: c.signal, ...o });
      if (r.status === 401) {
        P.out();
        return { ok: false, e: "out" };
      }
      const j = await r.json().catch(() => null);
      return j || { ok: false, e: c.signal.aborted ? "slow" : "fail" };
    } catch {
      return { ok: false, e: c.signal.aborted ? "slow" : "net" };
    } finally {
      clearTimeout(tm);
    }
  }
  const call = (k, v = {}) => ask("/api/so", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ k, v }) });

  // ── 휴대폰의 뒤로 가기: 앱을 나가지 않고 안쪽 화면이 한 칸 뒤로 가요.
  // 안쪽으로 들어갔을 때만 주소 기록에 표시를 하나 두고, 그 표시가 빠지면 뒤로 간 것으로 봐요.
  // 아이폰 바탕화면에서 연 앱에는 뒤로 가기가 없어서 하지 않아요
  let MARK = 0;
  const inner = () => FW.app?.contentWindow;
  const mark = () => {
    if (MARK || (P.ios && P.app) || !($("doc") || inner()?.DEEP_?.())) return;
    history.pushState({ so: 1 }, "");
    MARK = 1;
  };
  const hook = (w) => w.addEventListener("click", () => setTimeout(mark, 80), true);
  addEventListener("popstate", () => {
    if (!MARK) return;
    MARK = 0;
    if ($("doc")) P.undoc();
    else if (!inner()?.KEYBACK_?.()) return history.back();
    setTimeout(mark, 700);
  });

  // ── 안쪽 화면
  function mk(kd) {
    const f = document.createElement("iframe");
    f.title = NAME[kd];
    f.src = "/so/" + kd + ".html" + V;
    f.style.zIndex = Z[kd] || 1;
    $("dev").prepend(f);
    return f;
  }
  // 불러오다 끊기면 멈춘 화면으로 두지 않아요
  function stuck() {
    if ($("stk")) return;
    const d = document.createElement("div");
    d.id = "stk";
    d.innerHTML = "<h2>불러오지 못했어요</h2><p>잠시 뒤에 다시 해 주세요.</p><button>다시 시도</button>";
    d.querySelector("button").onclick = () => location.reload();
    document.body.append(d);
  }
  const later = (ms, f, n = seq) => setTimeout(() => n === seq && f(), ms);
  function bye(old, f) {
    const n = seq;
    old?.contentDocument?.body.classList.add("bye");
    setTimeout(() => {
      if (n !== seq) return;
      old?.remove();
      FW.login = FW.inv = null;
      f();
    }, 330);
  }
  const home = () => {
    if (location.pathname !== "/home") history.replaceState(null, "", "/home");
  };

  const P = (window.PRE_ = {
    nick: SO.d?.nick || SO.nick || "",
    by: SO.inv?.by || "",
    d: SO.d || null,
    back: 0,
    w8: {},
    len,
    cut,
    safe,
    call,
    load(kd, o = {}) {
      const n = seq;
      return new Promise((ok) => {
        const tm = setTimeout(() => n === seq && P.w8[kd] && stuck(), 20000);
        P.w8[kd] = (w) => {
          clearTimeout(tm);
          if (n === seq) ok(w);
        };
        if (kd === "app") window.START = { v: "p", lm: "a", sw: "c", sp: 1, hold: 1, d: P.d, nick: P.nick, ...o };
        FW[kd] = mk(kd);
      });
    },
    on(w, kd) {
      const f = P.w8[kd];
      delete P.w8[kd];
      w.PAR = P;
      hook(w);
      f?.(w);
    },
    hook,
    // 글꼴을 5초까지만 기다려요. 늦게 오면 그때 자리를 다시 맞춰요
    font(p, w) {
      let late = 0;
      const got = p.then(() => late && w.dispatchEvent(new w.Event("resize")), () => {});
      return Promise.race([got, new Promise((ok) => setTimeout(() => ok((late = 1)), 5000))]);
    },
    // 서버에서 지금 모습을 다시 받아요
    async state() {
      const r = await ask("/api/so");
      if (!r.ok) return null;
      if (r.d) {
        P.d = r.d;
        P.nick = r.d.nick;
      }
      return r;
    },
    // 처음 보는 튜토리얼이면 마친 뒤 홈에서 500 스타를 받는 장면이 나와요(tg). 숫자는 서버의 장부가 정해요
    toTut(say) {
      return P.load("app", { ...(say ? { say } : {}), ...(P.back ? {} : { tg: 1 }) }).then(() => P.load("tut"));
    },
    // 이름을 정했을 때(sg=1)와, 이미 가입한 사람이 들어올 때(sg=0)
    async sent(sg, v) {
      const n = seq, t0 = performance.now(), old = FW.login || FW.inv, w0 = old.contentWindow;
      P.back = 0;
      let say = "", st = "";
      if (sg) {
        const r = await call("start", { nick: v[2], known: v[3], over14: true, terms: SO.terms });
        if (n !== seq) return;
        if (r.e === "bad_known_name") return w0.bad("이 이름은 쓸 수 없어요.", [1]);
        if (!r.ok) return w0.bad(r.e === "taken" ? "이미 있는 닉네임이에요." : r.e === "bad_nickname" ? "이 닉네임은 쓸 수 없어요." : "저장하지 못했어요. 다시 해 주세요.", [0]);
        [say, st] = await P.accept();
        if (n !== seq) return;
        if (!(await P.state())) return n === seq && stuck();
        if (n !== seq) return;
      }
      if (sg && st) P.st = st;
      (sg ? P.toTut(say) : P.load("app")).then((w) =>
        later(Math.max(0, 1100 - (performance.now() - t0)), () =>
          bye(old, () => {
            home();
            w.focus();
            sg ? w.TUT.beg() : w.API.begin();
          }), n),
      );
    },
    // 앱을 켤 때: 로고 둘레로 별과 점이 도는 동안 홈을 준비하고, 다 되면 로고가 올라가며 언덕이 따라 올라와요
    open(w) {
      const n = seq, t0 = performance.now(), old = FW.login;
      w.SPL();
      let on = 0;
      const go = () => {
        if (on || n !== seq) return;
        on = 1;
        P.load("app").then((a) =>
          later(Math.max(0, 1100 - (performance.now() - t0)), () => {
            old.style.pointerEvents = "none";
            old.contentDocument.body.classList.add("bye");
            later(160, () => {
              home();
              a.API.begin();
              a.focus();
            }, n);
            later(420, () => {
              old.remove();
              FW.login = null;
            }, n);
          }, n),
        );
      };
      // 첫 장을 그린 다음에 홈을 불러요. 화면이 가려져 있으면 그냥 시작해요
      w.requestAnimationFrame(() => w.requestAnimationFrame(go));
      setTimeout(go, 400);
    },
    // 초대장으로 친구 맺기. [알림 글, 쓸 수 없는 까닭]
    async accept() {
      if (!SO.inv || SO.inv.st !== "ok") return ["", ""];
      const r = await call("accept", { code: SO.inv.code });
      if (r.ok) return [P.by + " 님과 친구가 됐어요", ""];
      return ["", { used: "i_used", expired: "i_old", self: "i_me", already: "i_fr" }[r.e] || "i_no"];
    },
    // 이미 가입한 사람이 초대장을 열었을 때: 친구 맺기 / 나중에 할게요
    async join(no) {
      const n = seq, t0 = performance.now(), old = FW.inv;
      const [say, st] = no ? ["", ""] : await P.accept();
      if (n !== seq) return;
      if (!no && !(await P.state())) return n === seq && stuck();
      if (n !== seq) return;
      const tut = SO.s === "tut";
      if (st) P.st = st;
      (tut ? P.toTut(say) : P.load("app", { say })).then((w) =>
        later(Math.max(0, 900 - (performance.now() - t0)), () =>
          bye(old, () => {
            home();
            w.focus();
            tut ? w.TUT.beg() : w.API.begin();
          }), n),
      );
    },
    home(z) {
      // 튜토리얼을 마쳤다는 줄이 있어야 스타가 들어와서, 저장될 때까지 몇 번 더 보내요
      const done = (i) => call("tut").then((r) => r.ok || r.e === "out" || i > 4 || setTimeout(() => done(i + 1), 2000 * i));
      if (!P.back) done(1);
      FW.app.contentWindow.API.begin(z);
    },
    gone() {
      FW.tut?.remove();
      FW.tut = null;
      FW.app.contentWindow.focus();
    },
    // 로그아웃·탈퇴하면 첫 화면으로, 튜토리얼 다시 보기는 튜토리얼로
    async go(q, m) {
      const n = ++seq, old = FW.app;
      P.w8 = {};
      if (q === "tut") {
        P.back = 1;
        await P.state();
        if (n !== seq) return;
        P.toTut().then((w) => {
          old.remove();
          w.focus();
          w.TUT.beg();
        });
      } else {
        P.d = null;
        SO.inv = null;
        history.replaceState(null, "", "/");
        P.load("login").then((w) => {
          w.RET = m;
          old.remove();
          FW.app = null;
          w.focus();
        });
      }
    },
    // 로그인이 풀렸을 때
    out() {
      if (P.outed) return;
      P.outed = 1;
      seq++;
      P.w8 = {};
      const old = [...$("dev").children];
      P.load("login").then((w) => {
        w.OUT();
        for (const f of old) f.remove();
        w.focus();
      });
    },
    // 카카오와 구글 로그인. 카카오톡 안에서 로그인하면 인터넷 앱에서 또 해야 해서, 인터넷 앱을 열고 거기서 한 번만 해요(12/25 금)
    // 인터넷 앱이 열리지 않으면 카카오 로그인은 예전처럼 카카오톡 안에서 이어 가요. 구글은 카카오톡 안에서 막혀 있어요
    auth(kind) {
      const next = SO.inv?.code ? "&next=/invite/" + encodeURIComponent(SO.inv.code) : "", to = "/auth/start?p=" + kind + next;
      if (KKO) P.outside(to, kind === "kakao" ? () => (location.href = to) : 0);
      else location.href = to;
    },
    // 카카오톡 안에서 휴대폰의 기본 인터넷 앱으로 열어요. no: 1.5초가 지나도 그대로일 때 할 일
    outside(path, no) {
      const t0 = Date.now();
      let left = document.hidden;
      const off = () => (left = true);
      document.addEventListener("visibilitychange", off, { once: true });
      location.href = "kakaotalk://web/openExternal?url=" + encodeURIComponent(location.origin + path);
      setTimeout(() => {
        document.removeEventListener("visibilitychange", off);
        // 인터넷 앱이 열려 있는 동안에는 시계가 멈춰서, 늦게 불렸다면 다녀온 것이에요
        if (no && !left && Date.now() - t0 < 2600) return no();
        (FW.login || FW.inv)?.contentDocument?.body.classList.remove("wait");
      }, 1500);
    },
    // 약관과 처리방침
    doc(k) {
      const d = document.createElement("div");
      d.id = "doc";
      const f = document.createElement("iframe");
      f.title = k === "privacy" ? "개인정보 처리방침" : "이용 약관";
      f.src = "/" + k;
      d.append(f);
      document.body.append(d);
      f.onload = () => f.contentWindow.focus();
      P.was = document.activeElement;
    },
    undoc() {
      $("doc")?.remove();
      P.was?.focus?.();
    },
    // 사진 올리기와 바꾸기. src는 맞춘 사진(글자로 된 JPEG)
    async photo({ src, t, w, old }) {
      let b;
      try {
        b = await (await fetch(src)).blob();
      } catch {
        return { ok: false, e: "bad" };
      }
      const f = new FormData();
      f.set("photo", new File([b], "p.jpg", { type: "image/jpeg" }));
      f.set("text", t);
      f.set("week", String(w || ""));
      if (old) f.set("old", old);
      return ask("/api/so/photo", { method: "POST", body: f }, 60000);
    },
    // 아이폰 사진 형식(HEIC)을 못 여는 브라우저에서만 여는 도구를 불러와요(public/heic, 3.2MB).
    // 큰 사진은 메모리를 많이 써서, 보이지 않는 창 안에서 열고 다 쓰면 창째로 없애요
    async heic(file) {
      const h = new Uint8Array(await file.slice(0, 131072).arrayBuffer()), s = [...h].map((c) => (c ? String.fromCharCode(c) : "")).join("");
      if (String.fromCharCode(...h.slice(4, 8)) !== "ftyp" || !/^(hei[cxms]|hev[cxms]|mif1|msf1)$/.test(String.fromCharCode(...h.slice(8, 12)))) throw new Error("bad");
      const f = document.createElement("iframe");
      f.hidden = true;
      f.setAttribute("aria-hidden", "true");
      document.body.append(f);
      const close = () => f.remove();
      try {
        const run = new f.contentWindow.Function("u", "return import(u)")(location.origin + "/heic/heic-to-1.6.7.js").then((m) => m.heicTo({ blob: file, type: "bitmap" }));
        const bm = await Promise.race([run, new Promise((_, no) => setTimeout(() => no(new Error("slow")), 45000))]);
        // 이 도구는 색의 넓이를 알려 주지 않아요. 아이폰의 넓은 색(Display P3)이면 아래에서 맞춰요
        return { bm, close, p3: s.includes("Display P3") };
      } catch (e) {
        close();
        throw e;
      }
    },
    // 고른 사진을 긴 쪽 1600으로 줄여요. 이때 사진 속 위치 정보도 빠져요
    async small(file) {
      let hc = null;
      const bm = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(async () => {
        const im = new Image(), u = URL.createObjectURL(file);
        im.src = u;
        try {
          await im.decode();
          return im;
        } catch {
          hc = await P.heic(file);
          return hc.bm;
        } finally {
          URL.revokeObjectURL(u);
        }
      });
      const w = bm.naturalWidth || bm.width, h = bm.naturalHeight || bm.height, z = Math.min(1, 1600 / Math.max(w, h)), c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(w * z));
      c.height = Math.max(1, Math.round(h * z));
      const x = c.getContext("2d");
      x.fillStyle = "#fff";
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(bm, 0, 0, c.width, c.height);
      bm.close?.();
      hc?.close();
      if (hc?.p3)
        try {
          x.putImageData(new ImageData(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { colorSpace: "display-p3" }), 0, 0);
        } catch {}
      const b = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.9));
      if (!b) throw new Error("bad");
      return URL.createObjectURL(b);
    },
    // ── 알림
    ios: /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1),
    app: matchMedia("(display-mode: standalone)").matches || navigator.standalone === true,
    push: {
      can: () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window,
      // on 켜짐 / off 꺼짐 / no 기기에서 막음 / inst 아이폰은 바탕화면에 넣은 뒤에
      async st() {
        try {
          if (P.ios && !P.app) return "inst";
          if (!P.push.can() || Notification.permission === "denied") return "no";
          const r = await navigator.serviceWorker.getRegistration(), s = await r?.pushManager.getSubscription();
          return s && Notification.permission === "granted" ? "on" : "off";
        } catch {
          return "off";
        }
      },
      async on() {
        try {
          if (P.ios && !P.app) return "inst";
          if (!P.push.can() || !SO.key) return "no";
          const p = await Notification.requestPermission();
          if (p !== "granted") return p === "denied" ? "no" : "off";
          const r = await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
          await navigator.serviceWorker.ready;
          const raw = atob((SO.key + "=".repeat((4 - (SO.key.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/"));
          const s = (await r.pushManager.getSubscription()) || (await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(raw, (c) => c.charCodeAt(0)) }));
          const j = s.toJSON(), a = await call("push", { on: 1, endpoint: j.endpoint, p256dh: j.keys?.p256dh, auth: j.keys?.auth });
          if (a.ok) return "on";
          await s.unsubscribe();
          return "err";
        } catch {
          return "err";
        }
      },
      async off() {
        try {
          const r = await navigator.serviceWorker.getRegistration(), s = await r?.pushManager.getSubscription();
          if (s) {
            const a = await call("push", { on: 0, endpoint: s.endpoint });
            if (!a.ok) return "err";
            await s.unsubscribe();
          }
          return "off";
        } catch {
          return "err";
        }
      },
    },
  });

  // ── 진짜 휴대폰: 자판이 올라오면 그 높이를 안쪽 화면에 알리고, 밀려 올라간 만큼 되돌려 놓아요
  let KH = 0;
  const vv = window.visualViewport;
  function fit() {
    const ls = innerHeight < 480 && innerWidth > innerHeight, sm = innerWidth <= 760 || ls;
    P.rk = sm && matchMedia("(pointer:coarse)").matches;
    P.ls = ls;
    $("dev").style.height = ls ? "680px" : "100%";
  }
  function vk() {
    if (!P.rk || P.ls) return;
    const m = document.querySelector("main"), h = vv.scale < 1.05 ? Math.round(m.offsetHeight - vv.height) : 0, on = h > 120;
    m.style.transform = on && vv.offsetTop > 1 ? `translateY(${vv.offsetTop}px)` : "";
    const n = on ? h : 0;
    if (n === KH) return;
    KH = n;
    for (const f of $("dev").children)
      try {
        f.contentWindow.KBH?.(n);
      } catch {}
  }
  if (vv) {
    vv.addEventListener("resize", vk);
    vv.addEventListener("scroll", vk);
  }
  addEventListener("resize", fit);
  fit();

  // 안드로이드 크롬이 알려 주는 "바탕화면에 넣기" 창
  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    P.ask = e;
  });
  addEventListener("appinstalled", () => (P.ask = null));
  // 카카오·구글 화면에서 뒤로 왔을 때 멈춰 있지 않게
  addEventListener("pageshow", (e) => e.persisted && location.reload());
  // 알림을 눌러 돌아왔거나, 다른 앱에 갔다 왔을 때
  const again = () => FW.app?.contentWindow?.BACK_?.();
  navigator.serviceWorker?.addEventListener("message", again);
  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && again());

  // ── 인터넷이 끊긴 채로 열어도 안내 화면이 뜨게, 그 화면에 필요한 것만 휴대폰에 둬요(public/sw.js가 꺼내 써요)
  // 앱 화면까지 뜬 뒤에만 해요. 로그인 전에는 앱 화면 파일을 받지 않아서 담을 것이 모자라요
  P.keep = async function keep() {
    if (!FW.app || !("serviceWorker" in navigator) || !window.caches || window.SO_CALL) return;
    try {
      await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
      const name = "off-" + SO.v;
      if (await caches.has(name)) return;
      const c = await caches.open(name);
      try {
        // 앱이 이미 받은 것(다시 내려받지 않아요)과, 끊겼을 때만 쓰는 그림
        const L = new Set(["/off", ...SO.off]), look = (w) => {
          for (const e of w.performance.getEntriesByType("resource")) {
            const u = new URL(e.name);
            if (/^\/(so|font)\//.test(u.pathname)) L.add(u.pathname + u.search);
          }
          for (const f of w.document.querySelectorAll("iframe")) look(f.contentWindow);
        };
        look(window);
        await c.addAll([...L]);
      } catch (e) {
        await caches.delete(name);
        throw e;
      }
      for (const k of await caches.keys()) if (k.startsWith("off-") && k !== name) await caches.delete(k);
    } catch {}
  };
  if (SO.s !== "off") for (const t of [9000, 40000]) setTimeout(P.keep, t);

  // ── 시작
  const iv = SO.inv, ok = iv?.st === "ok";
  if (iv && !ok) P.st = "i_" + iv.st;
  // 로그인하지 않은 사람이 보는 안내 화면. 안내가 자리 잡을 때까지 빈 홈이 비치지 않게 가려 둬요
  const guest = () => {
    P.guest = 1;
    const go = P.load("app"), f = FW.app;
    f.style.opacity = 0;
    P.seen = () =>
      setTimeout(() => {
        f.style.transition = "opacity .3s";
        f.style.opacity = 1;
      }, 500);
    go.then((w) => {
      setTimeout(P.seen, 2000);
      w.API.begin();
    });
  };
  if (SO.s === "off" || SO.s === "nf") {
    // 인터넷이 끊겼을 때와 없는 주소
    P.st = SO.s;
    guest();
    if (SO.s === "off") addEventListener("online", () => location.reload());
  } else if (SO.s === "out") {
    // 로그인 전에 쓸 수 없는 초대장을 열었을 때
    if (iv && !ok) guest();
    else
      P.load(ok ? "inv" : "login").then((w) => {
        if (SO.e) w.FAIL();
        w.focus();
        // 카카오톡에서 초대장이나 첫 화면을 열면 바로 인터넷 앱으로 넘겨요. 한 창에서 한 번만이고, 안 열리면 이 화면을 그대로 써요
        if (KKO && !SO.e && !sessionStorage.so_out) {
          sessionStorage.so_out = 1;
          P.outside(location.pathname);
        }
      });
  } else if (SO.s === "name") {
    P.load(ok ? "inv" : "login").then((w) => {
      w.document.body.classList.add("skip");
      w.go("kn");
      w.focus();
    });
  } else if (ok) {
    P.load("inv").then((w) => {
      w.JOIN();
      w.focus();
    });
  } else if (SO.s === "tut") {
    P.toTut().then((w) => {
      home();
      w.focus();
      w.TUT.beg();
    });
  } else {
    P.load("login").then((w) => P.open(w));
  }
})();
