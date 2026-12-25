import{flow,D}from"./flow.mjs";
await flow("up","s=home&k=up",{},async p=>{
 // 파일 고르는 창 대신 시험 사진을 넣어요
 const put=async f=>{const r=await p.S("Runtime.evaluate",{expression:p.F("app")+".document.querySelector('input[type=file]')"});await p.S("DOM.setFileInputFiles",{files:[D+f],objectId:r.result.objectId})};
 await p.ready();await p.tw(3.5);
 await p.click("app","#plus");await p.tw(1.5);console.log("고르는 중",await p.st(),await p.in("up","view"));
 await put("bad.jpg");await p.wait(500);await p.tw(0.7);console.log("못 여는 사진",await p.st(),await p.in("up","view"));await p.snap();await p.tw(1.8);
 await p.click("app","#plus");await p.tw(1.0);await put("pic.jpg");await p.wait(900);await p.tw(2.2);console.log("고른 뒤",await p.in("up","JSON.stringify({view,busy,dr:dr.length})"));await p.snap();
 await p.in("up","focRow?0:0;$('tx').value='우리 집 <트리> & 불빛';$('tx').dispatchEvent(new Event('input',{bubbles:true}))");await p.tw(0.5);await p.snap();
 await p.click("up","#nb");await p.wait(200);await p.tw(0.5);await p.snap();await p.wait(1500);await p.tw(4.2);await p.snap();console.log("올린 뒤",await p.st());console.log(await p.log_());
 // 고치기: 글만
 await p.click("app","#p0");await p.tw(1.8);await p.snap();console.log("고치기",await p.in("up","JSON.stringify({view,ed,dr:dr.map(q=>[q.c,!!q.src])})"));
 await p.in("up","$('tx').value='글만 바꿈';$('tx').dispatchEvent(new Event('input',{bubbles:true}))");await p.tw(0.5);await p.click("up","#nb");await p.wait(1300);await p.tw(1);await p.snap();console.log("고친 자리",await p.in("up","JSON.stringify({view,busy,sending})"));
 await p.click("up","#bk");await p.wait(200);await p.tw(3);{const X=await p.app("U.tx[0]");if(X!=="글만 바꿈")console.log("!! 고친 글이 홈에 없어요:",X)}console.log("홈으로",await p.st());console.log(await p.log_());await p.snap();
 // 지우기: 스타는 그대로
 await p.click("app","#p0");await p.tw(1.8);await p.in("up","askOn?.('del')").catch(()=>0);await p.tw(1);await p.snap();
});
