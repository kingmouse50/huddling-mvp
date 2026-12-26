// 첫 화면(login.html) 안에서 돌아요. CSS(land.css)와 HTML(html.mjs), 인형의 몸짓(kito.js), 행성 장면(planet.js), 마지막 장면(friends.js)은 build.mjs가 넣어요.
(() => {
  // 앱의 인형(P3.kit)과 몸짓 계산식(public/so/tut.html의 GEST에서 옮김). 행성 장면(planet.js)과 마지막 장면(friends.js)이 같이 써요
const S = Math.sin, PI2 = Math.PI * 2;
const EZ = { o: (t) => 1 - (1 - t) ** 3, io: (t) => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2), s: (t) => .5 - .5 * Math.cos(Math.PI * t), qi: (t) => t * t, l: (t) => t, sb: (t) => (t < .72 ? 1.07 * (.5 - .5 * Math.cos(Math.PI * t / .72)) : 1.07 - .07 * (.5 - .5 * Math.cos(Math.PI * (t - .72) / .28))) };
const kf = (t, ...K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const a = K[i - 1], b = K[i]; return a[1] + (b[1] - a[1]) * EZ[b[2] || "s"]((t - a[0]) / (b[0] - a[0])); } return K[K.length - 1][1]; };
const wob = (t, t0, a, f = 3.2, d = 4.6) => (t < t0 ? 0 : a * Math.exp(-d * (t - t0)) * S(PI2 * f * (t - t0)));
const blinkAt = (t, ...at) => { for (const a of at) { const d = Math.abs(t - a); if (d < .075) return Math.max(.08, d / .075); } return 1; };
const PO = { rest: [0, 0, 1], up: [64, 62, 1.24], wo: [64, 34, 1.22], wi: [74, 84, 1.22] };
const mix = (A, B, u) => [0, 1, 2].map((i) => A[i] + (B[i] - A[i]) * u), arms = (L, R) => ({ aL: L[0], bL: L[1], lL: L[2], aR: R[0], bR: R[1], lR: R[2] });
const idle = (t) => ({ sy: 1 + .012 * S(PI2 * t / 2.6), sx: 1 - .007 * S(PI2 * t / 2.6), hy: -.8 * S(PI2 * t / 2.6), hr: 1.6 * S(PI2 * t / 5.2), aL: 2.4 * S(PI2 * t / 2.6), aR: 2.4 * S(PI2 * t / 2.6), blink: blinkAt(t % 5.2, 1.3, 3.7, 3.95), eR: wob(t % 5.2, 2.1, 9, 2.6, 3.6), f: wob(t % 5.2, 2.2, -8, 2.4, 3.4), tl: 3 * S(PI2 * t / 2.6), wag: 3 * S(PI2 * t / 2.6) });
const hi = (t) => {
  const u = kf(t, [0, 0], [.36, 1, "sb"], [2.1, 1], [2.68, 0, "io"]), w = t > .28 && t < 2.1 ? S(PI2 * (t - .28) / .52) : 0, w2 = t > .36 && t < 2.18 ? S(PI2 * (t - .36) / .52) : 0, A = mix(PO.wo, PO.wi, .5 + .5 * w);
  A[1] = PO.wo[1] + (PO.wi[1] - PO.wo[1]) * (.5 + .5 * w2);
  return { ...arms(PO.rest, mix(PO.rest, A, u)), hr: -6 * u + 1.4 * w * u, x: -1.5 * u, eR: -5 * u + wob(t, .25, 8) + 3 * w * u, eL: -3 * u - 2.5 * w * u, f: wob(t, .3, -10) - 4 * w * u, mouth: u > .5 ? "open" : "w", tl: 4 * u - 3 * w * u, blink: blinkAt(t, 2.3), sy: 1 + .015 * w * w * u, wag: 8 * S(PI2 * t / .44) * u };
};
const jump = (t) => {
  const g = .34, L = g + .52, air = t > g && t < L, y = air ? -96 * ((t - g) / .52) * (1 - (t - g) / .52) : 0, vy = air ? (t - g) / .52 * 2 - 1 : 0;
  const sq = kf(t, [0, 0], [.26, 1, "o"], [g, -.6, "qi"], [g + .14, -.75], [L - .08, -.1], [L, .15, "l"], [L + .09, 1.05, "o"], [L + .3, -.18, "s"], [L + .46, .05], [L + .6, 0]);
  const A = mix(PO.rest, PO.up, kf(t, [0, 0], [.24, -.1], [g + .12, 1.03, "o"], [L - .05, 1], [L + .16, .78], [L + .62, 0, "io"]));
  A[1] = PO.up[1] * kf(t, [0, 0], [.28, -.12], [g + .17, 1.06, "o"], [L - .02, 1], [L + .2, .8], [L + .68, 0, "io"]);
  const pre = t < g + .03 ? kf(t, [0, 0], [.26, 9], [g, 6], [g + .03, 0]) : 0, e = (air ? 7 * -vy : 0) - pre + wob(t, L, -15, 2.9, 4.4), k = air ? 4 * S(Math.PI * (t - g) / .52) : 0;
  return { y, sy: 1 - .13 * sq, sx: 1 + .09 * sq, ...arms(A, A), hy: kf(t, [0, 0], [.26, 4], [g + .12, -3], [L, -1], [L + .1, 5, "o"], [L + .34, -1], [L + .5, 0]), eL: e, eR: -e, f: (air ? 10 * vy : 0) + wob(t, L, -16, 2.5, 3.6), fL: k, fR: k, tl: (air ? -10 * vy : 0) + wob(t, L, 12, 2.4, 3.6), wag: (air ? 9 * vy : 0) + wob(t, L, 12, 2.6, 3), mouth: t > .3 && t < L + .75 ? "open" : "w", blink: t > .2 && t < .3 ? .5 : 1 };
};
// 앱과 같은 느긋함: 몸짓을 1.3배로 늘려요
const SL = 1.3, J = 2.1 * SL, H = 2.75 * SL, GAP = 3.6;
// 마지막 장면의 키토: 만세 점프 → 손 흔들기, 그다음부터는 숨 쉬다가 손을 흔들어요
const pose = (t) => {
  if (t < .5) return idle(0);
  t -= .5;
  if (t < J) return jump(t / SL);
  t = (t - J) % (H + GAP);
  return t < H ? hi(t / SL) : idle(t - H);
};
// 인형 하나를 세워요. who가 없으면 키토, 있으면 그 동물(mouse 마스, cheese 키티). 앱의 것을 못 찾으면 아무것도 세우지 않아요
const doll = (host, who) => {
  const P = window.P3 || parent.P3, parts = who ? P?.rig?.[who] : window.KPT || parent.KPT;
  return P?.kit && parts ? P.kit(window)(host, parts) : null;
};

  // 행성이 태어나는 장면: 앞 기기에서 올린 사진이 별이 되어 내려오고 → 별 다섯이 씨앗에 모이고 → 빛 속에서 행성이 자라고 → 아침이 와요
