import{chrome,sheet}from"./cdp.mjs";
const[,,name,w,h,touch,tw]=process.argv,C=await chrome(process.env.SLOT),U="http://localhost:3000/dev/so?",o={w:+w,h:+h,touch:touch=="1"},L=[];
const S=async(p,n)=>{await p.shot(name+n);L.push(name+n)};
try{
 for(const[q,f]of[["s=out",0],["s=name",0],["s=out&i=ok",0],["s=home&k=done",async p=>{await S(p,"h");await p.app("nav('fr')");await p.tw(2);await S(p,"f");await p.app("nav('set')");await p.tw(2);await S(p,"s");await p.app("nav('yard')");await p.tw(2);await S(p,"y")}],["s=home&k=past",async p=>{await S(p,"p");await p.app("nav('tbl')");await p.tw(2);await S(p,"t");await p.app("openPl(U.last)");await p.wait(300);await p.tw(3);await S(p,"r");await p.click("rv","#mt");await p.wait(300);await p.tw(2.5);await S(p,"m")}],["s=home&k=ready",async p=>{await S(p,"e")}]]){
  const p=await C.open(U+q,o);
  if(!f){await p.wait(2300);await S(p,"o"+L.length)}
  else{await p.until("document.querySelectorAll('#dev>iframe').length==1&&!!"+p.F("app")+".API",15000);await p.wait(200);await p.tw(3);await p.until(p.F("app")+".eval('!!FW.rv&&!!FW.up&&!!FW.my')",9000);await f(p)}
  if(p.log.length)console.log(name,q,p.log.slice(0,4).join("\n"));
  await p.S("Page.close").catch(()=>{});
 }
}catch(e){console.log(name,"!!",e.message)}
await sheet(L,name,+tw);console.log(name,L.length);C.close();
