import{flow}from"./flow.mjs";
const K=process.argv[2]||"none",bad=(t,...v)=>console.log("!!",t,...v);
// 모인 사진이 없는 주: 행성이 태어나지 않고 씨앗이 고개를 떨궈요. 그 주는 '행성' 탭에 없고, 서버에는 본 것으로 적혀요
if(K=="none")await flow("dry","s=home&k=none",{},async p=>{
 await p.ready();await p.tw(6);await p.snap();const a=JSON.parse(await p.app("JSON.stringify({view,t:$('dt').textContent,n:$('dn').textContent,b:$('btn').innerText.trim(),r:E.rt.o,d:E.pl.o})"));console.log("켰을 때",JSON.stringify(a));
 if(a.view!="dry"||a.t!="이번에는 태어나지 못했어요"||a.b!="새 씨앗 보러 가기"&&!/소우주 보기/.test(a.b)||a.d>.02)bad("빈 주 장면이 아니에요");
 if(/"reveal"/.test(await p.log_()))bad("보기 전에 본 것으로 적었어요");
 await p.click("app","#btn");await p.wait(200);await p.tw(3.5);await p.snap();const b=JSON.parse(await p.app("JSON.stringify({view,last:U.last,lq:U.lq,c:U.mo.flatMap(m=>m.c).filter(c=>c.no).length,p:U.mo.flatMap(m=>m.c).filter(c=>c.p!=null).length,ph:U.phase,st:U.st})"));console.log("다음",JSON.stringify(b),await p.log_());
 if(b.view!="done"||b.last||!b.lq||b.c!=1||b.p||b.st!=100)bad("다음 주로 넘어간 모양이 달라요");if(!/"reveal",\{"id":14\}/.test(await p.log_()))bad("서버에 알리지 않았어요");if(/weekgift/.test(await p.log_()))bad("선물을 받았어요");
 await p.app("nav('home')");await p.tw(2);await p.snap();await p.app("nav('tbl')");await p.tw(1.5);await p.snap();const c=await p.app("JSON.stringify([view,+E.v_t0.o.toFixed(1),+E.tb.o.toFixed(1)])");if(c!='["tbl",1,1]')bad("행성 탭에 말풍선이 없어요",c);
 const v=JSON.parse(await p.app("JSON.stringify([[...document.querySelectorAll('#tbl .ce')].filter(e=>e.offsetWidth).map(e=>[e.className.includes('vac'),e.innerText.trim()]),seedQ(),CE[seedQ()]?.w,document.querySelector('#v_t0 .say').innerText])"));console.log("행성 탭",JSON.stringify(v));
 if(v[0].length!=1||!v[0][0][0]||v[0][0][1]!=v[2]+"주차")bad("이번 주의 빈 자리 하나만 보여야 해요")});
// 튜토리얼을 처음 마치면 0에서 500. 중간에 서버의 숫자(500)를 다시 받아도 두 번 더해지지 않아요. 다시 보기로는 안 받아요
if(K=="gift")await flow("tgf","s=tut&k=first",{},async p=>{
 await p.until("[...document.querySelectorAll('#dev>iframe')].some(f=>f.src.includes('/so/tut.html')&&f.contentWindow.TUT)&&!!"+p.F("app")+".API",15000);await p.wait(600);
 await p.ev("{const f=SO_CALL;SO_CALL=(u,o)=>f(u,o).then(r=>{if(r.d)r.d.st=500;return r})}PRE_.home();PRE_.gone()");await p.wait(400);await p.app("BACK_()");await p.wait(400);await p.tw(.5);const a=await p.app("U.st");
 await p.tw(2);await p.snap();await p.tw(3);await p.snap();const b=await p.app("U.st");console.log("받기 전",a,"뒤",b,await p.log_());if(a!==0||b!==500)bad("0에서 500이 아니에요",a,b);
 if(!/"tut"/.test(await p.log_()))bad("튜토리얼을 마친 것을 알리지 않았어요");await p.tw(5);await p.snap();
 await p.app("nav('yard')");await p.tw(1.6);await p.snap();if(await p.app("cat")!="pf")bad("프로필 탭이 먼저 열리지 않아요");});
