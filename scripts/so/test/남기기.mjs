// 행성 보기에서 남기기: 한마디만 보내면 좋아요(1)가 같이 저장되고, 이모지는 바꿀 수 있고, 한마디가 있는 동안에는 뗄 수 없어요
import{flow}from"./flow.mjs";
await flow("lv","s=home&k=past",{},async p=>{
 await p.ready();await p.app("nav('tbl')");await p.tw(2);await p.app("openPl(U.last)");await p.wait(300);await p.tw(3.5);
 const rv=x=>p.in("rv",x),st=async()=>JSON.parse(await rv("JSON.stringify(ST[top_()])")),sent=async()=>JSON.parse(await p.log_()).filter(x=>x[0]=="sticker"||x[0]=="comment").map(x=>x[0]+":"+x[1].v);
 const idle=async()=>{for(let i=0;i<30&&await rv("!!busy");i++)await p.tw(.2);await p.tw(1.6)},same=(n,a,b)=>console.log(JSON.stringify(a)==JSON.stringify(b)?"좋음 "+n:"!! "+n+" "+JSON.stringify(a)+" ≠ "+JSON.stringify(b));
 const pk=async i=>{await rv("show(),0");await p.tw(.8);await rv("pick("+i+"),0")};
 let s=await st();if(s.c){await rv("del(),0");await idle()}s=await st();if(s.s){await pk(s.s);await idle();s=await st()}same("빈 사진에서 시작",[s.s,s.c||""],[0,""]);
 const n0=(await sent()).length,now=async()=>(await sent()).slice(n0);
 await rv("$('inp').value='색이 예뻐요',$('inp').dispatchEvent(new Event('input')),send(),0");await idle();s=await st();same("한마디만 보냄",[s.s,s.c],[1,"색이 예뻐요"]);same("저장: 둘 다",(await now()).sort(),["comment:색이 예뻐요","sticker:1"]);
 await pk(1);await idle();s=await st();same("한마디가 있으면 못 뗌",[s.s,(await now()).length],[1,2]);
 await pk(5);await idle();s=await st();same("다른 이모지로 바꿈",[s.s,s.c,(await now()).at(-1)],[5,"색이 예뻐요","sticker:5"]);await p.snap();
});
