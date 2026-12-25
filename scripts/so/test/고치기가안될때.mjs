import{flow}from"./flow.mjs";
await flow("b2","s=home&k=done",{},async p=>{
 await p.ready();await p.ev("window.BAD=1");await p.click("app","#p0");await p.wait(700);await p.tw(1.8);
 await p.in("up","$('tx').value='글만 바꿈';$('tx').dispatchEvent(new Event('input',{bubbles:true}))");await p.tw(.4);await p.click("up","#nb");
 for(let i=0;i<8;i++){await p.wait(250);console.log(i,await p.in("up","JSON.stringify({msg,sending,T,mt:$('mt')?.textContent})"))}await p.snap()});
