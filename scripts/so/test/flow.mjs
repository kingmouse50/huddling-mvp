import{chrome,sheet}from"./cdp.mjs";
export const U="http://localhost:3000/dev/so?",D=new URL(".",import.meta.url).pathname.split("/").map(decodeURIComponent).join("/");
export async function flow(name,q,o,f){const C=await chrome(process.env.SLOT||"1");let p,L=[];try{p=await C.open(U+q,o);let i=0;p.snap=async()=>{const n=name+(++i);await p.shot(n);L.push(n)};
 await p.S("Page.setInterceptFileChooserDialog",{enabled:true});
 p.ready=async()=>{await p.until("document.querySelectorAll('#dev>iframe').length==1&&!!"+p.F("app")+".API");await p.wait(200);await p.tw(3);await p.until(p.F("app")+".eval('!!FW.rv&&!!FW.up&&!!FW.my')",9000)};
 p.log_=()=>p.ev("JSON.stringify(window.LOG.filter(x=>x[0]!='state').map(x=>[x[0],x[1]]))");
 p.st=()=>p.app("JSON.stringify({view,busy,n:U.n,ph:U.phase,st:U.st,tx:U.tx,pid:U.pid,used:U.used,fr:FR.cur})");
 await f(p)}catch(e){console.log(name,"!!",e.message);await p.snap().catch(()=>{})}
 if(p.log.length)console.log(name,"기록:",p.log.slice(0,8).join("\n  "));if(L.length)await sheet(L,name,260);C.close()}
