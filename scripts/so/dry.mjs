// 어긋난 자리만 모두 말해요: node scripts/so/dry.mjs 시안
import fs from "node:fs";import vm from "node:vm";
const html=fs.readFileSync(process.argv[2],"utf8"),codes=[];
for(let q=html.indexOf("<aside>");;){const i=html.indexOf("<script>",q);if(i<0)break;const j=html.indexOf("</script>",i);codes.push(html.slice(i+8,j));q=j+9}
console.log("코드 묶음",codes.length);const w={};
{const el=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>"":k===Symbol.iterator?function*(){}:el(),apply:()=>el(),set:()=>true});const ctx={window:w,console,document:el(),location:{hash:""},matchMedia:()=>({matches:false})};for(const f of["setInterval","setTimeout","addEventListener","requestAnimationFrame"])ctx[f]=()=>{};vm.createContext(ctx);vm.runInContext(codes[0],ctx,{timeout:60000})}
for(const k of["A","D0","ACC","FRS","PLP","PLB","PLN","PLS","SDC","KPT","RVF","LPF","HLS","PRT","PRI","APP"])if(!w[k])console.log("없음",k);
console.log("window에 있는 것",Object.keys(w).join(" "));
const E=await import("./edits.mjs");
const chk=(n,t,L)=>{for(const[f,to,why]of L){const c=typeof f==="string"?t.split(f).length-1:(t.match(new RegExp(f,"g"))||[]).length;if(c!==1)console.log(`X ${n} | ${why} | ${c}곳 | ${String(f).slice(0,150)}`);else t=t.replace(f,()=>to)}};
chk("홈",w.APP,E.APP);chk("사진",w.FRS.up,E.UP);chk("행성보기",w.FRS.rv,E.RV);chk("내사진",w.FRS.my,E.MY);chk("첫화면",w.PRT.login,E.ENTRY);chk("첫화면L",w.PRT.login,E.LOGIN);chk("초대",w.PRT.inv,E.ENTRY);chk("초대I",w.PRT.inv,E.INV);chk("튜토리얼",w.PRT.tut,E.TUT);
const START="Promise.all([document.fonts.load(";console.log("시작 줄",w.APP.split(START).length-1);
const WAIT=/document\.fonts\.load\('\d+px "Griun Popcorn"','가'\)/g;for(const[k,t]of[["app",w.APP],["up",w.FRS.up],["tut",w.PRT.tut]])console.log("글꼴 기다림",k,(t.match(WAIT)||[]).length);
fs.writeFileSync(process.argv[3]||"/dev/null",JSON.stringify({APP:w.APP,rv:w.FRS.rv,up:w.FRS.up,RVF:w.RVF}));
console.log("data: 그림이 아닌 것",[...new Set((JSON.stringify(w.A)+w.APP+JSON.stringify(w.FRS)+JSON.stringify(w.PRT)).match(/data:[a-z]+\/[a-z0-9+.-]+/g))].join(" "));
