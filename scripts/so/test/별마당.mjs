// 별마당: 지금은 프로필만 있어요(12/25 금). 데려오기, 바꾸기, 저장이 안 되면 되돌아가기
import { flow } from "./flow.mjs";
await flow("n_yd", "s=home&k=up", { pre: "localStorage.so_al=1;window.ST_=0" }, async (p) => {
  await p.ready(); await p.tw(3); await p.app("U.st=500;nav('yard')"); await p.tw(1.8); await p.snap();
  const say = (n, a, b) => console.log(a === JSON.stringify(b) ? "좋음" : "!!", n, a);
  say("갈래", await p.app("JSON.stringify([...QA('#tabs .ch')].map(e=>e.textContent+(e.tagName=='BUTTON'?'':'(못 누름)')))"), ["프로필", "준비 중(못 누름)"]);
  say("파는 것", await p.app("JSON.stringify([...QA('#ygi .it')].map(e=>e.dataset.i))"), ["pf_k", "pf_m", "pf_c"]);
  await p.app("pickI('pf_m')"); await p.wait(100); await p.tw(0.8); await p.snap();
  await p.app("buy(IT.find(q=>q.id=='pf_m'))"); await p.wait(500); await p.tw(3); await p.snap();
  // 스타는 시험용 서버의 100에서 400을 뺀 값(0)이 와요
  say("데려온 뒤", await p.app("JSON.stringify([U.st,U.own.has('pf_m'),U.wear.pf,U.wear.hd])"), [0, true, "m", "hd_scf"]);
  await p.ev("window.BAD='wear'"); await p.app("pickI('pf_k')"); await p.wait(900); await p.tw(1);
  say("저장이 안 되면 되돌아감", await p.app("JSON.stringify(U.wear.pf)"), "m"); await p.ev("window.BAD=0");
  await p.app("pickI('pf_k')"); await p.wait(900); await p.tw(1); say("키토로 바꿈", await p.app("JSON.stringify(U.wear.pf)"), "k");
  await p.app("nav('home')"); await p.tw(1.5); await p.app("nav('yard')"); await p.tw(1.5); await p.app("pfSheet()"); await p.tw(1); await p.snap();
});
