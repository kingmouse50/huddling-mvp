// 배포와 같은 방식의 서버를 잠깐 띄우고, 앱을 한 번 연 뒤 서버를 끊고 다시 열어 봐요
import{chrome,sheet}from"./cdp.mjs";import{spawn}from"node:child_process";import fs from"node:fs";
const W=process.cwd(),B="http://localhost:3100",run=()=>{const s=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-p","3100"],{cwd:W,stdio:"ignore"});return s};
let s=run();process.on("exit",()=>s.kill("SIGKILL"));const up=async()=>{for(let i=0;i<60;i++){try{if((await fetch(B+"/off")).ok)return}catch{}await new Promise(r=>setTimeout(r,150))}};await up();
for(const u of["/","/off","/no/such","/terms","/dev/so","/invite/none","/login","/home","/x.png","/splash/390x844@3.png","/so/a.js?v=1"]){const r=await fetch(B+u,{redirect:"manual"});console.log(u,r.status,r.headers.get("location")||"",r.headers.get("cache-control"))}
const C=await chrome(process.env.SLOT||"1"),p=await C.open(B+"/off");
await p.until("document.querySelectorAll('#dev>iframe').length==1&&!!"+p.F("app")+".API",15000);await p.wait(3000);
await p.ev("PRE_.keep()");console.log("담은 것",await p.ev("(async()=>{const k=await caches.keys(),c=await caches.open(k.find(x=>x.startsWith('off-')));return k+' '+(await c.keys()).length})()"));
await p.S("Page.navigate",{url:B+"/"});await p.wait(2000);console.log("이어져 있을 때",await p.ev("window.SO.s+' '+!!navigator.serviceWorker.controller"));
s.kill("SIGKILL");await p.wait(400);await p.S("Page.reload");await p.wait(1500);console.log("끊긴 뒤",await p.ev("location.pathname+' '+window.SO?.s"));
await p.until("!!"+p.F("app")+".API",12000);await p.wait(1200);await p.tw(3);await p.shot("net1");console.log(await p.app("$('v_st').innerText.replace(/\\s+/g,' ')"));
s=run();await up();await p.ev("dispatchEvent(new Event('online'))");await p.wait(2000);console.log("다시 이어지면",await p.ev("window.SO.s+' '+[...document.querySelectorAll('#dev>iframe')].map(f=>f.src.split('/').pop())"));await p.shot("net2");
s.kill("SIGKILL");await sheet(["net1","net2"],"net",260);C.close();
