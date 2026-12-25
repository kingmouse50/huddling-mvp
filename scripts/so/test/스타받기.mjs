import{flow}from"./flow.mjs";
const K=process.argv[2]||"ready";
await flow("n_star"+K,"s=home&k="+K,{pre:"localStorage.so_al=1;window.ST_=200"},async p=>{
 await p.ready();await p.tw(3);console.log("받기 전",await p.app("JSON.stringify({st:U.st,due:EA.due(),ph:U.phase})"));
 // 아직 안 연 채로 별마당에서 사도 100이 두 번 보이지 않아요(서버에는 200이 남은 것으로 해요)
 if(K=="ready"){await p.app("nav('yard')");await p.tw(1.5);await p.app("pickI('hd_rib');buy(IT.find(q=>q.id=='hd_rib'))");await p.wait(500);await p.tw(2);console.log("산 뒤",await p.app("JSON.stringify({st:U.st})"));await p.app("nav('home')");await p.tw(2)}
 await p.click("app","#sdb");await p.wait(200);await p.tw(3.5);await p.snap();await p.tw(2);await p.snap();await p.tw(5);await p.snap();
 const ST=await p.app("U.st");if(ST!==200)console.log("!! 스타가 200이 아니에요:",ST);
 console.log("태어난 뒤",await p.app("JSON.stringify({st:U.st,view,sp:E.sp.v})"),await p.log_());
});
