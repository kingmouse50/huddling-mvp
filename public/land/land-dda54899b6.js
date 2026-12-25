// 첫 화면(login.html) 안에서 돌아요. CSS와 HTML은 build.mjs가 넣어요.
(() => {
  const D = document, main = D.querySelector("main"), b0 = main?.querySelector(".b");
  if (!b0 || D.getElementById("ld")) return;
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches, all = (s, r = D) => [...r.querySelectorAll(s)];
  D.head.append(Object.assign(D.createElement("style"), { textContent: "/* 첫 화면은 그대로 두고, 아래로 이어지게만 풀어요 */\nhtml{scroll-behavior:smooth;background:#EAF5FD;overflow-x:clip!important;overflow-y:auto!important}\nbody.sky{overflow:visible!important}\n.deco{position:absolute!important;height:100vh;height:100dvh;inset:0 0 auto!important}\n/* 시안에만 쓰던 자판 그림이 랜딩 위에 겹치지 않게 */\n.kbd{display:none!important}\nhtml:has(body.op){overflow:hidden!important}\n.op #ld,.op .dwn{visibility:hidden}\n/* 아래로 내려가 있는 동안에는 첫 화면의 움직임을 쉬게 해요 */\n.away .dn *,.away main *{animation-play-state:paused!important}\n.dwn{position:absolute!important;left:50%;top:calc(100dvh - 46px);width:64px!important;height:44px;margin-left:-32px;z-index:3;display:grid;place-items:center;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;animation:ld_in .5s 1.4s both}\n.dwn img{width:36px;display:block;animation:ld_dw 3.2s ease-in-out infinite}\n@keyframes ld_in{from{opacity:0}}\n@keyframes ld_dw{0%,100%{transform:translateY(-2px)}50%{transform:translateY(4px)}}\n\n#ld{position:relative;z-index:2;overflow-x:clip;--n:#2A294F;--s:#4E5B88;--pw:clamp(176px,calc((100svh - 292px)*.547),296px)}\n#ld *{box-sizing:border-box}\n#ld .lb{display:block;font-size:20px;line-height:28px;color:var(--s)}\n#ld h2{font-weight:400;font-size:round(clamp(28px,8.72vw,34px),2px);line-height:1.3;color:var(--n);word-break:keep-all;text-wrap:balance;margin:4px 0 0}\n#ld .ds{font-size:20px;line-height:30px;color:var(--s);word-break:keep-all;text-wrap:balance;margin:8px 0 0}\n#ld .ph{position:relative;width:var(--pw);aspect-ratio:308/562;flex:none}\n#ld .sc{position:absolute;left:6.5%;top:3.56%;width:87%;height:92.88%;border-radius:calc(var(--pw)*.112);overflow:hidden;background:#D3E8F8}\n#ld .sc>*{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}\n#ld .ph>img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}\n#ld .sk{position:absolute;pointer-events:none}\n#ld .sk svg,#ld .sk img{display:block;width:100%;overflow:visible}\n#ld .tk{animation:ld_tk var(--d,4s) calc(var(--i,0)*-1.1s) ease-in-out infinite}\n#ld .fo{animation:ld_fo 9s calc(var(--i,0)*-3s) ease-in-out infinite}\n@keyframes ld_tk{0%,100%{opacity:1}50%{opacity:.35}}\n@keyframes ld_fo{0%,100%{transform:translateY(-5px)}50%{transform:translateY(5px)}}\n#ld.mv .r{opacity:0;transform:translateY(12px)}\n#ld.mv .on .r{opacity:1;transform:none;transition:opacity .6s var(--k,0s) ease-out,transform .7s var(--k,0s) cubic-bezier(.2,.8,.2,1)}\n\n/* 세 장면과, 그 사이에 하늘이 바뀌는 곳 */\n#ld .sec{position:relative;z-index:1;min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:48px 24px;text-align:center;background:#EAF5FD}\n#ld .ng{background:#22375F;--n:#fff;--s:#C9DDF3}\n#ld .ng .lb{color:#FEE597}\n/* 이웃한 면이 위아래로 2픽셀씩 덮어서, 높이가 딱 떨어지지 않아도 밤 색이 새지 않아요 */\n#ld .bnd{position:relative;height:round(clamp(220px,34svh,320px),2px);margin:-2px 0}\n#ld .b1{background:linear-gradient(180deg,#EAF5FD 0%,#F3EAF6 22%,#FBDDEA 40%,#CDBBE2 58%,#7C85BC 76%,#3C5185 91%,#22375F 100%) 0 0/100% 100% no-repeat}\n#ld .b2{background:linear-gradient(180deg,#22375F 0%,#3F5F94 20%,#7FA6D3 44%,#BFDCF3 70%,#EAF5FD 100%) 0 0/100% 100% no-repeat}\n\n/* 마지막: 언덕 위의 키토와 시작하기 */\n#ld .end{position:relative;height:max(100svh,600px);overflow:hidden;text-align:center;padding:clamp(40px,8svh,72px) 24px 0}\n#ld .hl{position:absolute;left:50%;width:700px;margin-left:-350px;top:calc(100% - 330px);height:auto;max-width:none}\n#ld .kt{position:absolute;left:50%;width:112px;margin-left:-56px;top:calc(100% - 502px);transform-origin:50% 100%;animation:ld_kt 5s ease-in-out infinite}\n@keyframes ld_kt{0%,100%{transform:rotate(-1.4deg)}50%{transform:rotate(1.4deg)}}\n#ld .st{position:absolute;left:24px;right:24px;bottom:40px;max-width:336px;margin:0 auto}\n#ld .st .b{transform:none!important}\n#ld .st .b *{animation:none!important}\n#ld .st .cb>svg.ck,#ld .st .cb .kk{opacity:1}\n.gw.wait #ld .st .cb .kk{opacity:.4}\n\n@media(max-height:700px) and (max-width:767px){\n#ld .hl{top:calc(100% - 270px)}#ld .kt{top:calc(100% - 416px);width:96px;margin-left:-48px}#ld .st{bottom:28px}}\n@media(min-width:768px){\n.dwn{top:calc(100dvh - 64px)}\n#ld{--pw:clamp(240px,calc((100svh - 150px)*.547),340px)}\n#ld h2{font-size:44px;line-height:1.28;margin-top:8px}#ld .ds{font-size:22px;line-height:34px;margin-top:14px}#ld .lb{font-size:22px;line-height:30px}\n#ld .sec{flex-direction:row;gap:clamp(56px,9vw,132px);text-align:left}#ld .sec .tx{width:430px}\n#ld .end{height:max(100svh,770px);padding-top:clamp(48px,11svh,110px)}#ld .hl{width:1500px;margin-left:-750px;top:calc(100% - 340px)}#ld .kt{width:128px;margin-left:-64px;top:calc(100% - 536px)}#ld .st{bottom:56px;max-width:286px}}\n@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}#ld *,.dwn,.dwn img{animation:none!important;transition:none!important}}\n" }));
  main.insertAdjacentHTML("afterend", "<button class=\"dwn\" type=\"button\" aria-label=\"소우주 소개 보기\"><img src=\"/land/chev-1.webp\" alt=\"\"></button><div id=\"ld\">\n<section class=\"sec rv\"><div class=\"tx\"><span class=\"lb r\">일주일 동안</span><h2 class=\"r\" style=\"--k:.06s\">한 주에 사진 한 장만 올려요</h2><p class=\"ds r\" style=\"--k:.14s\">매주 새로운 주제가 하나 나와요. 그 주 안에 아무 때나 올리면 돼요.</p></div><div class=\"ph\" aria-hidden=\"true\"><div class=\"sc\"><video muted playsinline loop preload=\"none\" tabindex=\"-1\" data-src=\"/land/up-1.mp4\" data-poster=\"/land/up-1.webp\"></video></div><img data-src=\"/land/phone-1.webp\" alt=\"\"></div></section>\n<div class=\"bnd b1\" aria-hidden=\"true\"><i class=\"sk fo\" style=\"left:12%;top:8%;width:84px;--i:0\"><img data-src=\"/land/pl20-1.webp\" alt=\"\"></i><i class=\"sk fo\" style=\"right:14%;top:40%;width:60px;--i:1\"><img data-src=\"/land/pl34-1.webp\" alt=\"\"></i><i class=\"sk tk\" style=\"left:30%;top:66%;width:14px;--i:1;--d:5s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#fff\"/></svg></i><i class=\"sk tk\" style=\"right:34%;top:82%;width:18px;--i:2;--d:6s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#FEE597\"/></svg></i></div>\n<section class=\"sec ng rv\"><i class=\"sk tk\" style=\"left:7%;top:8%;width:18px;--i:0;--d:4s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#FEE597\"/></svg></i><i class=\"sk tk\" style=\"right:4%;top:5%;width:14px;--i:1;--d:5s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#A5D3F7\"/></svg></i><i class=\"sk tk\" style=\"left:5%;top:46%;width:12px;--i:2;--d:6s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#A5D3F7\"/></svg></i><i class=\"sk tk\" style=\"right:5%;top:58%;width:18px;--i:3;--d:4s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#FEE597\"/></svg></i><i class=\"sk tk\" style=\"left:9%;top:88%;width:14px;--i:4;--d:5s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#A5D3F7\"/></svg></i><i class=\"sk tk\" style=\"right:12%;top:92%;width:12px;--i:5;--d:6s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#A5D3F7\"/></svg></i><div class=\"tx\"><span class=\"lb r\">일요일 밤 9시</span><h2 class=\"r\" style=\"--k:.06s\">사진이 모여 행성이 돼요</h2><p class=\"ds r\" style=\"--k:.14s\">친구들과 올린 사진으로 이번 주 행성이 태어나요.</p></div><div class=\"ph\" aria-hidden=\"true\"><div class=\"sc\"><video muted playsinline loop preload=\"none\" tabindex=\"-1\" data-src=\"/land/born-1.mp4\" data-poster=\"/land/born-1.webp\"></video></div><img data-src=\"/land/phone-1.webp\" alt=\"\"></div></section>\n<div class=\"bnd b2\" aria-hidden=\"true\"><i class=\"sk tk\" style=\"left:16%;top:10%;width:14px;--i:1;--d:5s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#A5D3F7\"/></svg></i><i class=\"sk fo\" style=\"right:16%;top:44%;width:72px;--i:2\"><img data-src=\"/land/pl62-1.webp\" alt=\"\"></i><i class=\"sk tk\" style=\"left:28%;top:64%;width:14px;--i:3;--d:4s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#fff\"/></svg></i></div>\n<section class=\"sec rv\"><div class=\"tx\"><span class=\"lb r\">행성을 열면</span><h2 class=\"r\" style=\"--k:.06s\">친구들의 한 주가 보여요</h2><p class=\"ds r\" style=\"--k:.14s\">마음도 남겨 보세요. 한마디는 그 친구에게만 보여요.</p></div><div class=\"ph\" aria-hidden=\"true\"><div class=\"sc\"><video muted playsinline loop preload=\"none\" tabindex=\"-1\" data-src=\"/land/view-1.mp4\" data-poster=\"/land/view-1.webp\"></video></div><img data-src=\"/land/phone-1.webp\" alt=\"\"></div></section>\n<section class=\"end rv\"><h2 class=\"r\">별거 아닌 사진도 괜찮아요</h2><p class=\"ds r\" style=\"--k:.08s\">좋아요 수도, 댓글 수도 없어요.</p><img class=\"hl\" data-src=\"/land/hill-1.webp\" alt=\"\"><img class=\"kt\" data-src=\"/land/kito-1.webp\" alt=\"\"><div class=\"st\"></div></section></div>");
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
