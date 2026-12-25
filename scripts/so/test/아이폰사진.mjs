// 아이폰 사진 형식(HEIC)을 고르면 바꿔서 열리는지. 시험 사진은 맥의 sips로 만든 것이에요(실제 아이폰 사진은 아니에요).
// 쓰는 법: node scripts/so/test/아이폰사진.mjs [더 볼 heic 파일]
import fs from "node:fs";
import { flow, D } from "./flow.mjs";
const more = process.argv.slice(2);
await flow("heic", "s=home&k=up", {}, async (p) => {
  await p.ready();
  await p.tw(3);
  const see = (file) => {
    const b = fs.readFileSync(file).toString("base64");
    return p.ev(`(async()=>{const f=new File([Uint8Array.from(atob("${b}"),c=>c.charCodeAt(0))],"IMG.HEIC",{type:""}),t=performance.now();
      const n=await createImageBitmap(f).then(()=>1,()=>0);let u;try{u=await PRE_.small(f)}catch(e){return JSON.stringify({own:n,err:String(e.message||e)})}
      const ms=Math.round(performance.now()-t),m=new Image();m.src=u;await m.decode();const c=document.createElement("canvas");c.width=m.width;c.height=m.height;const x=c.getContext("2d");x.drawImage(m,0,0);
      const at=(a,b)=>[...x.getImageData(m.width*a,m.height*b,1,1).data].slice(0,3).join(",");
      return JSON.stringify({own:n,w:m.width,h:m.height,ms,"왼위":at(.25,.25),"오위":at(.75,.25),"왼아래":at(.25,.75),"오아래":at(.75,.75),left:[...document.body.children].filter(e=>e.tagName=="IFRAME"&&e.hidden).length})})()`);
  };
  for (const f of [D + "iphone.heic", D + "p3.heic", ...more]) console.log(f.split("/").pop(), await see(f));
  const r = JSON.parse(await see(D + "iphone.heic"));
  if (r.err || r.w !== 1200 || r.h !== 1600 || r.left) console.log("!! 돌려 찍은 사진이 바로 서지 않거나 창이 남았어요", JSON.stringify(r));
  // p3.heic에 적힌 값은 200,72,64이고, 맥이 바꾼 정답은 217,60,55예요
  const c = JSON.parse(await see(D + "p3.heic"))["왼위"].split(",").map(Number);
  if ([217, 60, 55].some((v, i) => Math.abs(v - c[i]) > 6)) console.log("!! 넓은 색이 맞지 않아요", c.join(","));
  console.log("다른 파일", await see(D + "bad.jpg"));
  // 고르는 창에서 올리기까지
  const o = await p.S("Runtime.evaluate", { expression: p.F("app") + ".document.querySelector('input[type=file]')" });
  await p.click("app", "#plus");
  await p.tw(1);
  await p.S("DOM.setFileInputFiles", { files: [D + "iphone.heic"], objectId: o.result.objectId });
  await p.wait(3500);
  await p.tw(2.5);
  await p.snap();
  await p.in("up", "$('tx').value='아이폰 사진';$('tx').dispatchEvent(new Event('input',{bubbles:true}))");
  await p.tw(0.5);
  await p.click("up", "#nb");
  await p.wait(1800);
  await p.tw(4);
  await p.snap();
  const t = await p.app("U.tx[0]");
  if (t !== "아이폰 사진") console.log("!! 올라가지 않았어요", t);
});
