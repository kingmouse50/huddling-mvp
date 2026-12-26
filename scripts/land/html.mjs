// 소개의 뼈대: 첫 화면 끝에 걸린 기기와 그 뒤의 사진, 세 장면(가운데는 행성이 태어나는 밤), 마지막. 문구는 copy.mjs에 있어요
import T from "./copy.mjs";
const u = (n) => `/land/${n}`;
const img = (n, c = "") => `<img ${c ? `class="${c}" ` : ""}data-src="${u(n)}" alt="">`;
const tx = (i) => `<div class="tx"><span class="lb r">${T[i].l}</span><h2 class="r" style="--k:.06s">${T[i].t}</h2><p class="ds r" style="--k:.14s">${T[i].d}</p></div>`;
// 영상마다 지금 쓰는 번호. 없으면 1이에요. 영상이나 멈춘 그림을 바꾸면 이름의 번호와 여기를 같이 올려요
const V = { up: [2, 3], "up-p": [2, 2], view: [3, 3], "view-p": [3, 3] }; // [영상, 멈춘 그림]
const clip = (n) => { const [a, b] = V[n] || [1, 1]; return [`${u(n)}-${a}.mp4`, `${u(n)}-${b}.webp`]; };
// 기기 하나: 폭 600부터(펼친 폴드와 듀오, 패드, PC) 휴대폰에서 노트북으로 바뀌고 PC 영상을 틀어요. still은 움직임을 끈 사람에게 보여 줄 그림이 따로 있을 때
const ph = (n, still, back = "") => {
  const [m, mp] = clip(n), [p, pp] = clip(`${n}-p`), s = still ? ` data-ms="${u(n)}-r-1.webp" data-ps="${u(n)}-p-r-1.webp"` : "";
  return `<div class="ph" aria-hidden="true"><div class="sc"><video muted playsinline loop preload="none" tabindex="-1" data-m="${m}" data-mp="${mp}" data-p="${p}" data-pp="${pp}"${s}></video></div><picture><source media="(min-width:600px)" data-srcset="${u("pc-1.webp")}">${img("phone-1.webp")}</picture>${back}</div>`;
};
// 이름은 첫 화면(login.html)의 것과 겹치지 않게 지어요. 겹치면 그쪽의 모양이 섞여요
// 첫 화면의 기기 뒤로 펼쳐지는 친구들 사진 두 장. [사진, 쪽, 기울기]. 높이는 land.css에 있어요(왼쪽은 위에서, 오른쪽은 아래에서 같은 거리)
const cards = `<div class="zbk">${[["town", -1, -9], ["dusk", 1, 8]].map(([n, x, d]) => `<i class="pc" style="--x:${x};--r:${d}deg"><i class="zin"><i class="zfl">${img("card-1.webp", "cd")}${img(`ph-${n}-1.webp`, "pp")}</i></i></i>`).join("")}</div>`;
// 행성이 태어나는 장면: 화면 폭 가득한 언덕, 씨앗과 별 다섯, 행성, 키토. 움직임은 planet.js에 있어요
const born = `<div class="x2" aria-hidden="true"><div class="hw">${img("hill-1.webp")}${img("hill-n-1.webp", "hn")}</div><i class="xfd"></i><div class="xpn"><i class="ha"></i>${img("rays-1.webp", "ry")}<div class="pf"><div class="pb">${img("pt-back-1.webp", "rb")}${img("pt-base-1.webp")}<div class="xcl"><div class="xsf">${img("pt-surf-1.webp").repeat(2)}</div></div>${img("pt-top-1.webp")}${img("pt-front-1.webp", "rf")}${img("pt-mark-1.webp")}</div></div>${img("seed-1.webp", "sd")}${[40, 34, 38, 32, 32].map((w) => `<div class="xs" style="--w:${w}px"><i>${img("star-1.webp")}</i></div>`).join("")}<i class="gl"></i></div><div class="xk2"></div></div>`;
// 앞 기기에서 올린 사진이 별이 되어 내려오는 것
const drop = `<div class="x2a" aria-hidden="true"><i class="go"><i class="gy"><i class="ca">${img("ph-sea-1.webp")}</i><i class="sr">${img("star-1.webp")}</i></i></i></div>`;
const star = (x, y, w, i, c = "#A5D3F7") => `<i class="sk tk" style="${x};top:${y};width:${w}px;--i:${i};--d:${4 + (i % 3)}s"><svg viewBox="0 0 14 14"><path d="M7,0Q8.26,5.74 14,7Q8.26,8.26 7,14Q5.74,8.26 0,7Q5.74,5.74 7,0Z" fill="${c}"/></svg></i>`;
const pl = (n, x, y, w, i) => `<i class="sk fo" style="${x};top:${y};width:${w}px;--i:${i}">${img(`pl${n}-1.webp`)}</i>`;
const Y = "#FEE597";

const html = `<div id="ld">
<section class="sec ldh">${ph("mine", 1, cards)}</section>
<section class="sec rv">${tx(0)}${ph("up")}</section>
<section class="sec ng rv">${pl(20, "left:9%", "calc(var(--gp)*-.84)", 72, 0)}${pl(34, "right:11%", "calc(var(--gp)*-.62)", 54, 1)}${star("left:38%", "calc(var(--gp)*-.44)", 14, 1, "#fff")}${star("right:34%", "calc(var(--gp)*-.24)", 16, 2, Y)}${star("left:7%", "1.2%", 18, 0, Y)}${star("right:4%", "5%", 14, 1)}${star("left:5%", "46%", 12, 2)}${star("right:5%", "58%", 18, 3, Y)}${star("left:9%", "88%", 14, 4)}${star("right:12%", "92%", 12, 5)}${tx(1)}${born}${drop}</section>
<section class="sec rv">${tx(2)}${ph("view")}</section>
<section class="end rv"><div class="et"><h2 class="r">${T[3].t}</h2><p class="ds r" style="--k:.08s">${T[3].d}</p></div>${img("hill-1.webp", "hl")}<div class="kt" aria-hidden="true"></div><div class="st"></div></section></div>`;

export default html;
