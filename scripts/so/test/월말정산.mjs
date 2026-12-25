import{flow}from"./flow.mjs";
const K=process.argv[2];
await flow("n_"+K,"s=home&k="+K,{pre:"localStorage.so_al=1"},async p=>{
 await p.ready();await p.tw(3);await p.snap();await p.click("app","#sdb");await p.wait(200);await p.tw(9);console.log("태어남",await p.st());
 await p.app("openPl(U.last)");await p.wait(200);await p.tw(3.5);await p.in("rv","next(1)");await p.tw(1);await p.in("rv","next(1)");await p.wait(200);await p.tw(2);console.log("다 본 뒤",await p.st(),await p.app("JSON.stringify({i:MN.i,g:MN.D?.gift?.t,h:MN.D?.h1})"));
 for(let i=0;i<5;i++){await p.tw(4);if(i%2==0)await p.snap()}
 console.log(await p.app("JSON.stringify({view,fin:MN.fin,own:[...U.own],yd:U.wear.yd,ms:[...U.ms],b:$('btn').innerText})"));console.log(await p.log_());
 const G=await p.app("U.wear.yd");if(G!==(K=="month"?"yd_snm":""))console.log("!! 선물이 달라요:",G);
 await p.click("app","#btn");await p.wait(200);await p.tw(3);await p.snap();await p.app("nav('home')");await p.tw(2);await p.app("nav('yard')");await p.tw(1.5);await p.app("cat='yd';yTabs();yCards()");await p.tw(.6);await p.snap();console.log("별마당 마당 칸",await p.app("$('ygi').innerText.replace(/\\s+/g,' ')"),await p.st());
});
