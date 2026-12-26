// 랜딩(기본 주소를 로그인 없이 열었을 때 첫 화면 아래로 이어지는 소개)을 파일 하나로 묶어요.
// 쓰는 법: 저장소의 맨 위 폴더에서 node scripts/land/build.mjs
// - 그림과 영상은 public/land/에 있어요. 바꿀 때는 이름 끝의 번호를 올려요(한 번 받으면 다시 받지 않게 해 뒀어요).
// - 앱 화면(public/so)과는 따로라서, 시안을 다시 묶어도 그대로 있어요.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import html from "./html.mjs";

const HERE = import.meta.dirname, OUT = path.join(HERE, "../../public/land");
const read = (f) => fs.readFileSync(path.join(HERE, f), "utf8");
const js = read("land.js").replace("/*KITO*/", () => read("kito.js")).replace("/*PLANET*/", () => read("planet.js")).replace("/*FRIENDS*/", () => read("friends.js")).replace('"/*CSS*/"', () => JSON.stringify(read("land.css"))).replace('"/*HTML*/"', () => JSON.stringify(html));
for (const [, n] of js.matchAll(/\/land\/([\w-]+\.\w+)/g)) if (!fs.existsSync(path.join(OUT, n))) throw new Error(`public/land/${n}이 없어요.`);
const name = `land-${crypto.createHash("sha1").update(js).digest("hex").slice(0, 10)}.js`;
for (const f of fs.readdirSync(OUT)) if (/^land-\w+\.js$/.test(f)) fs.rmSync(path.join(OUT, f));
fs.writeFileSync(path.join(OUT, name), js);

// 바깥 틀에 넣는 짧은 코드. 첫 화면이 아니면 아무 일도 하지 않아요
// 1) 첫 화면을 받기 시작하면 first.css를 바로 넣어요. 늦게 넣으면 로고와 버튼이 떴다가 위로 밀려요
//    저장된 파일로 빨리 열리는 두 번째 방문에서는 별이 닿을 자리(login.html의 STAR)를 그보다 먼저 정해 버려요. 그때는 같은 시각에 이어서 다시 정해요
// 2) 첫 화면이 다 뜨면(rdy) 그 안에 소개를 붙여요. first.css는 맨 뒤로 옮겨서 첫 화면의 모양보다 나중에 읽히게 해요
const css = read("first.css").replace(/\/\*.*?\*\//gs, "").replace(/\n+/g, "").trim();
const stub = `(()=>{const t=Date.now();let c;const f=()=>{if(Date.now()-t>3e4)return;requestAnimationFrame(f0);const d=document.querySelector('#dev>iframe[src*="/so/login.html"]')?.contentDocument;if(!d?.body||!d.URL.includes("/so/login.html"))return;if(c?.ownerDocument!==d){c=d.createElement("style");c.textContent=${JSON.stringify(css)};d.head.append(c);const w=d.defaultView,S=()=>d.getAnimations().find(a=>a.id==="star"),a=S();if(a){const t=a.currentTime,m=w.setTimeout;a.cancel();w.setTimeout=()=>0;try{w.STAR()}finally{w.setTimeout=m}const b=S();if(b)b.currentTime=t}}if(!d.body.classList.contains("rdy"))return;f0=()=>{};d.head.append(c);d.defaultView.dispatchEvent(new Event("resize"));const s=d.createElement("script");s.src="/land/${name}";d.body.append(s)};let f0=()=>f();f()})()`;
fs.writeFileSync(path.join(HERE, "../../lib/land.ts"), `// scripts/land/build.mjs가 만들어요. 랜딩이 바뀌면 값도 바뀌어요.\nexport const LAND = ${JSON.stringify(`<script>${stub}</script>`)};\n`);
console.log(name, `${Math.round(js.length / 1024)}KB`, `첫 화면 몫 ${(stub.length / 1024).toFixed(1)}KB`);
