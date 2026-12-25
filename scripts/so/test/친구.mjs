import{flow}from"./flow.mjs";
await flow("fr","s=home&k=up",{pre:"navigator.share=undefined;Object.defineProperty(Navigator.prototype,'share',{value:undefined,configurable:true});localStorage.so_al=1"},async p=>{
 const same=(n,a,b)=>console.log(JSON.stringify(a)==JSON.stringify(b)?"좋음 "+n:"!! "+n+" "+JSON.stringify(a)+" ≠ "+JSON.stringify(b)),J=async x=>JSON.parse(await p.app("JSON.stringify("+x+")")),put=async t=>{await p.click("app","#ivn");await p.app("$('ivn')?.select?.(),document.activeElement.select?.(),0");await p.S("Input.insertText",{text:t});await p.wait(80)};
 await p.ready();await p.tw(3.5);
 await p.app("nav('fr')");await p.tw(1.5);await p.snap();same("보낸 초대장 한 장",[await J("INV"),await J("IVN"),await J("QA('.ivc').length")],[["1/1(금)"],[""],1]);
 // 받는 사람을 적어 보내기: 이름은 서버에 보내지 않고 이 기기에만
 await p.app("invite()");await p.tw(1.2);await put("수빈");await p.tw(.3);await p.snap();
 await p.app("sent(2)");await p.wait(400);await p.tw(1.8);await p.snap();same("둘째 초대장",[(await J("INV")).length,await J("IVN"),await J("[...QA('.ivc b')].map(e=>e.textContent)")],[2,["수빈",""],["수빈","초대장"]]);
 const L=JSON.parse(await p.log_());same("이름은 서버에 안 보냄",[L.filter(x=>x[0]=="invite").length,JSON.stringify(L).includes("수빈")],[1,false]);
 // 이름 고치기: 눌러서 다시 적기
 await p.app("QA('.ivc')[1].click()");await p.tw(1.2);await put("엄마");await p.tw(.3);await p.snap();same("이름 고침",[await J("IVN"),await J("[...QA('.ivc b')].map(e=>e.textContent)"),await J("Object.values(JSON.parse(localStorage.so_iv)).sort()")],[["수빈","엄마"],["수빈","엄마"],["수빈","엄마"]]);
 await p.app("closeSheet()");await p.tw(1);
 await p.app("frOne('보리')");await p.tw(0.9);await p.snap();
 await p.app("frGone('보리','친구를 끊었어요')");await p.wait(400);await p.tw(2.2);await p.snap();same("끊기",(await J("FL")).map(f=>f[0]),["여름비"]);
});
