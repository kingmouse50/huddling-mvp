import{flow,D}from"./flow.mjs";
await flow("n_why","s=home&k=again",{},async p=>{
 const put=async f=>{const r=await p.S("Runtime.evaluate",{expression:p.F("app")+".document.querySelector('input[type=file]')"});await p.S("DOM.setFileInputFiles",{files:[D+f],objectId:r.result.objectId})};
 await p.ready();await p.tw(3);await p.app("(()=>{const s=SH_.save;SH_.save=(q,cb)=>s(q,(ok,e)=>{(parent.WHY||=[]).push([q.k,ok,e||'']);cb(ok,e)})})()");
 await p.click("app","#plus");await p.tw(1);await put("pic.jpg");await p.wait(900);await p.tw(2.2);
 await p.in("up","$('tx').value='트리';$('tx').dispatchEvent(new Event('input',{bubbles:true}))");await p.tw(.5);
 for(const e of["fail","closed","net"]){await p.ev(`window.BAD='photo';window.BADE='${e}'`);await p.click("up","#nb");await p.wait(1700);await p.tw(1)}
 await p.snap();await p.ev("window.BAD=0");await p.click("up","#nb");await p.wait(1700);await p.tw(4);console.log("까닭",await p.ev("JSON.stringify(window.WHY)"));console.log("다시 올리면 40",await p.st());await p.snap();
});
