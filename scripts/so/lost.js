// 그림을 받다가 끊기면 다시 받아요. 모든 화면의 맨 앞에 들어가요(build.mjs).
// 그냥 두면 아이폰은 그 자리에 파란 물음표를, 버튼이면 버튼 크기로 늘려서 보여 줘요.
(() => {
  const WAIT = [400, 1200, 3000, 8000], OURS = /^\/(so\/i|photo)\//;
  const bare = (u) => u.replace(/[?&]r=\d+$/, "");
  let n = 0, late = [];
  const fresh = (u) => `${bare(u)}${bare(u).includes("?") ? "&" : "?"}r=${++n}`;
  // 뒤에서 따로 받아 보고, 받아지면 그 주소를 알려 줘요. i가 -1이면 처음 주소 그대로 확인만 해요
  function get(u, i, ok) {
    const m = new Image(), v = i < 0 ? u : fresh(u);
    m.onload = () => ok(v, i);
    m.onerror = () => (++i < WAIT.length ? setTimeout(get, WAIT[i], u, i, ok) : late.push([u, ok]));
    m.src = v;
  }
  const show = (e) => e.currentTarget.removeAttribute("data-lost");
  document.addEventListener("error", (e) => {
    const t = e.target, k = t.localName === "img" ? "src" : t.localName === "image" ? "href" : "", u = k && t.getAttribute(k);
    if (!u || !OURS.test(u)) return;
    t.setAttribute("data-lost", ""); // 받을 때까지 숨겨요
    t.addEventListener("load", show, { once: true });
    t.lost_ = (t.lost_ || 0) + 1;
    if (t.lost_ > 5) return;
    // 사파리는 SVG 그림을 다시 받아도 load를 보내지 않아서, 따로 받아 본 뒤에 바꿔 넣어요
    setTimeout(get, WAIT[0], u, 0, (v) => {
      if (t.getAttribute(k) === u) t.setAttribute(k, v);
      t.removeAttribute("data-lost");
    });
  }, true);
  // 화면 뒤에서 그림을 합칠 때(decode)도 끊기면 다시 받아요.
  // 홈은 이 그림들을 차례로 기다렸다가 열려서, 붙잡는 시간은 다 합쳐 4초까지만이에요. 넘으면 멈춘 행성으로 열려요
  const decode = HTMLImageElement.prototype.decode;
  let cut = -1e9;
  HTMLImageElement.prototype.decode = async function () {
    for (let i = 0; ; i++)
      try {
        return await decode.call(this);
      } catch (e) {
        const u = this.getAttribute("src") || "", now = performance.now();
        if (now - cut > 30000) cut = now;
        if (i >= WAIT.length || !OURS.test(u) || now + WAIT[i] - cut > 4000) throw e;
        await new Promise((ok) => setTimeout(ok, WAIT[i]));
        if (!this.isConnected && this.getAttribute("src") === u) this.src = fresh(u);
      }
  };
  // 바탕과 테두리에 깐 그림(CSS)은 끊겨도 알려 주지 않아서, 화면이 뜬 뒤에 하나씩 확인해요.
  // 화면 코드가 나중에 더하는 것도 있어서 몇 번 더 봐요
  const BG = /url\((['"]?)(\/so\/i\/\w+\.webp)\1\)/g, seen = new Set(), won = new Map();
  const plain = (s) => (s || "").replace(/\\([/.])/g, "$1"); // 사파리는 변수에 든 주소를 \/so\/i처럼 적어요
  const styled = () => [...document.querySelectorAll("style,[style*='webp']")];
  const got = (u) => performance.getEntriesByType("resource").filter((r) => r.initiatorType === "css" && bare(r.name).endsWith(u));
  performance.setResourceTimingBufferSize?.(2000);
  // 지금 화면에 깔려 있는 그림인지
  function used(u) {
    const say = [u];
    for (const e of styled()) {
      if (e.localName === "style") continue;
      for (const m of plain(e.getAttribute("style")).matchAll(/([\w-]+)\s*:([^;]*)/g))
        if (m[2].includes(u)) if (m[1].startsWith("--")) say.push(`var(${m[1]})`); else return true;
    }
    const hit = (rules) =>
      [...rules].some((r) => {
        if (!r.selectorText) return r.cssRules ? hit(r.cssRules) : false;
        const a = plain(r.cssText);
        if (!say.some((q) => a.includes(q))) return false;
        try {
          return [...document.querySelectorAll(r.selectorText.replace(/::?(before|after)/g, ""))].some((e) => e.getClientRects().length);
        } catch {
          return false;
        }
      });
    return [...document.styleSheets].some((s) => hit(s.cssRules));
  }
  // 바탕 그림이 끊겼는지. 사파리는 도중에 끊긴 것을 기록에 남기지 않아서, 쓰는 곳이 있는지도 봐요
  function hurt(u) {
    const l = got(u);
    return l.length ? l.some((r) => r.decodedBodySize < 100) : used(u);
  }
  function look() {
    for (const s of styled()) {
      const css = s.localName === "style", a = css ? s.textContent : plain(s.getAttribute("style"));
      const b = a.replace(BG, (x, q, u) => {
        if (won.has(u)) return `url(${q}${won.get(u)}${q})`;
        if (!seen.has(u)) {
          seen.add(u);
          const fix = (v, i) => {
            if (i < 0) return hurt(u) && get(u, 0, fix);
            won.set(u, v);
            look();
          };
          if (!got(u).some((r) => r.decodedBodySize > 100) || hurt(u)) get(u, -1, fix);
        }
        return x;
      });
      if (a !== b)
        if (css) s.textContent = b;
        else s.setAttribute("style", b);
    }
  }
  addEventListener("load", () => [0, 1500, 5000, 15000].forEach((ms) => setTimeout(look, ms)));
  // 인터넷이 다시 이어지거나 화면으로 돌아왔을 때 한 번 더 받아 봐요
  function back() {
    const l = late;
    late = [];
    for (const [u, ok] of l) get(u, 0, ok);
  }
  addEventListener("online", back);
  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && back());
})();
