// 화면 없이 도는 크롬: open(url,{w,h,touch,ua}) → page
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
// 찍은 그림과 시험용 크롬의 자료를 두는 곳. 임시 폴더라 지워져도 괜찮아요
export const TMP=process.env.SO_TMP||path.join(os.tmpdir(),"so-test");fs.mkdirSync(path.join(TMP,"shot"),{recursive:true});
const BIN="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
// SO_PC=1을 붙이면 PC 크기(1280 × 800, 마우스)로 돌아요
const PC=!!process.env.SO_PC;
// SO_DARK=1: 다크 모드에서 화면을 억지로 어둡게 바꾸지만 "항상 밝게" 표시는 지키는 휴대폰처럼 돌아요. SO_DARK=2: 그 표시도 무시하는 휴대폰
export async function chrome(slot="1"){
  const dir=path.join(TMP,"prof-"+slot);fs.mkdirSync(dir,{recursive:true});
  const p=spawn(BIN,["--headless=new","--remote-debugging-port=0","--user-data-dir="+dir,"--no-first-run","--hide-scrollbars","--mute-audio",...(process.env.SO_DARK?["--blink-settings=forceDarkModeEnabled=true,preferredColorScheme="+(process.env.SO_DARK=="2"?1:0)]:[]),"--disable-background-timer-throttling","--disable-renderer-backgrounding","--disable-backgrounding-occluded-windows","about:blank"],{stdio:["ignore","ignore","pipe"]});
  process.on("exit",()=>p.kill("SIGKILL"));
  const url=await new Promise((ok,no)=>{let b="";p.stderr.on("data",d=>{b+=d;const m=/ws:\/\/\S+/.exec(b);if(m)ok(m[0])});setTimeout(()=>no(new Error("no chrome")),15000)});
  const ws=new WebSocket(url);await new Promise(r=>ws.onopen=r);
  let id=0;const W=new Map,EV=[];
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const[a,b]=W.get(m.id);W.delete(m.id);m.error?b(new Error(m.error.message)):a(m.result)}else for(const f of EV)f(m)};
  const send=(method,params={},sessionId)=>new Promise((a,b)=>{W.set(++id,[a,b]);ws.send(JSON.stringify({id,method,params,sessionId}))});
  const close=()=>{p.kill("SIGKILL");ws.close();setTimeout(()=>{process.exit(0)},400)};setTimeout(()=>{console.log("55초를 넘어 멈춤");close()},55000);
  return{close,on:f=>EV.push(f),async open(u,{w=PC?1280:390,h=PC?800:844,touch=!PC,ua,dpr=1,pre}={}){
    
    const{targetId}=await send("Target.createTarget",{url:"about:blank"});
    const{sessionId:s}=await send("Target.attachToTarget",{targetId,flatten:true});
    const S=(m,q)=>send(m,q,s),log=[];
    EV.push(m=>{if(m.sessionId!=s)return;if(m.method=="Runtime.exceptionThrown")log.push("ERR "+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,400));if(m.method=="Runtime.consoleAPICalled"&&["error","warning"].includes(m.params.type))log.push(m.params.type+" "+m.params.args.map(a=>a.value||a.description).join(" ").slice(0,300));if(m.method=="Network.responseReceived"&&m.params.response.status>=400)log.push("HTTP "+m.params.response.status+" "+m.params.response.url.slice(0,120));if(m.method=="Network.loadingFailed"&&!m.params.canceled)log.push("FAIL "+m.params.errorText)});
    await Promise.all([S("Page.enable"),S("Runtime.enable"),S("Network.enable")]);
    await S("Emulation.setDeviceMetricsOverride",{width:w,height:h,deviceScaleFactor:dpr,mobile:touch});
    if(touch)await S("Emulation.setTouchEmulationEnabled",{enabled:true});
    if(ua)await S("Emulation.setUserAgentOverride",{userAgent:ua});
    if(pre)await S("Page.addScriptToEvaluateOnNewDocument",{source:pre});
    await S("Storage.clearDataForOrigin",{origin:"http://localhost:3000",storageTypes:"local_storage"});await S("Page.navigate",{url:u});
    const ev=async x=>{const r=await S("Runtime.evaluate",{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error((r.exceptionDetails.exception?.description||r.exceptionDetails.text).slice(0,500));return r.result.value};
    const wait=ms=>new Promise(r=>setTimeout(r,ms));
    const until=async(x,ms=12000)=>{const t=Date.now();for(;;){try{const v=await ev(x);if(v)return v}catch(e){if(Date.now()-t>ms)throw e}if(Date.now()-t>ms)throw new Error("기다리다 멈춤: "+x);await wait(80)}};
    const tap=async(x,y)=>{if(touch){await S("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});await wait(30);await S("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]})}else for(const type of["mouseMoved","mousePressed","mouseReleased"])await S("Input.dispatchMouseEvent",{type,x,y,button:type=="mouseMoved"?"none":"left",clickCount:1})};
    // 안쪽 화면(kd: login inv tut app up rv my)의 요소를 눌러요
    const F=k=>["up","rv","my"].includes(k)?`(()=>{const a=${F("app")};return[...a.document.querySelectorAll('iframe')].find(f=>f.src.includes('/so/${k}.html')).contentWindow})()`:`[...document.querySelectorAll('#dev>iframe')].find(f=>f.src.includes('/so/${k}.html')).contentWindow`;
    const box=(k,q)=>ev(`(()=>{const w=${F(k)},e=typeof ${JSON.stringify(q)}=='string'?w.document.querySelector(${JSON.stringify(q)}):null;if(!e)return null;let r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,c=w;while(c!==window){const f=c.frameElement.getBoundingClientRect(),z=f.width/c.innerWidth||1;x=f.left+x*z;y=f.top+y*z;c=c.parent}return[x,y,r.width,r.height]})()`);
    const click=async(k,q)=>{const b=await box(k,q);if(!b)throw new Error("없음: "+k+" "+q);await tap(b[0],b[1]);return b};
    const tw=async(sec)=>{for(let i=0;i<sec;i+=.5){await ev(`(()=>{const L=[];const f=w=>{for(const e of w.document.querySelectorAll('iframe')){try{const q=e.contentWindow;if(q.API?.tick&&(q===w||e.src.includes('/so/')))L.push(q);f(q)}catch{}}};f(window);for(const q of L)for(let i=0;i<10;i++)try{q.eval('tick(.05)')}catch(e){}})()`);await wait(40)}};
    const shot=async n=>{const{data}=await S("Page.captureScreenshot",{format:"png"});fs.writeFileSync(TMP+"/shot/"+n+".png",Buffer.from(data,"base64"))};
    return{sid:s,tw,S,ev,wait,until,tap,click,box,shot,log,F,app:x=>ev(`${F("app")}.eval(${JSON.stringify(x)})`),in:(k,x)=>ev(`${F(k)}.eval(${JSON.stringify(x)})`)};
  }};
}
export async function sheet(names,out,w=300){const sharp=(await import("sharp")).default,D=TMP+"/shot/";const L=await Promise.all(names.map(async n=>{const b=await sharp(D+n+".png").resize({width:w}).toBuffer({resolveWithObject:true});return b}));const H=Math.max(...L.map(l=>l.info.height));let x=0;await sharp({create:{width:L.length*(w+10)-10,height:H,channels:3,background:"#444"}}).composite(L.map(l=>{const q={input:l.data,left:x,top:0};x+=w+10;return q})).png().toFile(D+out+".png")}
