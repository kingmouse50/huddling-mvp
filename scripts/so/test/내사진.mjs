import{flow}from"./flow.mjs";
await flow("my","s=home&k=past",{},async p=>{
 await p.ready();await p.app("openPl(U.last)");await p.wait(300);await p.tw(3);
 await p.click("rv","#mt");await p.wait(300);await p.tw(2.5);await p.snap();console.log(await p.st());
 console.log(await p.in("my","JSON.stringify([...document.querySelectorAll('button,input,textarea')].map(b=>b.tagName+'#'+b.id+'.'+b.className+':'+(b.textContent||b.placeholder||b.ariaLabel||'').trim().slice(0,14)+' '+Math.round(b.getBoundingClientRect().y)))"));
 const r=await p.in("my","(()=>{const b=[...document.querySelectorAll('button')].find(b=>/답글/.test(b.textContent+b.ariaLabel));b?.click();return b?.outerHTML.slice(0,200)})()");console.log(r);await p.tw(1);await p.snap();
 await p.in("my","(()=>{const i=document.querySelector('input,textarea');i.value='고마워요!';i.dispatchEvent(new Event('input',{bubbles:true}));send()})()");await p.wait(400);await p.tw(1.5);await p.snap();console.log(await p.log_());
 await p.in("my","[...document.querySelectorAll('button')].find(b=>/지우기/.test(b.textContent))?.click()");await p.tw(1);await p.snap();
 await p.in("my","askYes()");await p.wait(500);await p.tw(3);await p.snap();console.log(await p.st(),await p.log_());
});
