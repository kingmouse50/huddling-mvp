// 소개의 뼈대: 첫 화면 끝에 걸린 기기, 세 장면, 마지막. 문구는 copy.mjs에 있어요
import T from "./copy.mjs";
const u = (n) => `/land/${n}`;
const img = (n, c = "") => `<img ${c ? `class="${c}" ` : ""}data-src="${u(n)}" alt="">`;
const tx = (i) => `<div class="tx"><span class="lb r">${T[i].l}</span><h2 class="r" style="--k:.06s">${T[i].t}</h2><p class="ds r" style="--k:.14s">${T[i].d}</p></div>`;
// 영상마다 지금 쓰는 번호. 없으면 1이에요. 영상이나 멈춘 그림을 바꾸면 이름의 번호와 여기를 같이 올려요
const V = { up: [1, 2], view: [2, 2], "view-p": [2, 2] }; // [영상, 멈춘 그림]
const clip = (n) => { const [a, b] = V[n] || [1, 1]; return [`${u(n)}-${a}.mp4`, `${u(n)}-${b}.webp`]; };
// 기기 하나: 폭 600부터(펼친 폴드와 듀오, 패드, PC) 휴대폰에서 노트북으로 바뀌고 PC 영상을 틀어요. still은 움직임을 끈 사람에게 보여 줄 그림이 따로 있을 때
const ph = (n, still) => {
  const [m, mp] = clip(n), [p, pp] = clip(`${n}-p`), s = still ? ` data-ms="${u(n)}-r-1.webp" data-ps="${u(n)}-p-r-1.webp"` : "";
  return `<div class="ph" aria-hidden="true"><div class="sc"><video muted playsinline loop preload="none" tabindex="-1" data-m="${m}" data-mp="${mp}" data-p="${p}" data-pp="${pp}"${s}></video></div><picture><source media="(min-width:600px)" data-srcset="${u("pc-1.webp")}">${img("phone-1.webp")}</picture></div>`;
};
const star = (x, y, w, i, c = "#A5D3F7") => `<i class="sk tk" style="${x};top:${y};width:${w}px;--i:${i};--d:${4 + (i % 3)}s"><svg viewBox="0 0 14 14"><path d="M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z" fill="${c}"/></svg></i>`;
const pl = (n, x, y, w, i) => `<i class="sk fo" style="${x};top:${y};width:${w}px;--i:${i}">${img(`pl${n}-1.webp`)}</i>`;
const Y = "#FEE597";

const html = `<div id="ld">
<section class="sec ldh">${ph("mine", 1)}</section>
<section class="sec rv">${tx(0)}${ph("up")}</section>
<section class="sec ng rv">${pl(20, "left:9%", "calc(var(--gp)*-.84)", 72, 0)}${pl(34, "right:11%", "calc(var(--gp)*-.62)", 54, 1)}${star("left:38%", "calc(var(--gp)*-.44)", 14, 1, "#fff")}${star("right:34%", "calc(var(--gp)*-.24)", 16, 2, Y)}${pl(62, "right:10%", "calc(100% + var(--gp)*.26)", 62, 2)}${star("left:18%", "calc(100% + var(--gp)*.2)", 14, 1, "#fff")}${star("left:34%", "calc(100% + var(--gp)*.52)", 14, 3, "#fff")}${star("left:7%", "1.2%", 18, 0, Y)}${star("right:4%", "5%", 14, 1)}${star("left:5%", "46%", 12, 2)}${star("right:5%", "58%", 18, 3, Y)}${star("left:9%", "88%", 14, 4)}${star("right:12%", "92%", 12, 5)}${tx(1)}${ph("born")}</section>
<section class="sec rv">${tx(2)}${ph("view")}</section>
<section class="end rv"><div class="et"><h2 class="r">${T[3].t}</h2><p class="ds r" style="--k:.08s">${T[3].d}</p></div>${img("hill-1.webp", "hl")}<div class="kt" aria-hidden="true"></div><div class="st"></div></section></div>`;

export default html;
