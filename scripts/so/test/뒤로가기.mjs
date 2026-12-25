import{flow}from"./flow.mjs";
// 아무것도 없는 자리(PC에서는 왼쪽 위에 탭 바가 있어요)
const Z=process.env.SO_PC?[640,6]:[195,20];
await flow("n_bk","s=home&k=past",{pre:"localStorage.so_al=1"},async p=>{
 await p.ready();await p.tw(3);const H=()=>p.ev("history.length+' '+JSON.stringify(history.state)"),bk=async()=>{await p.ev("history.back()");await p.wait(250);await p.tw(1.5)};
 console.log("홈",await H());
 await p.app("nav('tbl')");await p.tap(...Z);await p.wait(200);await p.tw(1.5);console.log("행성표",await H());
 await bk();console.log("뒤로 → 홈",await p.app("view"),await H());
 await p.app("nav('fr')");await p.tw(1);await p.tap(...Z);await p.wait(200);await p.app("frOne('보리')");await p.tw(1);await bk();console.log("뒤로 → 창만 닫힘",await p.app("view+' '+!!SH"));await p.wait(800);await bk();console.log("또 뒤로 → 홈",await p.app("view"));
 await p.app("openPl(U.last)");await p.wait(300);await p.tw(4);await p.tap(...Z);await p.wait(300);console.log("행성 안",await p.app("view+' '+FR.cur"));await bk();await p.tw(2);console.log("뒤로",await p.app("view+' '+FR.cur"));await p.wait(800);await bk();console.log("뒤로",await p.app("view"));
 await p.app("openPl(U.last)");await p.wait(300);await p.tw(4);
 await p.ev("PRE_.doc('terms')");await p.wait(900);await p.tap(...Z);await p.wait(200);await bk();console.log("약관 닫힘",await p.ev("!document.getElementById('doc')"),await p.app("FR.cur"));
});
