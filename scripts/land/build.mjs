// 랜딩(기본 주소를 로그인 없이 열었을 때 첫 화면 아래로 이어지는 소개)을 파일 하나로 묶어요.
// 쓰는 법: 저장소의 맨 위 폴더에서 node scripts/land/build.mjs
// - 그림과 영상은 public/land/에 있어요. 바꿀 때는 이름 끝의 번호를 올려요(한 번 받으면 다시 받지 않게 해 뒀어요).
// - 앱 화면(public/so)과는 따로라서, 시안을 다시 묶어도 그대로 있어요.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import T from "./copy.mjs";

const HERE = import.meta.dirname, OUT = path.join(HERE, "../../public/land");
const read = (f) => fs.readFileSync(path.join(HERE, f), "utf8");
const u = (n) => `/land/${n}`;
const img = (n, c = "") => `<img ${c ? `class="${c}" ` : ""}data-src="${u(n)}" alt="">`;
const tx = (i) => `<div class="tx"><span class="lb r">${T[i].l}</span><h2 class="r" style="--k:.06s">${T[i].t}</h2><p class="ds r" style="--k:.14s">${T[i].d}</p></div>`;
const ph = (n) => `<div class="ph" aria-hidden="true"><div class="sc"><video muted playsinline loop preload="none" tabindex="-1" data-src="${u(n)}-1.mp4" data-poster="${u(n)}-1.webp"></video></div>${img("phone-1.webp")}</div>`;
const star = (x, y, w, i, c = "#A5D3F7") => `<i class="sk tk" style="${x};top:${y};width:${w}px;--i:${i};--d:${4 + (i % 3)}s"><svg viewBox="0 0 14 14"><path d="M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z" fill="${c}"/></svg></i>`;
const pl = (n, x, y, w, i) => `<i class="sk fo" style="${x};top:${y};width:${w}px;--i:${i}">${img(`pl${n}-1.webp`)}</i>`;
const Y = "#FEE597";

const html = `<button class="dwn" type="button" aria-label="소우주 소개 보기"><img src="${u("chev-1.webp")}" alt=""></button><div id="ld">
<section class="sec rv">${tx(0)}${ph("up")}</section>
<div class="bnd b1" aria-hidden="true">${pl(20, "left:12%", "8%", 84, 0)}${pl(34, "right:14%", "40%", 60, 1)}${star("left:30%", "66%", 14, 1, "#fff")}${star("right:34%", "82%", 18, 2, Y)}</div>
<section class="sec ng rv">${star("left:7%", "8%", 18, 0, Y)}${star("right:4%", "5%", 14, 1)}${star("left:5%", "46%", 12, 2)}${star("right:5%", "58%", 18, 3, Y)}${star("left:9%", "88%", 14, 4)}${star("right:12%", "92%", 12, 5)}${tx(1)}${ph("born")}</section>
<div class="bnd b2" aria-hidden="true">${star("left:16%", "10%", 14, 1)}${pl(62, "right:16%", "44%", 72, 2)}${star("left:28%", "64%", 14, 3, "#fff")}</div>
<section class="sec rv">${tx(2)}${ph("view")}</section>
<section class="end rv"><h2 class="r">${T[3].t}</h2><p class="ds r" style="--k:.08s">${T[3].d}</p>${img("hill-1.webp", "hl")}${img("kito-1.webp", "kt")}<div class="st"></div></section></div>`;

const js = read("land.js").replace('"/*CSS*/"', () => JSON.stringify(read("land.css"))).replace('"/*HTML*/"', () => JSON.stringify(html));
for (const [, n] of js.matchAll(/\/land\/([\w-]+\.\w+)/g)) if (!fs.existsSync(path.join(OUT, n))) throw new Error(`public/land/${n}이 없어요.`);
const name = `land-${crypto.createHash("sha1").update(js).digest("hex").slice(0, 10)}.js`;
for (const f of fs.readdirSync(OUT)) if (/^land-\w+\.js$/.test(f)) fs.rmSync(path.join(OUT, f));
fs.writeFileSync(path.join(OUT, name), js);

// 바깥 틀에 넣는 짧은 코드: 첫 화면이 다 뜨면 그 안에 랜딩을 붙여요. 첫 화면이 아니면 아무 일도 하지 않아요
const stub = `(()=>{const t=Date.now(),q=setInterval(()=>{if(Date.now()-t>3e4)return clearInterval(q);const d=document.querySelector('#dev>iframe[src*="/so/login.html"]')?.contentDocument;if(!d?.body?.classList.contains("rdy"))return;clearInterval(q);const s=d.createElement("script");s.src="/land/${name}";d.body.append(s)},60)})()`;
fs.writeFileSync(path.join(HERE, "../../lib/land.ts"), `// scripts/land/build.mjs가 만들어요. 랜딩이 바뀌면 값도 바뀌어요.\nexport const LAND = ${JSON.stringify(`<script>${stub}</script>`)};\n`);
console.log(name, `${Math.round(js.length / 1024)}KB`);
