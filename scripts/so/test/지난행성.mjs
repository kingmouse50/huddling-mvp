import{flow}from"./flow.mjs";
await flow("pa","s=home&k=past",{},async p=>{
 await p.ready();await p.snap();console.log("지난 홈",await p.st());
 await p.app("nav('tbl')");await p.tw(2);await p.snap();
 await p.app("openPl(U.last)");await p.wait(300);await p.tw(3);await p.snap();console.log(await p.st());
 console.log("내 사진 단추",await p.in("rv","JSON.stringify([...document.querySelectorAll('button')].map(b=>b.id+':'+b.textContent.trim().slice(0,12)).slice(0,30))"));
 await p.app("SH_.rv?.('mine')");await p.tw(1);await p.snap();console.log(await p.st());
});
