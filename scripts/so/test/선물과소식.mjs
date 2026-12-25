import{flow}from"./flow.mjs";
const K=process.argv[2]||"nogift";
// 크리스마스 행성을 다 본 뒤, 새 소식 알람벨, 프로필 동물 바꾸기
// 산타 모자 선물은 미뤘어요(12/25 금). 선물 없이 바로 새 씨앗으로 가고, 서버에도 달라고 하지 않아요
if(K=="nogift")await flow("gz","s=home&k=ready",{pre:"localStorage.so_al=1"},async p=>{
 await p.ready();await p.tw(3);
 await p.click("app","#sdb");await p.wait(200);await p.tw(9);
 await p.click("app","#btn");await p.wait(200);await p.tw(3.5);
 for(let i=0;i<2;i++){await p.in("rv","next(1)");await p.tw(1.6)}
 await p.wait(300);await p.tw(6);const v=await p.app("view");console.log("다 본 뒤",v);await p.snap();
 if(v!=="done"&&v!=="home")console.log("!! 새 씨앗으로 가지 않았어요:",v);
 const w=await p.app("JSON.stringify([U.wear.hd,U.own.has('hd_snt')])"),L=await p.log_();console.log(w,L);if(w!=='["hd_scf",false]'||/weekgift/.test(L))console.log("!! 선물을 받았어요");
 await p.wait(400);await p.tw(5);await p.snap();
});
// 다시 열 때를 위해 남겨 둔 시험: 선물이 켜져 있으면 모자를 받아 써요
if(K=="gift")await flow("gn","s=home&k=ready",{pre:"localStorage.so_al=1"},async p=>{
 await p.ready();await p.app("GIFT_OFF=0");await p.tw(3);
 await p.click("app","#sdb");await p.wait(200);await p.tw(9);
 await p.click("app","#btn");await p.wait(200);await p.tw(3.5);
 for(let i=0;i<2;i++){await p.in("rv","next(1)");await p.tw(1.6)}
 await p.wait(300);await p.tw(6);const v=await p.app("view");console.log("다 본 뒤",v);await p.snap();
 if(v!=="snt")console.log("!! 선물 장면이 안 나와요:",v);
 await p.click("app","#btn");await p.wait(400);await p.tw(3);await p.snap();
 const w=await p.app("JSON.stringify([U.wear.hd,U.own.has('hd_snt')])");console.log("쓴 뒤",w,await p.log_());if(w!=='["hd_snt",true]')console.log("!! 모자를 쓰지 않았어요");
 const L=await p.log_();if(!/"weekgift",\{"id":14\}/.test(L)||!/"wear",\{"k":"hd","v":"hd_snt"\}/.test(L))console.log("!! 서버에 알리지 않았어요");
});
// 못 받았을 때: 쓰지 않은 것으로 돌아가요
if(K=="lost")await flow("gb","s=home&k=ready",{pre:"localStorage.so_al=1"},async p=>{
 await p.ready();await p.app("GIFT_OFF=0");await p.tw(3);await p.click("app","#sdb");await p.wait(200);await p.tw(9);await p.click("app","#btn");await p.wait(200);await p.tw(3.5);
 for(let i=0;i<2;i++){await p.in("rv","next(1)");await p.tw(1.6)}await p.wait(300);await p.tw(6);await p.ev("window.BAD='weekgift'");
 await p.click("app","#btn");await p.wait(500);await p.tw(2);await p.snap();const w=await p.app("JSON.stringify([U.wear.hd||'0',U.own.has('hd_snt')])");console.log("못 받은 뒤",w);if(!/^\["hd_scf",false\]$/.test(w))console.log("!! 되돌아가지 않았어요",w);
});
if(K=="animal")await flow("ga","s=home&k=up",{pre:"window.ST_=100"},async p=>{
 await p.ready();await p.app("U.st=500;nav('yard')");await p.tw(1.5);await p.app("setCat('pf')");await p.tw(.6);await p.snap();
 // 고르자마자 바로 데려와도 쓴 것이 벗겨지지 않아요
 await p.app("pickI('pf_m');buy(IT.find(q=>q.id=='pf_m'))");await p.wait(1200);await p.tw(2.4);await p.snap();const L=await p.log_(),w=await p.app("JSON.stringify([U.wear.pf,U.st,U.own.has('pf_m')])");console.log("마스",w,L);
 if(w!=='["m",100,true]')console.log("!! 데려온 동물이 아니에요",w);if(/"wear"/.test(L))console.log("!! 산 것을 다시 저장했어요",L);
 await p.app("nav('home')");await p.tw(3);await p.snap();await p.app("nav('set')");await p.tw(2);await p.snap();
 await p.app("nav('yard')");await p.tw(1.5);await p.app("setCat('pf')");await p.tw(.6);await p.app("pickI('pf_k')");await p.wait(900);await p.tw(1);if(!/"wear",\{"k":"pf","v":"k"\}/.test(await p.log_()))console.log("!! 키토로 바꾼 것이 저장되지 않았어요");await p.snap();
});
if(K=="news")await flow("gw","s=home&k=up",{},async p=>{
 await p.ready();await p.tw(5);await p.snap();console.log("소식",await p.app("JSON.stringify(NWS.L.map(q=>[q.k,q.n,q.w,q.z]))"),"노란 점",await p.app("NWS.n"));
 if(await p.app("NWS.n")!==1)console.log("!! 새 소식 표시가 없어요");
 await p.click("app","#nb");await p.wait(100);await p.tw(1.6);await p.snap();await p.app("closeSheet()");await p.tw(1.2);await p.snap();
 if(await p.app("NWS.n")!==0)console.log("!! 본 뒤에도 표시가 남아요");
});
