// 액세서리를 접어 둔 동안(12/25 금)에는 나도 친구도 별 목도리를 둘러요. 몸과 얼굴 둘 다 봐요
import { flow } from "./flow.mjs";
await flow("sf", "s=home&k=up", { pre: "localStorage.so_al=1;window.ST_=0" }, async (p) => {
  await p.ready(); await p.tw(3);
  const say = (n, a) => console.log(a === "true" ? "좋음" : "!!", n, a);
  say("내 몸", await p.app("String(U.wear.hd=='hd_scf'&&getComputedStyle(KA(AN_)[1].e.band).visibility=='visible')"));
  say("내 얼굴", await p.app("String(meF(74).includes(parent.P3.fc.k))"));
  say("친구 얼굴", await p.app("String(FL.length>1&&FL.every(f=>FW_(f[0]).hd=='hd_scf'&&avB(f[0],90).includes(parent.P3.fc[f[1]])))"));
  await p.app("nav('fr')"); await p.tw(2); await p.snap();
});
