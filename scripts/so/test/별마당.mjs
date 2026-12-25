import{flow}from"./flow.mjs";
await flow("n_yd","s=home&k=up",{pre:"localStorage.so_al=1;window.ST_=0"},async p=>{
 await p.ready();await p.tw(3);await p.app("nav('yard')");await p.tw(1.8);
 await p.app("pickI('hd_rib')");await p.wait(100);await p.tw(.6);await p.snap();await p.app("buy(IT.find(q=>q.id=='hd_rib'))");await p.wait(400);await p.tw(3);await p.snap();
 console.log("산 뒤",await p.app("JSON.stringify({st:U.st,own:[...U.own],w:U.wear})"));
 await p.app("pickI('hd_rib')");await p.wait(900);await p.tw(1);console.log("벗은 뒤",await p.app("JSON.stringify(U.wear)"),await p.log_());
 await p.ev("window.BAD='wear'");await p.app("pickI('hd_rib')");await p.wait(900);await p.tw(1);console.log("저장이 안 되면 되돌아감",await p.app("JSON.stringify(U.wear)"));await p.snap();await p.ev("window.BAD=0");
 await p.app("nav('home')");await p.tw(1.5);await p.app("nav('yard')");await p.tw(1.5);await p.app("pfSheet()");await p.tw(1);await p.snap();
});
