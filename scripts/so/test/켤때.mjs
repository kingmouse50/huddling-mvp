import{chrome,sheet}from"./cdp.mjs";
// 앱을 켤 때: 로고 둘레로 별과 점이 돌다가, 홈이 준비되면 로고가 올라가고 언덕이 따라 올라와요. 휴대폰, 작은 휴대폰, PC
const C=await chrome(process.env.SLOT||"1"),L=[];let bad=0;
for(const[n,w,h,touch]of[["m",390,844,true],["s",320,568,true],["p",1280,800,false]]){
 const p=await C.open("http://localhost:3000/dev/so?s=home&k=up",{w,h,touch});
 const a=JSON.parse(await p.until("(()=>{const f=[...document.querySelectorAll('#dev>iframe')].find(f=>f.src.includes('/so/login.html')),d=f?.contentDocument;if(!d?.body?.classList.contains('spl')||d.body.classList.contains('bye'))return 0;const r=d.querySelector('.logo').getBoundingClientRect();return JSON.stringify([d.querySelectorAll('.orb i').length,Math.round(r.left+r.width/2),d.getAnimations().filter(x=>/^ob/.test(x.animationName)).length])})()"));
 await p.shot("ot"+n);L.push("ot"+n);
 await p.until("![...document.querySelectorAll('#dev>iframe')].some(f=>f.src.includes('/so/login.html'))");
 await p.wait(900);await p.shot("oz"+n);L.push("oz"+n);
 const v=await p.app("view"),ok=a[0]===6&&Math.abs(a[1]-w/2)<2&&a[2]>0&&v==="home"&&!p.log.some(x=>x.startsWith("ERR"));
 if(!ok){bad++;console.log("!! 켤 때가 달라요",n,a,v,p.log.slice(0,3).join("\n"))}else console.log("ok",n,a.join(),v)}
await sheet(L,"open",240);C.close();process.exitCode=bad?1:0;
