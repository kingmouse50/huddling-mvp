// 행성 보기에서 남기기: 이모지를 고르면 바로 저장되고 그 줄이 한마디 칸이 돼요. 이모지는 언제든 바꾸고, 한마디가 없을 때만 떼어 낼 수 있어요
import{flow}from"./flow.mjs";
await flow("lv","s=home&k=past",{},async p=>{
 await p.ready();await p.app("nav('tbl')");await p.tw(2);await p.app("openPl(U.last)");await p.wait(300);await p.tw(3.5);
 const rv=x=>p.in("rv",x),st=async()=>JSON.parse(await rv("JSON.stringify(ST[top_()])")),all=async()=>JSON.parse(await p.log_()).filter(x=>x[0]=="sticker"||x[0]=="comment").map(x=>x[0]+":"+x[1].v);
 const idle=async()=>{for(let i=0;i<30&&await rv("!!busy");i++)await p.tw(.2);await p.tw(1.6)},same=(n,a,b)=>console.log(JSON.stringify(a)==JSON.stringify(b)?"좋음 "+n:"!! "+n+" "+JSON.stringify(a)+" ≠ "+JSON.stringify(b));
 const see=()=>rv("[...'TFSU'].filter(k=>$('bar').classList.contains(k)).join('')"),em=async i=>{await p.click("rv",".rt .re:nth-child("+(i+1)+")");await p.wait(60);await idle()},open=async()=>{await p.click("rv",".rc");await p.tw(.6)};
 let s=await st();if(s.c){await rv("del(),0");await idle()}s=await st();if(s.s){await rv("show(),pick("+s.s+"),0");await idle();s=await st()}same("빈 사진에서 시작: 이모지 줄이 펼쳐져 있음",[s.s,s.c||"",await see()],[0,"","T"]);
 const n0=(await all()).length,now=async()=>(await all()).slice(n0);
 await em(2);s=await st();same("이모지를 고르면 바로 저장되고 한마디 칸이 됨",[s.s,s.c||"",await see(),await now()],[2,"","F",["sticker:2"]]);await p.snap();
 await open();same("고른 이모지를 누르면 이모지 줄",await see(),"T");await em(2);s=await st();same("같은 것을 누르면 떼어짐",[s.s,await see(),(await now()).at(-1)],[0,"T","sticker:0"]);
 await em(4);await p.click("rv","#inp");await p.wait(100);await p.S("Input.insertText",{text:"색이 예뻐요"});await p.tw(.3);same("글을 적으면 보내기가 보임",await see(),"FU");await p.snap();
 await p.click("rv","#eb");await p.wait(60);await idle();s=await st();same("한마디를 보냄",[s.s,s.c,await see(),(await now()).at(-1)],[4,"색이 예뻐요","FS","comment:색이 예뻐요"]);
 const n1=(await now()).length;await open();await em(4);s=await st();same("한마디가 있으면 못 뗌",[s.s,(await now()).length],[4,n1]);
 await open();await em(5);s=await st();same("다른 이모지로 바꿈",[s.s,s.c,(await now()).at(-1)],[5,"색이 예뻐요","sticker:5"]);await p.snap();
 await p.click("rv","#del");await p.wait(60);await idle();s=await st();same("한마디만 지움",[s.s,s.c||"",await see(),(await now()).at(-1)],[5,"","F","comment:"]);
});
