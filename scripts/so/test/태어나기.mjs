import{flow}from"./flow.mjs";
await flow("rd","s=home&k=ready",{},async p=>{
 await p.ready();await p.tw(3.8);await p.snap();console.log(await p.st());
 await p.click("app","#sdb");await p.wait(200);await p.tw(3);await p.snap();await p.tw(6);await p.snap();console.log("태어난 뒤",await p.st());console.log(await p.log_());
 await p.click("app","#btn");await p.wait(200);await p.tw(3.5);await p.snap();console.log("행성 안",await p.st());
 console.log(await p.in("rv","String(pick).slice(0,300)"));await p.click("rv","#eb");await p.wait(100);await p.tw(1);await p.snap();await p.in("rv","pick(1)");await p.tw(0.9);await p.snap();
 await p.in("rv","$('inp').value='정말 예뻐요 <b>';$('inp').dispatchEvent(new Event('input'));send()");await p.tw(1.2);await p.snap();
 console.log(await p.log_());console.log(await p.app("JSON.stringify(U.re)"),await p.app("JSON.stringify(U.mo.map(m=>[m.t,m.c.map(c=>[c.w,c.t,c.p,c.seed,c.id])]))"));
});
