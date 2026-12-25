import{flow}from"./flow.mjs";
await flow("tu","s=tut&k=first",{},async p=>{
 const X=q=>`(()=>{const f=[...document.querySelectorAll('iframe')].find(f=>f.src.includes('/so/tut.html'));if(!f)return null;const w=f.contentWindow,d=w.document;return (${q})})()`;
 await p.wait(2500);let same=0;const t0=Date.now();
 for(let i=0;i<34&&Date.now()-t0<43000;i++){
  const b=await p.ev(X("(()=>{const e=d.getElementById('btn')||d.querySelector('button');const s=w.getComputedStyle(e),r=e.getBoundingClientRect();return {o:+s.opacity,v:s.visibility,x:r.x+r.width/2,y:r.y+r.height/2,t:[...e.querySelectorAll('*')].filter(z=>!z.children.length&&w.getComputedStyle(z).opacity>.5&&z.textContent.trim()).map(z=>z.textContent.trim()).join('/')}})()"));
  if(!b){console.log("튜토리얼 끝",Date.now()-t0);break}
  if(b.o>.9){await p.snap();await p.tap(b.x,b.y)}
  else{const e=await p.ev(X("[...d.querySelectorAll('button,[role=button],input,div[id]')].filter(e=>{const r=e.getBoundingClientRect(),s=w.getComputedStyle(e);return r.width>20&&r.width<90&&r.height<90&&r.y>300&&+s.opacity>.8&&s.visibility!='hidden'&&s.pointerEvents!='none'&&d.elementFromPoint(r.x+r.width/2,r.y+r.height/2)&&e.contains(d.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}).map(e=>{const r=e.getBoundingClientRect();return[e.id||e.className,Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]})"));
   if(e?.length&&i>7){console.log(i,JSON.stringify(e).slice(0,300));await p.snap();const z=e.length>3?e[1]:e[0];await p.tap(z[1],z[2])}}
  await p.wait(1100);
 }
 await p.wait(3000);await p.snap();console.log(await p.st().catch(e=>e.message),await p.log_());
});
