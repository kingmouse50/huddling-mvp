import{flow,D}from"./flow.mjs";
await flow("up2","s=home&k=done",{},async p=>{
 await p.ready();await p.snap();console.log("올려 둔 홈",await p.st());
 await p.click("app","#p0");await p.wait(700);await p.tw(1.8);await p.snap();
 await p.in("up","$('tx').value='글만 바꿈';$('tx').dispatchEvent(new Event('input',{bubbles:true}))");await p.tw(.4);await p.click("up","#nb");await p.wait(500);await p.tw(.5);await p.snap();await p.tw(2);
 await p.click("up","#bk");await p.tw(2);await p.snap();console.log("돌아온 뒤",await p.st(),await p.log_());
 await p.click("app","#p0");await p.wait(700);await p.tw(1.8);
 await p.click("up","#dl");await p.tw(1);await p.snap();await p.click("up","#ayb");await p.wait(500);await p.tw(2.5);await p.snap();console.log("지운 뒤",await p.st(),await p.log_());
});
