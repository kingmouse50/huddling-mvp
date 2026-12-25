import{flow}from"./flow.mjs";
await flow("ba","s=home&k=done",{},async p=>{
 await p.ready();await p.ev("window.BAD=1");
 await p.click("app","#p0");await p.wait(700);await p.tw(1.8);
 await p.in("up","$('tx').value='글만 바꿈';$('tx').dispatchEvent(new Event('input',{bubbles:true}))");await p.tw(.4);await p.click("up","#nb");await p.wait(1300);await p.tw(.6);await p.snap();
 await p.tw(2);await p.click("up","#dl");await p.tw(1);await p.click("up","#ayb");await p.wait(500);await p.tw(.6);await p.snap();
 await p.tw(3);await p.click("up","#bk");await p.tw(1);await p.snap();
 await p.in("up","(ask=='out'&&leave())");await p.tw(3);console.log(await p.st());
 await p.app("nav('fr')");await p.tw(2);await p.app("invite()");await p.tw(1);await p.app("sent(1)");await p.wait(400);await p.tw(.6);await p.snap();
 await p.app("nav('yard')");await p.tw(2);await p.app("buy(IT.find(q=>q.id=='hd_rib')||IT.find(q=>q.p==100))");await p.wait(400);await p.tw(.6);await p.snap();console.log(await p.log_(),await p.app("U.st"));
});
