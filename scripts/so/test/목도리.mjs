// 별 목도리: 처음에는 두르고 있고, 다른 액세서리를 고르면 벗고, 다시 고르면 둘러요(12/25 금). 몸과 얼굴 둘 다 봐요
import { flow } from "./flow.mjs";
await flow("sf", "s=home&k=up", { pre: "localStorage.so_al=1;window.ST_=0" }, async (p) => {
  await p.ready(); await p.tw(3); await p.app("nav('yard')"); await p.tw(1.8);
  const see = async (n, want) => {
    const g = await p.app("JSON.stringify([U.wear.hd,getComputedStyle(KA(AN_)[1].e.band).visibility=='visible',meF(74).includes(parent.P3.fc.k),QA('#ygi .on').map(e=>e.dataset.i).join()])");
    console.log(g === JSON.stringify(want) ? "좋음" : "!!", n, g);
  };
  await see("처음에는 두름", ["hd_scf", true, true, "hd_scf"]); await p.snap();
  await p.app("pickI('hd_rib')"); await p.tw(0.6); await see("리본을 입어 보는 동안 몸만 벗음", ["hd_scf", false, true, "hd_scf"]);
  await p.app("buy(IT.find(q=>q.id=='hd_rib'))"); await p.wait(500); await p.tw(3); await see("리본을 데려오면 벗음", ["hd_rib", false, false, "hd_rib"]); await p.snap();
  await p.app("pickI('hd_scf')"); await p.wait(700); await p.tw(1); await see("다시 두르면 리본을 벗음", ["hd_scf", true, true, "hd_scf"]);
  await p.app("pickI('hd_scf')"); await p.wait(700); await p.tw(1); await see("한 번 더 누르면 아무것도 안 씀", ["", false, false, ""]); await p.snap();
  const L = await p.log_(); if (!/"wear",\{"k":"hd","v":"hd_scf"\}.*"wear",\{"k":"hd","v":""\}/.test(L)) console.log("!! 서버에 알리지 않았어요", L);
});
