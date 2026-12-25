// 첫 화면(login.html) 안에서 돌아요. CSS(land.css)와 HTML(html.mjs), 키토(kito.js)는 build.mjs가 넣어요.
(() => {
  // 마지막 장면의 키토: 앱의 키토 인형(P3.kit)을 그대로 세우고, 몸짓 계산식만 옮겨 왔어요(public/so/tut.html의 GEST).
// 들어오면 만세 점프 → 손 흔들기, 그다음부터는 숨 쉬다가 손을 흔들어요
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
const pose = (t) => {
  if (t < .5) return idle(0);
  t -= .5;
  if (t < J) return jump(t / SL);
  t = (t - J) % (H + GAP);
  return t < H ? hi(t / SL) : idle(t - H);
};
const stand = (host) => {
  const P = window.P3 || parent.P3, parts = window.KPT || parent.KPT;
  if (!P?.kit || !parts) return null;
  const K = P.kit(window)(host, parts);
  let on = 0, t = 0, last = 0;
  const f = (n) => { if (!on) return; t += Math.min(.05, (n - last) / 1000); last = n; K.set(pose(t)); requestAnimationFrame(f); };
  K.set(idle(0));
  return { K, at: (x) => K.set(pose(x)), run(v) { if (v === on) return; on = v; if (v) { last = performance.now(); requestAnimationFrame(f); } } };
};

  const D = document, main = D.querySelector("main"), b0 = main?.querySelector(".b");
  if (!b0 || D.getElementById("ld")) return;
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches, all = (s, r = D) => [...r.querySelectorAll(s)];
  D.head.append(Object.assign(D.createElement("style"), { textContent: "/* 첫 화면 아래로 이어지는 소개. 첫 화면에 덧입히는 모양은 first.css에 있어요 */\n.op #ld{visibility:hidden}\n/* 아래로 내려가 있는 동안에는 첫 화면의 움직임을 쉬게 해요 */\n.away .dn *,.away main *{animation-play-state:paused!important}\n#ld{position:relative;z-index:2;overflow-x:clip;--n:#2A294F;--s:#4E5B88;--pw:clamp(176px,calc((100svh - 292px)*.547),296px)}\n#ld *{box-sizing:border-box}\n#ld .lb{display:block;font-size:20px;line-height:28px;color:var(--s)}\n#ld h2{font-weight:400;font-size:round(clamp(28px,8.72vw,34px),2px);line-height:1.3;color:var(--n);word-break:keep-all;text-wrap:balance;margin:4px 0 0}\n#ld .ds{font-size:20px;line-height:30px;color:var(--s);word-break:keep-all;text-wrap:balance;margin:8px 0 0}\n#ld .ph{position:relative;width:var(--pw);aspect-ratio:308/562;flex:none}\n#ld .sc{position:absolute;left:6.5%;top:3.56%;width:87%;height:92.88%;border-radius:calc(var(--pw)*.112);overflow:hidden;background:#D3E8F8}\n#ld .sc>*{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}\n#ld .ph>picture>img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}\n#ld .sk{position:absolute;pointer-events:none}\n#ld .sk svg,#ld .sk img{display:block;width:100%;overflow:visible}\n#ld .tk{animation:ld_tk var(--d,4s) calc(var(--i,0)*-1.1s) ease-in-out infinite}\n#ld .fo{animation:ld_fo 9s calc(var(--i,0)*-3s) ease-in-out infinite}\n@keyframes ld_tk{0%,100%{opacity:1}50%{opacity:.35}}\n@keyframes ld_fo{0%,100%{transform:translateY(-5px)}50%{transform:translateY(5px)}}\n#ld.mv .r{opacity:0;transform:translateY(12px)}\n#ld.mv .on .r{opacity:1;transform:none;transition:opacity .6s var(--k,0s) ease-out,transform .7s var(--k,0s) cubic-bezier(.2,.8,.2,1)}\n\n/* 세 장면. --gp는 앞 휴대폰의 끝에서 다음 글까지의 빈 자리예요 */\n#ld{--gp:round(clamp(120px,18svh,152px),2px);--ph:calc(var(--pw)*1.825);--ov:calc(var(--ph)*.5);--u:calc(var(--gp) + var(--ov));--l:calc(var(--gp) - 20px + var(--ov))}\n#ld .sec{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;gap:22px;padding:0 24px;margin-bottom:var(--gp);text-align:center}\n/* 하늘은 한 장으로 이어서 칠해요. 앞 휴대폰의 중간부터 어두워져서 글이 나올 때 밤이 되고, 밤 휴대폰의 중간부터 다시 밝아져요 */\n#ld .ng{z-index:1;--n:#fff;--s:#C9DDF3}\n#ld .ng .lb{color:#FEE597}\n#ld .ng::before{content:\"\";position:absolute;z-index:-1;left:0;right:0;top:calc(-1*var(--u));bottom:calc(20px - var(--gp));background:linear-gradient(180deg,#EAF5FD 0,#ECF1FC calc(var(--u)*.11),#EFEAF8 calc(var(--u)*.22),#F0E0F1 calc(var(--u)*.33),#E8D3EB calc(var(--u)*.43),#D3C2E4 calc(var(--u)*.53),#B5ADD9 calc(var(--u)*.63),#9295C9 calc(var(--u)*.73),#6D7AB3 calc(var(--u)*.83),#5165A0 calc(var(--u)*.92),#3E5488 var(--u),#2F4575 calc(var(--u)*1.14),#22375F calc(var(--u)*1.34),#22375F calc(100% - var(--l)*1.24),#2F4A79 calc(100% - var(--l)*1.08),#4A6A9D calc(100% - var(--l)*.9),#5D80B0 calc(100% - var(--l)*.77),#7698C6 calc(100% - var(--l)*.64),#92B2D8 calc(100% - var(--l)*.51),#ADCAE7 calc(100% - var(--l)*.38),#C5DDF3 calc(100% - var(--l)*.26),#D9EBFA calc(100% - var(--l)*.13),#EAF5FD 100%)}\n\n/* 첫 화면 끝에는 글 없이 기기 하나만 걸려요. --pk만큼 보여요 */\n#ld .ldh{--pw:clamp(228px,70vw,308px)}\n/* 그림을 다 받은 뒤에 살며시 나타나요 */\n#ld .ldh .ph{opacity:0;transition:opacity .5s ease-out}\n#ld .ldh.got .ph{opacity:1}\n/* 폭 600부터(펼친 폴드와 아이폰 듀오, 패드, PC)는 노트북에 PC 화면 */\n@media(min-width:600px){\n#ld,#ld .ldh{--pw:clamp(480px,min(calc((100svh - 300px)*1.555),calc(100vw - 64px)),960px)}\n#ld{--ph:calc(var(--pw)*.643)}\n#ld .ph{aspect-ratio:880/566}\n#ld .sc{left:6.36%;top:4.24%;width:87.28%;height:84.81%;border-radius:calc(var(--pw)*.023) calc(var(--pw)*.023) calc(var(--pw)*.014) calc(var(--pw)*.014)}\n}\n\n/* 마지막: 글, 언덕 위의 키토, 시작하기를 모아요. --g 버튼 아래의 빈 자리, --h 언덕 꼭대기에서 버튼까지 */\n#ld .end{--g:clamp(48px,10svh,96px);--h:clamp(64px,10svh,92px);--k:1.16;position:relative;z-index:1;overflow:hidden;text-align:center;padding:0 24px calc(var(--g) + 148px + var(--h) + 172px*var(--k) + clamp(20px,4.6svh,44px))}\n#ld .hl{position:absolute;left:50%;width:700px;margin-left:-350px;top:calc(100% - var(--g) - 148px - var(--h));height:auto;max-width:none}\n#ld .kt{position:absolute;left:50%;width:250px;height:250px;margin-left:-125px;bottom:calc(var(--g) + 148px + var(--h) - 48px*var(--k));transform:scale(var(--k));transform-origin:50% 100%}\n#ld .st{position:absolute;z-index:1;left:24px;right:24px;bottom:calc(var(--g) + 28px);max-width:336px;margin:0 auto}\n#ld .st .b{transform:none!important}\n#ld .st .b *{animation:none!important}\n#ld .st .cb>svg.ck,#ld .st .cb .kk{opacity:1}\n.gw.wait #ld .st .cb .kk{opacity:.4}\n\n@media(min-width:600px){#ld .hl{width:1500px;margin-left:-750px}}\n@media(max-height:700px) and (max-width:767px){#ld .end{--k:.94}}\n@media(min-width:768px){\n#ld h2{font-size:44px;line-height:1.28;margin-top:8px}#ld .ds{font-size:22px;line-height:34px;margin-top:14px}#ld .lb{font-size:22px;line-height:30px}\n#ld .sec{gap:26px}\n#ld .end{--k:1.18;--g:clamp(64px,10.5svh,110px);--h:clamp(72px,10.5svh,100px)}#ld .st{max-width:286px}}\n/* 넓고 낮은 화면(펼친 폴드와 듀오, 작은 노트북)에서도 제목부터 버튼 두 개까지 한눈에 보이게, 키토와 간격을 줄여요 */\n@media(min-width:600px) and (max-height:640px){#ld .end{--k:.9;--g:clamp(34px,6svh,38px);--h:clamp(58px,11svh,66px)}}\n@media(min-width:600px) and (max-height:560px){#ld .end{--k:.76}}\n@media(prefers-reduced-motion:reduce){#ld *{animation:none!important;transition:none!important}}\n" }));
  main.insertAdjacentHTML("afterend", "<div id=\"ld\">\n<section class=\"sec ldh\"><div class=\"ph\" aria-hidden=\"true\"><div class=\"sc\"><video muted playsinline loop preload=\"none\" tabindex=\"-1\" data-m=\"/land/mine-1.mp4\" data-mp=\"/land/mine-1.webp\" data-p=\"/land/mine-p-1.mp4\" data-pp=\"/land/mine-p-1.webp\" data-ms=\"/land/mine-r-1.webp\" data-ps=\"/land/mine-p-r-1.webp\"></video></div><picture><source media=\"(min-width:600px)\" data-srcset=\"/land/pc-1.webp\"><img data-src=\"/land/phone-1.webp\" alt=\"\"></picture></div></section>\n<section class=\"sec rv\"><div class=\"tx\"><span class=\"lb r\">일주일 동안</span><h2 class=\"r\" style=\"--k:.06s\">한 주에 사진 한 장만 올려요</h2><p class=\"ds r\" style=\"--k:.14s\">매주 새로운 주제가 하나 나와요. 그 주 안에 아무 때나 올리면 돼요.</p></div><div class=\"ph\" aria-hidden=\"true\"><div class=\"sc\"><video muted playsinline loop preload=\"none\" tabindex=\"-1\" data-m=\"/land/up-1.mp4\" data-mp=\"/land/up-2.webp\" data-p=\"/land/up-p-1.mp4\" data-pp=\"/land/up-p-1.webp\"></video></div><picture><source media=\"(min-width:600px)\" data-srcset=\"/land/pc-1.webp\"><img data-src=\"/land/phone-1.webp\" alt=\"\"></picture></div></section>\n<section class=\"sec ng rv\"><i class=\"sk fo\" style=\"left:9%;top:calc(var(--gp)*-.84);width:72px;--i:0\"><img data-src=\"/land/pl20-1.webp\" alt=\"\"></i><i class=\"sk fo\" style=\"right:11%;top:calc(var(--gp)*-.62);width:54px;--i:1\"><img data-src=\"/land/pl34-1.webp\" alt=\"\"></i><i class=\"sk tk\" style=\"left:38%;top:calc(var(--gp)*-.44);width:14px;--i:1;--d:5s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#fff\"/></svg></i><i class=\"sk tk\" style=\"right:34%;top:calc(var(--gp)*-.24);width:16px;--i:2;--d:6s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#FEE597\"/></svg></i><i class=\"sk fo\" style=\"right:10%;top:calc(100% + var(--gp)*.26);width:62px;--i:2\"><img data-src=\"/land/pl62-1.webp\" alt=\"\"></i><i class=\"sk tk\" style=\"left:18%;top:calc(100% + var(--gp)*.2);width:14px;--i:1;--d:5s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#fff\"/></svg></i><i class=\"sk tk\" style=\"left:34%;top:calc(100% + var(--gp)*.52);width:14px;--i:3;--d:4s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#fff\"/></svg></i><i class=\"sk tk\" style=\"left:7%;top:1.2%;width:18px;--i:0;--d:4s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#FEE597\"/></svg></i><i class=\"sk tk\" style=\"right:4%;top:5%;width:14px;--i:1;--d:5s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#A5D3F7\"/></svg></i><i class=\"sk tk\" style=\"left:5%;top:46%;width:12px;--i:2;--d:6s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#A5D3F7\"/></svg></i><i class=\"sk tk\" style=\"right:5%;top:58%;width:18px;--i:3;--d:4s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#FEE597\"/></svg></i><i class=\"sk tk\" style=\"left:9%;top:88%;width:14px;--i:4;--d:5s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#A5D3F7\"/></svg></i><i class=\"sk tk\" style=\"right:12%;top:92%;width:12px;--i:5;--d:6s\"><svg viewBox=\"0 0 14 14\"><path d=\"M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z\" fill=\"#A5D3F7\"/></svg></i><div class=\"tx\"><span class=\"lb r\">일요일 밤 9시</span><h2 class=\"r\" style=\"--k:.06s\">사진이 모여 행성이 돼요</h2><p class=\"ds r\" style=\"--k:.14s\">친구들과 올린 사진으로 이번 주 행성이 태어나요.</p></div><div class=\"ph\" aria-hidden=\"true\"><div class=\"sc\"><video muted playsinline loop preload=\"none\" tabindex=\"-1\" data-m=\"/land/born-1.mp4\" data-mp=\"/land/born-1.webp\" data-p=\"/land/born-p-1.mp4\" data-pp=\"/land/born-p-1.webp\"></video></div><picture><source media=\"(min-width:600px)\" data-srcset=\"/land/pc-1.webp\"><img data-src=\"/land/phone-1.webp\" alt=\"\"></picture></div></section>\n<section class=\"sec rv\"><div class=\"tx\"><span class=\"lb r\">행성을 열면</span><h2 class=\"r\" style=\"--k:.06s\">친구들의 한 주가 보여요</h2><p class=\"ds r\" style=\"--k:.14s\">마음도 남겨 보세요. 한마디는 그 친구에게만 보여요.</p></div><div class=\"ph\" aria-hidden=\"true\"><div class=\"sc\"><video muted playsinline loop preload=\"none\" tabindex=\"-1\" data-m=\"/land/view-2.mp4\" data-mp=\"/land/view-2.webp\" data-p=\"/land/view-p-2.mp4\" data-pp=\"/land/view-p-2.webp\"></video></div><picture><source media=\"(min-width:600px)\" data-srcset=\"/land/pc-1.webp\"><img data-src=\"/land/phone-1.webp\" alt=\"\"></picture></div></section>\n<section class=\"end rv\"><div class=\"et\"><h2 class=\"r\">별거 아닌 사진도 괜찮아요</h2><p class=\"ds r\" style=\"--k:.08s\">좋아요 수도, 댓글 수도 없어요.</p></div><img class=\"hl\" data-src=\"/land/hill-1.webp\" alt=\"\"><div class=\"kt\" aria-hidden=\"true\"></div><div class=\"st\"></div></section></div>");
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
  let woke = 0;
  const wake = () => {
    if (woke) return;
    woke = 1;
    pics(ld);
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

  // 마지막 장면의 키토는 보일 때만 움직여요
  const kt = stand(ld.querySelector(".kt"));
  window.LDK = kt;
  if (!RM && kt) new IntersectionObserver((L) => L.forEach((e) => kt.run(e.isIntersecting ? 1 : 0)), { threshold: 0.9, rootMargin: "0px 0px -16% 0px" }).observe(ld.querySelector(".kt"));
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