// 지나갔다가 돌아오면 처음부터 다시 봐요. 움직임을 끈 사람에게는 다 태어난 아침을 보여 줘요. pics(그림이 다 온 뒤에 풀리는 약속)를 기다렸다가 시작해요
const planet = (ld, RM, pics) => {
  const ng = ld.querySelector(".ng"), $ = (q, r = ld) => r.querySelector(q), pn = $(".xpn"), xs = [...pn.querySelectorAll(".xs")], x2a = $(".x2a"), K = doll($(".xk2"));
  const see = (e, f, o) => new IntersectionObserver((L) => f(L[L.length - 1]), o).observe(e), out = "cubic-bezier(.2,.8,.2,1)";
  // 별이 떠 있는 자리(행성 상자의 비율)와 떠나는 때(초). FLY초 동안 날아가요
  const ST = [[0.14, -0.3, 0.18], [-0.58, -0.2, 0.38], [0.6, -0.14, 0.54], [-0.6, 0.2, 0.66], [0.56, 0.24, 0.76]], FLY = 0.72;
  if (RM) {
    ng.classList.add("day", "done");
    K?.set({ ...jump(1.1), y: 0, eye: "smile" });
    return;
  }
  let A = [], T = [], wait = 0, ok = 0, seedIn = 0, kitoIn = 0, born = 0, dropped = 0, tA = -9e3;
  const go = (e, k, o) => A.push(e.animate(k, { fill: "both", ...o }));

  // 늘 도는 것: 고리와 겉면은 앱의 행성과 같은 빠르기예요. 보일 때만 돌아요
  const ring = Array.from({ length: 25 }, (_, i) => { const f = PI2 * i / 24; return { transform: `rotate(${-16 + 5 * Math.cos(f)}deg) scale(1,${1 + 0.13 * S(f)}) rotate(16deg)` }; });
  const ever = { iterations: Infinity }, sway = { ...ever, direction: "alternate", easing: "ease-in-out" };
  const AL = [
    $(".rb", pn).animate(ring, { duration: 7000, ...ever }),
    $(".rf", pn).animate(ring, { duration: 7000, ...ever }),
    $(".xsf", pn).animate([{ transform: "none" }, { transform: "translateX(-50%)" }], { duration: 18600, ...ever }),
    $(".pf", pn).animate([{ transform: "translateY(-5px)" }, { transform: "translateY(5px)" }], { duration: 3600, ...sway }),
    $(".ha", pn).animate([{ transform: "scale(.96)" }, { transform: "scale(1.04)" }], { duration: 2600, ...sway }),
    $(".ry", pn).animate([{ rotate: "0deg" }, { rotate: "360deg" }], { duration: 72000, ...ever }),
  ];
  AL.forEach((a) => a.pause());

  // 키토: 씨앗을 올려다보다가, 태어나면 웃는 눈으로 두 번 뛰어요(귀가 행성에 닿지 않게 낮게)
  let on = 0, last = 0, ti = 0, tb = -1;
  const look = (t) => { const q = idle(t); return { ...q, eye: "up", hy: (q.hy || 0) - 1.5 }; };
  const hop = (u) => { const q = jump(u); return { ...q, y: q.y * 0.5, eye: "smile" }; };
  const tick = (n) => {
    if (!on) return;
    const d = Math.min(0.05, (n - last) / 1000);
    last = n;
    ti += d;
    if (tb >= 0) {
      tb += d;
      const u = tb / SL;
      K.set(u < 1.5 ? hop(u) : u < 3.6 ? hop(u - 1.5) : idle(tb - 3.6 * SL));
    } else K.set(look(ti));
    requestAnimationFrame(tick);
  };
  K?.set(look(0));
  see($(".x2"), (x) => {
    const v = x.isIntersecting ? 1 : 0;
    if (v === on) return;
    on = v;
    AL.forEach((a) => (v ? a.play() : a.pause()));
    if (v && K) { last = performance.now(); requestAnimationFrame(tick); }
  }, { threshold: 0 });

  const play = () => {
    if (born) return;
    born = 1;
    const B = pn.offsetWidth, L = ST.map((s) => (s[2] + FLY) * 1000);
    ST.forEach(([x, y, d], i) => {
      const e = xs[i], c = e.firstElementChild, delay = d * 1000, duration = FLY * 1000;
      // 가로와 세로를 다른 빠르기로 옮겨서 둥글게 휘어 들어가요
      go(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: i * 40 });
      go(e, [{ transform: `translateX(${x * B}px)` }, { transform: "translateX(0)" }], { duration, delay, easing: i % 2 ? "cubic-bezier(.5,0,.5,1)" : "cubic-bezier(.3,.1,.5,1)" });
      go(c, [{ transform: `translateY(${y * B}px) rotate(0) scale(1)` }, { transform: `translateY(${y * B * 0.86}px) rotate(${x < 0 ? 40 : -40}deg) scale(1)`, offset: 0.3 }, { transform: `translateY(0) rotate(${x < 0 ? 160 : -160}deg) scale(.5)` }], { duration, delay, easing: "cubic-bezier(.5,0,.7,.7)" });
      go(c, [{ opacity: 1 }, { opacity: 0 }], { duration: 140, delay: delay + duration - 60 });
    });
    // 별이 닿을 때마다 씨앗이 조금씩 부풀어요
    const e = L[4] + 700, k = [{ transform: "scale(1)", offset: 0 }];
    let s = 1;
    for (const t of L) {
      k.push({ transform: `scale(${s})`, offset: (t - 20) / e, easing: "cubic-bezier(.3,.6,.4,1)" }, { transform: `scale(${s + 0.13},${s + 0.09})`, offset: (t + 60) / e, easing: "ease-in-out" });
      s += 0.06;
    }
    k.push({ transform: `scale(${s + 0.04})`, offset: 1 });
    go($(".sd", pn), k, { duration: e });
    // 빛이 커져서 씨앗을 덮고, 그 안에서 행성이 천천히 자라요. 빛이 가장 밝을 때 아침이 와요
    const b = L[4] - 100;
    go($(".gl", pn), [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(.5)", offset: 0.2, easing: "ease-in-out" }, { opacity: 1, transform: "scale(.86)", offset: 0.42, easing: "cubic-bezier(.3,0,.6,1)" }, { opacity: 0, transform: "scale(1.5)" }], { duration: 3000, delay: b, easing: "cubic-bezier(.4,0,.4,1)" });
    go($(".sd", pn), [{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: b + 640 });
    go($(".pb", pn), [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: b + 700 });
    go($(".pb", pn), [{ transform: "scale(.42)" }, { transform: "none" }], { duration: 2300, delay: b + 700, easing: "cubic-bezier(.4,.2,.15,1)" });
    go($(".ha", pn), [{ opacity: 0.42 }, { opacity: 0 }], { duration: 900, delay: b + 700 });
    go($(".ry", pn), [{ opacity: 0, scale: ".8" }, { opacity: 1, scale: "1" }], { duration: 900, delay: b + 2300, easing: out });
    T.push(setTimeout(() => ng.classList.add("day"), b + 1000), setTimeout(() => (tb = 0), b + 2100));
  };

  // 앞 기기에서 올린 사진이 별이 되어 내려와요
  const drop = () => {
    if (!ok || dropped || born) return;
    dropped = 1;
    tA = performance.now();
    ready();
    const h = -x2a.offsetTop, w = matchMedia("(max-width:599px)").matches ? 86 : 129, g = $(".go", x2a);
    go(g, [{ opacity: 1 }, { opacity: 1 }], { duration: 1780 });
    go($(".gy", x2a), [{ transform: "translateY(0)" }, { transform: `translateY(${h * 0.66}px)`, offset: 0.36, easing: "ease-in-out" }, { transform: `translateY(${h * 0.7}px)`, offset: 0.5, easing: "cubic-bezier(.5,0,.8,.6)" }, { transform: `translateY(${h * 1.06}px)` }], { duration: 1780, easing: out });
    go(g, [{ transform: "translateX(0)" }, { transform: "translateX(0)", offset: 0.46, easing: "cubic-bezier(.3,.2,.6,1)" }, { transform: `translateX(${w}px)` }], { duration: 1780 });
    go($(".ca", x2a), [{ opacity: 1, transform: "rotate(-3deg)" }, { opacity: 1, transform: "rotate(5deg)", offset: 0.7, easing: "ease-in" }, { opacity: 0, transform: "rotate(24deg) scale(.3)" }], { duration: 820 });
    go($(".sr", x2a), [{ opacity: 0, transform: "scale(.2) rotate(-60deg)" }, { opacity: 1, transform: "scale(1.12) rotate(10deg)", offset: 0.3 }, { opacity: 1, transform: "none", offset: 0.45 }, { opacity: 1, transform: "rotate(40deg) scale(.8)", offset: 0.86 }, { opacity: 0, transform: "rotate(60deg) scale(.4)" }], { duration: 1100, delay: 680 });
  };

  // 씨앗과 키토가 다 보이면 시작해요. 씨앗만 보이는 자리에 멈춰 있으면 조금 기다렸다가 시작해요
  // 앞 기기에서 나온 사진이 별이 되는 동안에는 기다려요
  const ready = () => {
    clearTimeout(wait);
    if (!ok || !seedIn || born) return;
    const w = tA + 1350 - performance.now();
    if (w > 0) wait = setTimeout(ready, w);
    else if (kitoIn) play();
    else wait = setTimeout(play, 1200);
  };
  const reset = () => {
    for (const a of A) a.cancel();
    T.forEach(clearTimeout);
    clearTimeout(wait);
    A = [];
    T = [];
    born = dropped = 0;
    tA = -9e3;
    tb = -1;
    ng.classList.remove("day");
    K?.set(look(0));
  };
  let dropIn = 0;
  see($(".ha", pn), (x) => { seedIn = x.intersectionRatio > 0.9; ready(); }, { threshold: [0, 0.91] });
  see($(".xk2"), (x) => { kitoIn = x.intersectionRatio > 0.75; ready(); }, { threshold: [0, 0.76] });
  see(x2a, (x) => { dropIn = x.isIntersecting; if (dropIn) drop(); }, { threshold: 0, rootMargin: "-6% 0px -34% 0px" });
  see(ng, (x) => { if (!x.isIntersecting) reset(); }, { threshold: 0, rootMargin: "0px 0px 600px 0px" });
  pics.then(() => {
    ok = 1;
    if (dropIn) drop();
    ready();
  });
};

  // 마지막 장면: 언덕 위의 키토와 양옆의 마스, 키티. 키토는 pose대로 움직이고, 친구들은 키토를 따라 손을 흔들어요
// rest는 인형 사이에 쉬는 틈이에요. 하나씩 나눠 세워서 화면이 멈추지 않게 해요
const friends = async (host, rest) => {
  const mk = (c, who) => {
    const h = Object.assign(document.createElement("div"), { className: `kt fr3 ${c}` });
    h.setAttribute("aria-hidden", "true");
    host.before(h);
    return doll(h, who);
  };
  await rest();
  const K = doll(host);
  await rest();
  const M = mk("km", "mouse");
  await rest();
  const C = mk("kc", "cheese");
  const base = { sx: 1, sy: 1, blink: 1, lL: 1, lR: 1 };
  // 두 자세 사이를 이어요
  const blend = (a, b, u) => {
    const o = { ...b };
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (typeof (a[k] ?? b[k]) === "number") o[k] = (a[k] ?? base[k] ?? 0) * (1 - u) + (b[k] ?? base[k] ?? 0) * u;
    return o;
  };
  // 왼쪽에 선 마스는 바깥쪽 손을 흔들어요
  const flip = (q) => ({ ...q, aL: q.aR, bL: q.bR, lL: q.lR, aR: q.aL, bR: q.bL, lR: q.lL, eL: -(q.eR || 0), eR: -(q.eL || 0), hr: -(q.hr || 0), x: -(q.x || 0) });
  // 처음에는 키토가 땅에 닿는 순간 마스, 조금 뒤 키티. 그다음부터는 키토가 손을 흔들 때 한 친구씩 번갈아 따라 해요
  const turn = H + GAP, n0 = 0.5 + J, first = { m: 1.72, c: 2.12 };
  const when = (t, f, odd) => {
    if (t < n0 + turn + 0.55) return t - f;
    const i = Math.floor((t - n0 - 0.55) / turn), j = i % 2 === odd ? i : i - 1;
    return j < 1 ? t - f : t - (n0 + j * turn + 0.55);
  };
  const friend = (t, u, o, mirror) => {
    const z = idle(t + o);
    if (u < 0 || u >= H) return z;
    const h = mirror ? flip(hi(u / SL)) : hi(u / SL), m = Math.min(1, u / 0.25, (H - u) / 0.25);
    return m < 1 ? blend(z, h, m) : h;
  };
  const at = (t) => {
    K?.set(pose(t));
    M?.set(friend(t, when(t, first.m, 1), 1.1, 1));
    C?.set(friend(t, when(t, first.c, 0), 2.3));
  };
  let on = 0, t = 0, last = 0;
  const f = (n) => {
    if (!on) return;
    t += Math.min(0.05, (n - last) / 1000);
    last = n;
    at(t);
    requestAnimationFrame(f);
  };
  at(0);
  return { at, run(v) { if (v === on) return; on = v; if (v) { last = performance.now(); requestAnimationFrame(f); } } };
};

  const D = document, main = D.querySelector("main"), b0 = main?.querySelector(".b");
  if (!b0 || D.getElementById("ld")) return;
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches, all = (s, r = D) => [...r.querySelectorAll(s)];
  D.head.append(Object.assign(D.createElement("style"), { textContent: "/* 첫 화면 아래로 이어지는 소개. 첫 화면에 덧입히는 모양은 first.css에 있어요 */\n.op #ld{visibility:hidden}\n/* 아래로 내려가 있는 동안에는 첫 화면의 움직임을 쉬게 해요 */\n.away .dn *,.away main *{animation-play-state:paused!important}\n#ld{position:relative;z-index:2;overflow-x:clip;--n:#2A294F;--s:#4E5B88;--pw:clamp(176px,calc((100svh - 292px)*.547),296px)}\n#ld *{box-sizing:border-box}\n#ld .lb{display:block;font-size:20px;line-height:28px;color:var(--s)}\n#ld h2{font-weight:400;font-size:round(clamp(28px,8.72vw,34px),2px);line-height:1.3;color:var(--n);word-break:keep-all;text-wrap:balance;margin:4px 0 0}\n#ld .ds{font-size:20px;line-height:30px;color:var(--s);word-break:keep-all;text-wrap:balance;margin:8px 0 0}\n#ld .ph{position:relative;width:var(--pw);aspect-ratio:308/562;flex:none}\n#ld .sc{position:absolute;left:6.5%;top:3.56%;width:87%;height:92.88%;border-radius:calc(var(--pw)*.112);overflow:hidden;background:#D3E8F8}\n#ld .sc>*{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}\n#ld .ph>picture>img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}\n#ld .sk{position:absolute;pointer-events:none}\n#ld .sk svg,#ld .sk img{display:block;width:100%;overflow:visible}\n#ld .tk{animation:ld_tk var(--d,4s) calc(var(--i,0)*-1.1s) ease-in-out infinite}\n#ld .fo{animation:ld_fo 9s calc(var(--i,0)*-3s) ease-in-out infinite}\n@keyframes ld_tk{0%,100%{opacity:1}50%{opacity:.35}}\n@keyframes ld_fo{0%,100%{transform:translateY(-5px)}50%{transform:translateY(5px)}}\n#ld.mv .r{opacity:0;transform:translateY(12px)}\n#ld.mv .on .r{opacity:1;transform:none;transition:opacity .6s var(--k,0s) ease-out,transform .7s var(--k,0s) cubic-bezier(.2,.8,.2,1)}\n\n/* 세 장면. --gp는 앞 휴대폰의 끝에서 다음 글까지의 빈 자리예요 */\n#ld{--gp:round(clamp(120px,18svh,152px),2px);--ph:calc(var(--pw)*1.825);--ov:calc(var(--ph)*.5);--u:calc(var(--gp) + var(--ov))}\n#ld .sec{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;gap:22px;padding:0 24px;margin-bottom:var(--gp);text-align:center}\n/* 밤 장면: 행성이 태어나는 것을 화면 가득 보여 줘요(planet.js). 하늘은 한 장으로 칠해요. 앞 기기의 중간부터 어두워져서 글이 나올 때 밤이 되고, 행성이 태어나면(.day) 아침이 와요 */\n/* --B 행성 상자(고리까지), --kk 키토의 크기, --hw 언덕의 폭, --dp 언덕 꼭대기 아래로 보이는 높이.\n   다음 글이 키토의 발에서 --gp만큼 아래에 오고(다른 장면과 같은 간격), 언덕이 거의 흐려진 끝 40픽셀 위에 올라가게 맞춘 값이에요 */\n#ld{--B:clamp(230px,min(75vw,44svh),350px);--kk:.94;--hw:900px;--dp:calc(var(--gp) + 48px*var(--kk) + 40px)}\n#ld .sec.ng{gap:18px;margin-bottom:-40px}\n#ld .ng{z-index:1;--n:#fff;--s:#C9DDF3}\n#ld .ng .lb{color:#FEE597}\n/* 밤 배경과 언덕(.hw)은 덮는 막(.xfd)보다 10픽셀 먼저, 막이 완전히 덮은 자리에서 끝나요. 같은 자리에서 끝나면 화소 배율이 정수가 아닌 화면에서 가는 선이 비쳐요 */\n#ld .ng::before{content:\"\";position:absolute;z-index:-1;left:0;right:0;top:calc(-1*var(--u));bottom:10px;background:linear-gradient(180deg,#EAF5FD 0,#ECF1FC calc(var(--u)*.11),#EFEAF8 calc(var(--u)*.22),#F0E0F1 calc(var(--u)*.33),#E8D3EB calc(var(--u)*.43),#D3C2E4 calc(var(--u)*.53),#B5ADD9 calc(var(--u)*.63),#9295C9 calc(var(--u)*.73),#6D7AB3 calc(var(--u)*.83),#5165A0 calc(var(--u)*.92),#3E5488 var(--u),#2F4575 calc(var(--u)*1.14),#22375F calc(var(--u)*1.34),#22375F 100%);transition:opacity 1.7s cubic-bezier(.45,0,.4,1)}\n#ld .ng.day{--n:#2A294F;--s:#4E5B88}\n#ld .ng.day .lb{color:#4E5B88}\n#ld .ng.day::before,#ld .day .hn{opacity:0}\n#ld.mv .ng.on :is(h2,.ds,.lb){transition:color .32s .34s ease-in-out,opacity .6s var(--k,0s) ease-out,transform .7s var(--k,0s) cubic-bezier(.2,.8,.2,1)}\n#ld .x2{--ha:calc(var(--B)*.56 + 46px + 164px*var(--kk));position:relative;width:100vw;margin:0 -24px;height:calc(var(--ha) + var(--dp))}\n#ld .hw{position:absolute;left:0;right:0;top:var(--ha);bottom:10px;overflow:hidden}\n#ld .hw img{position:absolute;left:50%;top:0;width:var(--hw);max-width:none;margin-left:calc(var(--hw)/-2)}\n#ld .hn{transition:opacity 1.7s cubic-bezier(.45,0,.4,1)}\n/* 언덕의 아래는 다음 장면의 바탕색으로 천천히 이어져요 */\n#ld .xfd{position:absolute;left:0;right:0;bottom:0;height:calc(var(--dp) - 40px);background:linear-gradient(180deg,#EAF5FD00 0,#EAF5FD1a 16%,#EAF5FD59 34%,#EAF5FDa6 54%,#EAF5FDe0 74%,#EAF5FD 94%)}\n#ld .xpn{position:absolute;left:50%;top:calc(12px - var(--B)*.2425);width:var(--B);height:var(--B);margin-left:calc(var(--B)/-2)}\n#ld .xpn>*,#ld .pb>*{position:absolute}\n#ld .xpn .ha{left:19%;top:21%;width:62%;height:62%;border-radius:50%;background:#5C82AE;opacity:.42}\n#ld .xpn .ry{left:13%;top:15%;width:74%;opacity:0}\n#ld .xpn .pf{inset:0}\n#ld .xpn .pb{position:absolute;inset:0;opacity:0}\n#ld .pb>img{left:0;top:0;width:100%}\n#ld .pb .xcl{left:22.4%;top:24.4%;width:55.2%;height:55.2%;border-radius:50%;overflow:hidden}\n#ld .pb .xsf{position:absolute;display:flex;left:-40.6%;top:-44.2%;width:471%;height:181.2%}\n#ld .pb .xsf img{width:50%;height:100%}\n#ld .pb :is(.rb,.rf){transform-origin:50% 52%}\n#ld .xpn .sd{left:33%;top:35%;width:34%;height:34%}\n#ld .xpn .gl{left:-14%;top:-12%;width:128%;height:128%;border-radius:50%;background:radial-gradient(closest-side,#fff 0,#fff 34%,#ffffffd9 45%,#eaf5fd80 63%,#eaf5fd2e 82%,#eaf5fd00 100%);opacity:0}\n#ld .xs{left:50%;top:52%;width:0;height:0;opacity:0}\n#ld .xs img{position:absolute;width:var(--w);left:calc(var(--w)/-2);top:calc(var(--w)/-2)}\n#ld .xs>i{position:absolute;display:block}\n/* 인형을 세우면 .kt라는 이름이 붙어서, 마지막 장면의 .kt보다 세게 적어요 */\n#ld .x2 .xk2{position:absolute;left:50%;width:250px;height:250px;margin-left:-125px;top:calc(var(--ha) + 48px*var(--kk) - 250px);transform:scale(var(--kk));transform-origin:50% 100%}\n/* 움직임을 끈 사람에게는 다 태어난 모양 */\n#ld .done :is(.sd,.ha){opacity:0}\n#ld .done :is(.pb,.ry){opacity:1}\n/* 앞 기기에서 올린 사진이 별이 되어 내려오는 것 */\n#ld .x2a{position:absolute;left:50%;top:calc(var(--gp)*-1);width:0;height:0}\n#ld .x2a i{position:absolute;display:block}\n#ld .x2a .go{opacity:0}\n#ld .x2a .ca{width:72px;height:88px;left:-36px;top:-88px;border:4px solid #fff;outline:3px solid #2A294F;border-radius:8px;overflow:hidden;background:#fff}\n#ld .x2a .ca img{width:100%;height:100%;object-fit:cover;display:block;border-radius:4px}\n#ld .x2a .sr{width:44px;height:44px;left:-22px;top:-66px}\n#ld .x2a .sr img{width:100%;display:block}\n@media(min-width:600px){\n#ld{--B:clamp(330px,min(59svh,62vw),640px);--kk:1.06;--hw:1900px}\n#ld .sec.ng{gap:30px}\n#ld .x2a .ca{width:104px;height:128px;left:-52px;top:-128px;border-width:6px}#ld .x2a .sr{width:56px;height:56px;left:-28px;top:-92px}}\n@media(min-width:600px) and (max-width:767px){#ld{--hw:1500px}}\n@media(max-width:599px) and (max-height:700px){#ld{--kk:.78}}\n@media(min-width:600px) and (max-height:700px){#ld{--B:clamp(250px,50svh,350px);--kk:.8}#ld .sec.ng{gap:22px}}\n@media(min-width:600px) and (max-height:560px){#ld{--kk:.68}}\n\n/* 첫 화면 끝에는 글 없이 기기 하나만 걸려요. --pk만큼 보여요. 기기 뒤로 친구들 사진 네 장이 펼쳐져요 */\n#ld .ldh{--pw:clamp(196px,54vw,240px)}\n/* 그림을 다 받은 뒤에 살며시 나타나요 */\n#ld .ldh .ph{opacity:0;transition:opacity .5s ease-out}\n#ld .ldh.got .ph{opacity:1}\n/* 폭 600부터(펼친 폴드와 아이폰 듀오, 패드, PC)는 노트북에 PC 화면 */\n@media(min-width:600px){\n#ld{--pw:clamp(480px,min(calc((100svh - 300px)*1.555),calc(100vw - 64px)),960px)}\n#ld .ldh{--pw:clamp(380px,min(calc((100svh - 300px)*1.4),calc(100vw - 200px)),860px)}\n#ld{--ph:calc(var(--pw)*.643)}\n#ld .ph{aspect-ratio:880/566}\n#ld .sc{left:6.36%;top:4.24%;width:87.28%;height:84.81%;border-radius:calc(var(--pw)*.023) calc(var(--pw)*.023) calc(var(--pw)*.014) calc(var(--pw)*.014)}\n}\n/* 기기 뒤의 사진. 카드마다 --x 왼쪽(-1)과 오른쪽(1), --r 기울기. --w 카드의 폭, --o 기기 밖으로 나가는 정도\n   --y 왼쪽 사진이 기기 맨 위에서 내려온 만큼(기기 높이의 비율). 오른쪽 사진은 기기 맨 아래에서 똑같이 그만큼 올라와요. --e 기기 그림의 위아래 여백이 달라서 더하는 값 */\n#ld .zbk{position:absolute;inset:0;z-index:-1;--w:clamp(108px,33vw,146px);--o:.2;--y:.16;--e:0}\n#ld .pc{position:absolute;width:var(--w);aspect-ratio:925/1100;left:calc(50% - var(--w)/2 + var(--x)*(var(--pw)/2 + var(--w)*var(--o)));top:calc(var(--y)*100%)}\n#ld .pc:nth-child(2){top:auto;bottom:calc((var(--y) + var(--e))*100%);--k:.12s}\n#ld .pc *{display:block}\n#ld .pc i{position:absolute;inset:0}\n#ld .pc .zin{transform:rotate(var(--r))}\n#ld .pc .cd{position:absolute;inset:0;width:100%;height:100%}\n#ld .pc .pp{position:absolute;left:9.4%;top:8%;width:81.2%;height:84%;object-fit:cover;border-radius:6.4% / 5.4%}\n/* 처음에는 기기 뒤에 숨어 있다가 펼쳐져요(.fan) */\n#ld.mv .pc .zin{opacity:0;transform:translate(calc(var(--x)*(var(--pw)*-.34 - var(--w)*var(--o))),calc(var(--w)*.12))}\n#ld.mv .pc.fan .zin{opacity:1;transform:rotate(var(--r));transition:transform 1.1s var(--k,0s) cubic-bezier(.25,.9,.25,1)}\n#ld .zfl{animation:ld_pc 6.4s ease-in-out infinite paused}\n#ld .pc:nth-child(2n) .zfl{animation-duration:7.6s;animation-delay:-2.4s}\n#ld .vis .zfl{animation-play-state:running}\n@keyframes ld_pc{0%,100%{transform:translateY(-3px)}50%{transform:translateY(3px)}}\n/* 짧은 휴대폰에서는 사진이 구글 버튼에 닿지 않게 조금 내려요 */\n@media(min-width:600px){#ld .zbk{--w:clamp(120px,calc(var(--pw)*.27),220px);--o:.3;--y:.1;--e:.008}}\n\n/* 마지막: 글, 언덕 위의 키토와 친구들, 시작하기를 모아요. --g 버튼 아래의 빈 자리, --h 언덕 꼭대기에서 버튼까지, --k 키토의 크기, --fx와 --fy 친구가 옆과 아래로 비켜 선 거리, --ks 친구의 크기(키토의 88%) */\n#ld .end{--g:clamp(48px,10svh,96px);--h:clamp(64px,10svh,92px);--k:1.06;--fx:116px;--fy:18px;--ks:.88;position:relative;z-index:1;overflow:hidden;text-align:center;padding:0 24px calc(var(--g) + 148px + var(--h) + 172px*var(--k) + clamp(20px,4.6svh,44px))}\n#ld .hl{position:absolute;left:50%;width:700px;margin-left:-350px;top:calc(100% - var(--g) - 148px - var(--h));height:auto;max-width:none}\n#ld .kt{position:absolute;z-index:1;left:50%;width:250px;height:250px;margin-left:-125px;bottom:calc(var(--g) + 148px + var(--h) - 48px*var(--k));transform:scale(var(--k));transform-origin:50% 100%}\n#ld .kt.fr3{z-index:0;transform:scale(calc(var(--k)*var(--ks)));bottom:calc(var(--g) + 148px + var(--h) - 48px*var(--k)*var(--ks) - var(--fy))}\n#ld .km{margin-left:calc(-125px - var(--fx)*var(--k))}\n#ld .kc{margin-left:calc(-125px + var(--fx)*var(--k))}\n#ld .st{position:absolute;z-index:1;left:24px;right:24px;bottom:calc(var(--g) + 28px);max-width:336px;margin:0 auto}\n#ld .st .b{transform:none!important}\n#ld .st .b *{animation:none!important}\n#ld .st .cb>svg.ck,#ld .st .cb .kk{opacity:1}\n.gw.wait #ld .st .cb .kk{opacity:.4}\n\n@media(max-width:399px){#ld .end{--k:.92}}\n@media(max-width:349px){#ld .end{--k:.84}}\n@media(max-height:700px) and (max-width:767px){#ld .end{--k:.86}}\n@media(min-width:600px){#ld .hl{width:1500px;margin-left:-750px}#ld .end{--fy:10px;--fx:128px}}\n@media(min-width:768px){\n#ld h2{font-size:44px;line-height:1.28;margin-top:8px}#ld .ds{font-size:22px;line-height:34px;margin-top:14px}#ld .lb{font-size:22px;line-height:30px}\n#ld .sec{gap:26px}\n#ld .end{--k:1.18;--g:clamp(64px,10.5svh,110px);--h:clamp(72px,10.5svh,100px)}#ld .st{max-width:286px}}\n/* 넓고 낮은 화면(펼친 폴드와 듀오, 작은 노트북)에서도 제목부터 버튼 두 개까지 한눈에 보이게, 키토와 친구들, 간격을 줄여요 */\n@media(min-width:600px) and (max-height:640px){#ld .end{--k:.9;--g:clamp(34px,6svh,38px);--h:clamp(58px,11svh,66px)}}\n@media(min-width:600px) and (max-height:560px){#ld .end{--k:.76}}\n@media(prefers-reduced-motion:reduce){#ld *,#ld .ng::before{animation:none!important;transition:none!important}}\n" }));
  main.insertAdjacentHTML("afterend", "<div id=\"ld\">\n<section class=\"sec ldh\"><div class=\"ph\" aria-hidden=\"true\"><div class=\"sc\"><video muted playsinline loop preload=\"none\" tabindex=\"-1\" data-m=\"/land/mine-1.mp4\" data-mp=\"/land/mine-1.webp\" data-p=\"/land/mine-p-1.mp4\" data-pp=\"/land/mine-p-1.webp\" data-ms=\"/land/mine-r-1.webp\" data-ps=\"/land/mine-p-r-1.webp\"></video></div><picture><source media=\"(min-width:600px)\" data-srcset=\"/land/pc-1.webp\"><img data-src=\"/land/phone-1.webp\" alt=\"\"></picture><div class=\"zbk\"><i class=\"pc\" style=\"--x:-1;--r:-9deg\"><i class=\"zin\"><i class=\"zfl\"><img class=\"cd\" data-src=\"/land/card-1.webp\" alt=\"\"><img class=\"pp\" data-src=\"/land/ph-town-1.webp\" alt=\"\"></i></i></i><i class=\"pc\" style=\"--x:1;--r:8deg\"><i class=\"zin\"><i class=\"zfl\"><img class=\"cd\" data-src=\"/land/card-1.webp\" alt=\"\"><img class=\"pp\" data-src=\"/land/ph-dusk-1.webp\" alt=\"\"></i></i></i></div></div></section>\n<section class=\"sec rv\"><div class=\"tx\"><span class=\"lb r\">일주일 동안</span><h2 class=\"r\" style=\"--k:.06s\">한 주에 사진 한 장만 올려요</h2><p class=\"ds r\" style=\"--k:.14s\">매주 새로운 주제가 하나 나와요. 그 주 안에 아무 때나 올리면 돼요.</p></div><div class=\"ph\" aria-hidden=\"true\"><div class=\"sc\"><video muted playsinline loop preload=\"none\" tabindex=\"-1\" data-m=\"/land/up-2.mp4\" data-mp=\"/land/up-3.webp\" data-p=\"/land/up-p-2.mp4\" data-pp=\"/land/up-p-2.webp\"></video></div><picture><source media=\"(min-width:600px)\" data-srcset=\"/land/pc-1.webp\"><img data-src=\"/land/phone-1.webp\" alt=\"\"></picture></div></section>\n<section class=\"sec ng rv\"><i class=\"sk fo\" style=\"left:9%;top:calc(var(--gp)*-.84);width:72px;--i:0\"><img data-src=\"/land/pl20-1.webp\" alt=\"\"></i><i class=\"sk fo\" style=\"right:11%;top:calc(var(--gp)*-.62);width:54px;--i:1\"><img data-src=\"/land/pl34-1.webp\" alt=\"\"></i><i class=\"sk tk\" style=\"left:38%;top:calc(var(--gp)*-.44);width:14px;--i:1;--d:5s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#fff\"/></svg></i><i class=\"sk tk\" style=\"right:34%;top:calc(var(--gp)*-.24);width:16px;--i:2;--d:6s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#FEE597\"/></svg></i><i class=\"sk tk\" style=\"left:7%;top:1.2%;width:18px;--i:0;--d:4s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#FEE597\"/></svg></i><i class=\"sk tk\" style=\"right:4%;top:5%;width:14px;--i:1;--d:5s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#A5D3F7\"/></svg></i><i class=\"sk tk\" style=\"left:5%;top:46%;width:12px;--i:2;--d:6s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#A5D3F7\"/></svg></i><i class=\"sk tk\" style=\"right:5%;top:58%;width:18px;--i:3;--d:4s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#FEE597\"/></svg></i><i class=\"sk tk\" style=\"left:9%;top:88%;width:14px;--i:4;--d:5s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#A5D3F7\"/></svg></i><i class=\"sk tk\" style=\"right:12%;top:92%;width:12px;--i:5;--d:6s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#A5D3F7\"/></svg></i><div class=\"tx\"><span class=\"lb r\">일요일 밤 9시</span><h2 class=\"r\" style=\"--k:.06s\">사진이 모여 행성이 돼요</h2><p class=\"ds r\" style=\"--k:.14s\">친구들과 올린 사진으로 이번 주 행성이 태어나요.</p></div><div class=\"x2\" aria-hidden=\"true\"><div class=\"hw\"><img data-src=\"/land/hill-1.webp\" alt=\"\"><img class=\"hn\" data-src=\"/land/hill-n-1.webp\" alt=\"\"></div><i class=\"xfd\"></i><div class=\"xpn\"><i class=\"ha\"></i><img class=\"ry\" data-src=\"/land/rays-1.webp\" alt=\"\"><div class=\"pf\"><div class=\"pb\"><img class=\"rb\" data-src=\"/land/pt-back-1.webp\" alt=\"\"><img data-src=\"/land/pt-base-1.webp\" alt=\"\"><div class=\"xcl\"><div class=\"xsf\"><img data-src=\"/land/pt-surf-1.webp\" alt=\"\"><img data-src=\"/land/pt-surf-1.webp\" alt=\"\"></div></div><img data-src=\"/land/pt-top-1.webp\" alt=\"\"><img class=\"rf\" data-src=\"/land/pt-front-1.webp\" alt=\"\"><img data-src=\"/land/pt-mark-1.webp\" alt=\"\"></div></div><img class=\"sd\" data-src=\"/land/seed-1.webp\" alt=\"\"><div class=\"xs\" style=\"--w:40px\"><i><img data-src=\"/land/star-1.webp\" alt=\"\"></i></div><div class=\"xs\" style=\"--w:34px\"><i><img data-src=\"/land/star-1.webp\" alt=\"\"></i></div><div class=\"xs\" style=\"--w:38px\"><i><img data-src=\"/land/star-1.webp\" alt=\"\"></i></div><div class=\"xs\" style=\"--w:32px\"><i><img data-src=\"/land/star-1.webp\" alt=\"\"></i></div><div class=\"xs\" style=\"--w:32px\"><i><img data-src=\"/land/star-1.webp\" alt=\"\"></i></div><i class=\"gl\"></i></div><div class=\"xk2\"></div></div><div class=\"x2a\" aria-hidden=\"true\"><i class=\"go\"><i class=\"gy\"><i class=\"ca\"><img data-src=\"/land/ph-sea-1.webp\" alt=\"\"></i><i class=\"sr\"><img data-src=\"/land/star-1.webp\" alt=\"\"></i></i></i></div></section>\n<section class=\"sec rv\"><div class=\"tx\"><span class=\"lb r\">행성을 열면</span><h2 class=\"r\" style=\"--k:.06s\">친구들의 한 주가 보여요</h2><p class=\"ds r\" style=\"--k:.14s\">마음도 남겨 보세요. 한마디는 그 친구에게만 보여요.</p></div><div class=\"ph\" aria-hidden=\"true\"><div class=\"sc\"><video muted playsinline loop preload=\"none\" tabindex=\"-1\" data-m=\"/land/view-3.mp4\" data-mp=\"/land/view-3.webp\" data-p=\"/land/view-p-3.mp4\" data-pp=\"/land/view-p-3.webp\"></video></div><picture><source media=\"(min-width:600px)\" data-srcset=\"/land/pc-1.webp\"><img data-src=\"/land/phone-1.webp\" alt=\"\"></picture></div></section>\n<section class=\"end rv\"><div class=\"et\"><h2 class=\"r\">별거 아닌 사진도 괜찮아요</h2><p class=\"ds r\" style=\"--k:.08s\">좋아요 수도, 댓글 수도 없어요.</p></div><img class=\"hl\" data-src=\"/land/hill-1.webp\" alt=\"\"><div class=\"kt\" aria-hidden=\"true\"></div><div class=\"st\"></div></section></div>");
  const ld = D.getElementById("ld"), sec = all(".rv", ld), V = all("video", ld);

  // 맨 아래의 시작하기는 첫 화면의 버튼과 똑같은 모양이고, 누르면 첫 화면의 버튼을 눌러요
  const b = b0.cloneNode(true);
  for (const e of all(".link", b)) e.remove();
  for (const c of [".cb", ".gg"]) b.querySelector(c).onclick = () => b0.querySelector(c).click();
  ld.querySelector(".st").append(b);

  // 그림과 영상은 내려가기 시작할 때 받아요. 첫 화면이 먼저 뜨게요
  const PC = matchMedia("(min-width:600px)");
  // 멈춘 그림. 움직이지 않을 때 쓸 그림이 따로 있으면 그것을 보여 줘요
  const face = (v, still = RM) => (v.poster = (still && (PC.matches ? v.dataset.ps : v.dataset.ms)) || (PC.matches ? v.dataset.pp : v.dataset.mp));
  // 절전 모드라 저절로 틀 수 없으면 움직이지 않을 때의 그림을 보여 줘요
  const play = (v) => v.play()?.catch((e) => e.name === "NotAllowedError" && face(v, 1));
  const pics = (r) => {
    for (const e of all("[data-srcset]", r)) e.srcset = e.dataset.srcset;
    for (const e of all("img[data-src]", r)) e.src = e.dataset.src;
    for (const v of all("video", r)) face(v);
  };
  // 그림이 다 올 때까지 기다려요. 못 받은 그림이 있으면 거짓
  const come = (L) => Promise.all(L.map((e) => e.decode())).then(() => true, () => false);
  let woke = 0, wokeUp;
  const awake = new Promise((r) => (wokeUp = r));
  const wake = () => {
    if (woke) return;
    woke = 1;
    pics(ld);
    wokeUp();
  };
  const load = (v) => {
    if (!v || v.src || RM || !v.offsetWidth) return;
    v.src = PC.matches ? v.dataset.p : v.dataset.m;
    v.preload = "auto";
  };
  // 첫 화면 끝에 걸리는 기기는 바로 받고, 그림이 다 오면 나타나요
  const s0 = ld.querySelector(".ldh"), show = () => s0.classList.add("got");
  pics(s0);
  Promise.all([s0.querySelector("img"), Object.assign(new Image(), { src: s0.querySelector("video").poster })].map((e) => e.decode())).then(show, show);
  setTimeout(show, 3000);
  // 그 기기 뒤로 친구들 사진 두 장이 펼쳐져요. 별이 버튼에 닿고 버튼이 다 펼쳐진 다음, 그 자리가 보일 때 한 장씩이에요.
  // 사진을 못 받으면 빈 카드가 보이지 않게 펼치지 않아요
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  const landed = async () => {
    while (D.body.classList.contains("hold")) await pause(100);
    const a = D.getAnimations().find((x) => x.id === "star");
    await (a ? a.finished.then(() => pause(980), () => pause(980)) : pause(500));
  };
  new IntersectionObserver((L) => L.forEach((e) => s0.classList.toggle("vis", e.isIntersecting))).observe(s0.querySelector(".ph"));
  const seen = (e) => new Promise((r) => new IntersectionObserver((L, o) => L.some((x) => x.isIntersecting) && (o.disconnect(), r()), { threshold: 0.05 }).observe(e));
  const star = landed();
  for (const e of all(".pc", s0)) Promise.all([come(all("img", e)), star, seen(e)]).then(([ok]) => ok && e.classList.add("fan"));
  // 창 폭이나 방향이 바뀌면 휴대폰과 PC의 영상을 바꿔요
  PC.addEventListener("change", () => {
    for (const v of V) {
      face(v);
      if (!v.src) continue;
      const on = !v.paused;
      v.src = PC.matches ? v.dataset.p : v.dataset.m;
      if (on) play(v);
    }
  });
  setTimeout(wake, 2500);
  const roll = () => {
    if (scrollY > 8) {
      wake();
      load(V[0]);
    }
    D.documentElement.classList.toggle("away", scrollY > innerHeight);
  };
  addEventListener("scroll", roll, { passive: true });

  // 행성 장면과 마지막 장면의 인형은 첫 화면이 다 뜬 뒤에 하나씩 나눠서 세워요. 한꺼번에 세우면 느린 휴대폰에서 첫 화면이 잠깐 멈춰요
  awake.then(async () => {
    planet(ld, RM, come(all(".x2 img,.x2a img", ld)));
    const kh = ld.querySelector(".end>.kt"), kt = (window.LDK = await friends(kh, () => pause(50)));
    // 보일 때만 움직여요
    if (!RM) new IntersectionObserver((L) => L.forEach((e) => kt.run(e.isIntersecting ? 1 : 0)), { threshold: 0.9, rootMargin: "0px 0px -16% 0px" }).observe(kh);
  });

  if (!RM) {
    ld.classList.add("mv");
    const on = new IntersectionObserver((L) => L.forEach((e) => e.isIntersecting && e.target.classList.add("on")), { threshold: 0.15 });
    sec.forEach((e) => on.observe(e));
    // 보일 때만 처음부터 틀어요. 다음 영상은 앞 영상이 보일 때 미리 받아요
    // 첫 화면 끝에 걸린 기기는 조금만 보여도 틀어요
    const vi = new IntersectionObserver((L) => L.forEach(({ target: v, intersectionRatio: q }) => {
      const f = s0.contains(v);
      if (q < (f ? 0.05 : 0.45)) return v.pause();
      if (!f) wake();
      load(v);
      load(V[V.indexOf(v) + 1]);
      if (!v.paused) return;
      if (v.readyState) v.currentTime = 0;
      play(v);
    }), { threshold: [0, 0.05, 0.45] });
    V.forEach((v) => vi.observe(v));
  }
  roll();
})();
