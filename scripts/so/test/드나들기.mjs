import{flow}from"./flow.mjs";
const K=process.argv[2];
await flow("n_"+K,K=="notice"?"s=home&k=notice":"s=home&k=up",{pre:"localStorage.so_al=1"},async p=>{
 await p.ready();await p.tw(3);
 if(K=="cut"){await p.app("nav('fr')");await p.tw(1.5);await p.app("frCut('보리')");await p.tw(1);await p.snap();await p.app("Q('#sh .bp').click()");await p.wait(400);await p.tw(2.5);await p.snap();console.log("끊은 뒤",await p.app("JSON.stringify(FL)"),await p.log_())}
 if(K=="set"){await p.app("nav('set')");await p.tw(1.5);
  await p.app("$('s_al').click()");await p.wait(700);await p.tw(1.2);await p.snap();console.log("알림",await p.app("JSON.stringify(ST_)"));
  await p.app("ST_.no=0;ST_.al=1;setDraw();$('s_rm').click();QA('[data-d]')[1].click();QA('.ch')[1]?.click()");await p.wait(1000);await p.tw(1);console.log("잊지 않게",await p.log_());
  await p.app("$('s_lo').click()");await p.tw(1);await p.snap();console.log(await p.app("$('shc').innerText"))}
 if(K=="out"||K=="leave"){await p.app("nav('set')");await p.tw(1.5);if(K=="leave"){await p.app("leaveS()");await p.tw(1);await p.snap();await p.app("Q('#vy').click()")}else await p.app("away('login','로그아웃했어요',1)");await p.wait(1500);console.log(K,await p.ev("location.pathname+' '+[...document.querySelectorAll('#dev>iframe')].map(f=>f.src.split('/').pop())"),await p.log_());await p.wait(1800);await p.snap()}
 if(K=="notice"){await p.tw(2.5);await p.snap();await p.app("Q('#nok').click()");await p.wait(200);await p.tw(1.5);await p.snap();await p.app("Q('#nok').click()");await p.wait(200);await p.tw(1);console.log("알림 읽음",await p.log_(),await p.app("!!SH"))}
 if(K=="lost"){await p.ev("PRE_.out()");await p.wait(3000);await p.snap();console.log("로그인 풀림",await p.ev("[...document.querySelectorAll('#dev>iframe')].map(f=>f.src.split('/').pop()+' '+f.contentDocument.body.innerText.replace(/\\s+/g,' ').slice(0,120))"))}
});
