// 첫 화면(login.html) 안에서 돌아요. CSS와 HTML은 build.mjs가 넣어요.
(() => {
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
  let woke = 0;
  const wake = () => {
    if (woke) return;
    woke = 1;
    for (const e of all("[data-src]", ld)) if (e.tagName === "IMG") e.src = e.dataset.src;
    if (RM) for (const v of V) v.replaceWith(Object.assign(new Image(), { src: v.dataset.poster, alt: "" }));
    else for (const v of V) v.poster = v.dataset.poster;
  };
  const load = (v) => {
    if (!v || v.src || RM) return;
    v.src = v.dataset.src;
    v.preload = "auto";
  };
  setTimeout(wake, 2500);
  const roll = () => {
    if (scrollY > 8) {
      wake();
      load(V[0]);
    }
    D.documentElement.classList.toggle("away", scrollY > innerHeight);
  };
  addEventListener("scroll", roll, { passive: true });

  D.querySelector(".dwn").onclick = () => {
    wake();
    load(V[0]);
    ld.scrollIntoView({ behavior: RM ? "auto" : "smooth" });
  };
  if (!RM) {
    ld.classList.add("mv");
    const on = new IntersectionObserver((L) => L.forEach((e) => e.isIntersecting && e.target.classList.add("on")), { threshold: 0.35 });
    sec.forEach((e) => on.observe(e));
    // 보일 때만 처음부터 틀어요. 다음 영상은 앞 영상이 보일 때 미리 받아요
    const vi = new IntersectionObserver((L) => L.forEach(({ target: v, isIntersecting }) => {
      if (!isIntersecting) return v.pause();
      wake();
      load(v);
      load(V[V.indexOf(v) + 1]);
      if (!v.paused) return;
      if (v.readyState) v.currentTime = 0;
      v.play()?.catch(() => {});
    }), { threshold: 0.45 });
    V.forEach((v) => vi.observe(v));
  }
  roll();
})();
