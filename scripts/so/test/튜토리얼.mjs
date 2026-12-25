// 튜토리얼 열 장면을 손으로 누르며 끝까지: 글 적기, "이전" 한 번, 사진 한 번 넘기기, 이모지와 한마디 남기기
import{flow}from"./flow.mjs";
await flow("tu","s=tut&k=first",{},async p=>{
 const tt=x=>p.in("tut",x),ff=async s=>{await tt("STEP(CK+"+s+"),0");await p.wait(80)},same=(n,a,b)=>console.log(JSON.stringify(a)==JSON.stringify(b)?"좋음 "+n:"!! "+n+" "+JSON.stringify(a)+" ≠ "+JSON.stringify(b));
 const to=async n=>{for(let i=0;i<44;i++){if(await tt("at()")===n)return;await ff(.4)}throw new Error(n+"번 장면에 닿지 않음: "+await tt("at()+' '+T"))};
 const next=async()=>{await ff(.5);await p.click("tut","#btn");await p.wait(80)},put=async(q,t)=>{await p.click("tut",q);await p.wait(120);await p.S("Input.insertText",{text:t});await p.wait(80)};
 await p.until("[...document.querySelectorAll('#dev>iframe')].some(f=>f.src.includes('/so/tut.html')&&f.contentWindow.RXT&&f.contentWindow.document.fonts.status=='loaded')");await p.wait(900);
 await to(0);await next();await to(1);await next();await to(2);
 // 이전: 앞 장면으로 갔다가 다시
 await ff(.5);await p.click("tut",".bk");await p.wait(500);same("이전",await tt("at()"),1);await next();await to(2);await next();
 await to(3);await put("#ni","작은 눈사람을 만들었어요");await p.snap();same("글 칸",await tt("$('ni').value"),"작은 눈사람을 만들었어요");await next();
 await to(4);await p.snap();await next();await to(5);await next();
 await to(6);await ff(.6);same("사진을 누르기 전에는 다음이 없음",await tt("RX.tp"),0);const a=await tt("CT");await p.click("tut","#mz");await ff(1.6);await p.snap();same("다음 친구 사진",[await tt("UFv>=UFt"),await tt("RX.tp>.9")],[true,true]);await next();
 await to(7);await ff(1);await p.snap();await p.click("tut",".rt .re:nth-child(4)");await ff(1.8);same("이모지를 고르면 한마디 칸",[await tt("RX.sk[CT]"),await tt("fldO()")],[3,true]);
 await put("#inp","나도 만들래");await ff(.3);await p.snap();await p.click("tut","#eb");await ff(.4);same("한마디",await tt("RX.tx[CT]"),"나도 만들래");await ff(1.6);
 await to(8);await ff(.6);await p.snap();same("나에게만 보여요",[await tt("document.querySelector('.exe').getAttribute('src')==PTS.s3"),await tt("document.querySelector('.exu p').textContent")],[true,"나도 만들래"]);await next();
 await to(9);await p.snap();await next();
 for(let i=0;i<30&&await p.ev("[...document.querySelectorAll('#dev>iframe')].some(f=>f.src.includes('/so/tut.html'))");i++){await tt("STEP(CK+.4),0").catch(()=>{});await p.wait(120)}
 await p.wait(600);await p.tw(4);await p.snap();const s=JSON.parse(await p.st());same("홈에서 500 스타",[s.view,s.st],["home",500]);same("마친 것을 저장",JSON.parse(await p.log_()).map(x=>x[0]).includes("tut"),true);
});
