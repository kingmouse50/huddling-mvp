// 첫 화면(login.html) 안에서 돌아요. CSS(land.css)와 HTML(html.mjs), 인형의 몸짓(kito.js), 행성 장면(planet.js), 마지막 장면(friends.js)은 build.mjs가 넣어요.
(() => {
  /*KITO*/
  /*PLANET*/
  /*FRIENDS*/
  const D = document, main = D.querySelector("main"), b0 = main?.querySelector(".b");
  if (!b0 || D.getElementById("ld")) return;
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches, all = (s, r = D) => [...r.querySelectorAll(s)];
  D.head.append(Object.assign(D.createElement("style"), { textContent: "/*CSS*/" }));
  main.insertAdjacentHTML("afterend", "/*HTML*/");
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
