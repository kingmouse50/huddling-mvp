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
