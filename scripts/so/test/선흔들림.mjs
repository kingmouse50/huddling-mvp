// 검은 선이 흔들리는 움직임이 필터 없이(미리 그린 네 장으로) 도는지, 네 장이 서로 다른지 봐요.
// 필터로 돌리면 아이폰에서 0.25초마다 화면이 멈춰요(12/25 금)
// 쓰는 법: node scripts/so/test/선흔들림.mjs home | out
import { flow } from "./flow.mjs";
const F = "[...document.querySelectorAll('*')].filter(e=>/url\\(.?#(ln[abc]|bo[smx]|gr|l[bs])\\d/.test(getComputedStyle(e).filter)).map(e=>e.id||e.localName)";

const ck = (n, ok, v) => (console.log(ok ? "좋음" : "!!", n, ok ? "" : JSON.stringify(v)));
if (process.argv[2] !== "out") await flow("bl", "s=home&k=done", { h: 844 }, async (p) => {
  await p.ready();
  for (let i = 0; i < 12; i++) await p.tw(0.3), await p.wait(200);
  ck("홈에 필터 없음", (await p.app(F)).length === 0, await p.app(F));
  const g = await p.app("(()=>{const a=[...document.querySelectorAll('#hln,#sdi img,#p0 .g')].map(e=>!!e.bl_),k=[...document.querySelectorAll('#kp img')].filter(e=>e.bl_).length;return{a,k,c:!!document.getElementById('c1').bl_}})()");
  ck("언덕, 씨앗, 사진 테두리, 카드, 키토가 미리 그린 그림으로 바뀜", g.a.every(Boolean) && g.k > 8 && g.c, g);
  const s = new Set();
  for (let i = 0; i < 8; i++) await p.tw(0.13), s.add(await p.app("document.getElementById('hln').style.backgroundPosition"));
  ck("네 장이 돌아가며 보임", s.size === 4, [...s]);
  const d = await p.app(`(async()=>{const u=/url\\("?([^")]+)/.exec(document.getElementById('hln').style.background)[1],i=new Image;i.src=u;await i.decode();const c=document.createElement('canvas'),w=c.width=i.width/2,h=c.height=i.height/2,x=c.getContext('2d'),r=[];for(let n=0;n<4;n++){x.clearRect(0,0,w,h);x.drawImage(i,-(n&1)*w,-(n>>1)*h);const d=x.getImageData(0,0,w,h).data;let t=0,q=0;for(let k=0;k<d.length;k+=4)if(d[k+3]>99){t++;q=(q*31+k)%1e9}r.push([t,q])}return{r,m:Math.max(i.width,i.height)}})()`);
  const n = d.r.map((q) => q[0]);
  ck("네 장의 선이 서로 다르고 굵기는 비슷함", new Set(d.r.map(String)).size === 4 && Math.max(...n) / Math.min(...n) < 1.05, d.r);
  ck("이은 그림이 4096을 넘지 않음", d.m <= 4096, d.m);
  await p.snap();
});
else await flow("bo", "s=out", { h: 844 }, async (p) => {
  await p.wait(3500);
  const q = await p.ev(`(()=>{const d=[...document.querySelectorAll('iframe')].at(-1).contentWindow;return[d.eval(${JSON.stringify(F)}).length,[...d.document.querySelectorAll('.lb,.ls')].filter(e=>e.bl_).length]})()`);
  ck("첫 화면에 필터 없음", q[0] === 0 && q[1] >= 4, q);
  await p.snap();
});
