import{chrome,sheet}from"./cdp.mjs";
// 이용 약관과 처리방침의 머리: 휴대폰, 작은 휴대폰, PC. 맨 위와 내려 읽을 때
const C=await chrome(process.env.SLOT||"1"),L=[];let bad=0;
for(const[n,w,h]of[["m",390,844],["s",320,568],["p",1280,800]])for(const k of["terms","privacy"]){
 const p=await C.open("http://localhost:3000/"+k,{w,h});await p.wait(500);await p.shot(`d${n}${k[0]}`);L.push(`d${n}${k[0]}`);
 const m=async()=>JSON.parse(await p.ev("JSON.stringify((()=>{const b=document.querySelector('#b svg').getBoundingClientRect(),h=document.querySelector('h1').getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2,h.left+h.width/2,h.top+h.height/2,document.documentElement.scrollWidth].map(Math.round)})())"));
 const a=await m();await p.ev("scrollTo(0,900)");await p.wait(200);const z=await m();await p.shot(`e${n}${k[0]}`);if(k=="terms")L.push(`e${n}${k[0]}`);
 const hy=w>=700?58:Math.min(80,Math.max(44,h*.094)),hx=w>=700?64:34,ok=Math.abs(a[0]-hx)<2&&Math.abs(a[1]-hy)<2&&Math.abs(a[2]-w/2)<2&&Math.abs(a[3]-hy)<2&&a[4]<=w&&Math.abs(z[1]-44)<2;
 if(!ok){bad++;console.log("!! 자리가 달라요",n,k,a,z)}else console.log("ok",n,k,a.join(),"→",z.join());await p.close?.()}
await sheet(L,"doc",260);C.close();process.exitCode=bad?1:0;
