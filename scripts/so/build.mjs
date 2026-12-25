// 확정된 시안(HTML 한 파일)에서 화면을 꺼내 앱이 쓰는 파일(public/so)로 묶어요.
// 쓰는 법: node scripts/so/build.mjs "<시안 파일 경로>"
// - 화면의 모양과 움직임은 시안 코드를 그대로 써요. 진짜 자료를 잇는 곳만 아래 EDIT에서 바꿔요.
// - EDIT의 찾는 글자는 정확히 한 번만 있어야 해요. 시안이 바뀌어 어긋나면 여기서 멈춰요.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { FONT, FONT2, FROM } from "./font.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "../../public/so");
const SRC = process.argv[2];
if (!SRC) throw new Error("시안 파일 경로를 적어 주세요.");

// ── 1. 시안 안의 자료를 꺼내요
const html = fs.readFileSync(SRC, "utf8");
const codes = [];
for (let q = html.indexOf("<aside>"); ; ) {
  const i = html.indexOf("<script>", q);
  if (i < 0) break;
  const j = html.indexOf("</script>", i);
  codes.push(html.slice(i + 8, j));
  q = j + 9;
}
if (codes.length !== 3) throw new Error(`코드 묶음이 3개여야 해요(지금 ${codes.length}개).`);
const w = {};
{
  const el = () =>
    new Proxy(function () {}, {
      get: (t, k) => (k === Symbol.toPrimitive ? () => "" : k === Symbol.iterator ? function* () {} : el()),
      apply: () => el(),
      set: () => true,
    });
  const ctx = { window: w, console, document: el(), location: { hash: "" }, matchMedia: () => ({ matches: false }) };
  for (const f of ["setInterval", "setTimeout", "addEventListener", "requestAnimationFrame"]) ctx[f] = () => {};
  vm.createContext(ctx);
  vm.runInContext(codes[0], ctx, { timeout: 60000 });
}
for (const k of ["A", "D0", "ACC", "FRS", "PLP", "PLB", "PLN", "PLS", "SDC", "KPT", "RVF", "LPF", "HLS", "PRT", "PRI", "APP"])
  if (!w[k]) throw new Error(`시안에 ${k}가 없어요.`);

// ── 2. 글자로 들어 있던 그림을 파일로 바꿔요
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, "i"), { recursive: true });
const made = new Map();
let bytes = 0;
// 한 번 바꾼 그림은 담아 두고 다음에 다시 써요(시안이 조금 바뀌었을 때 빨리 끝나게).
const CACHE = path.join(HERE, "../../node_modules/.cache/so");
fs.mkdirSync(CACHE, { recursive: true });
async function toFile(uri) {
  if (made.has(uri)) return;
  const m = /^data:image\/(webp|png|jpeg);base64,(.+)$/s.exec(uri);
  if (!m) throw new Error(`모르는 그림이에요: ${uri.slice(0, 60)}`);
  let buf = Buffer.from(m[2], "base64");
  if (m[1] !== "webp") {
    // 무거운 PNG와 JPEG는 가벼운 WebP로 바꿔요(투명한 곳은 그대로).
    const kept = path.join(CACHE, crypto.createHash("sha1").update(buf).digest("hex"));
    if (fs.existsSync(kept)) buf = fs.readFileSync(kept);
    else {
      buf = await sharp(buf).webp(m[1] === "png" ? { quality: 92, alphaQuality: 100, effort: 6 } : { quality: 86, effort: 6 }).toBuffer();
      fs.writeFileSync(kept, buf);
    }
  }
  const name = `${crypto.createHash("sha1").update(buf).digest("hex").slice(0, 12)}.webp`;
  if (made.has(uri)) return;
  fs.writeFileSync(path.join(OUT, "i", name), buf);
  made.set(uri, `/so/i/${name}`);
  bytes += buf.length;
}
const DATA = /data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/=]+/g;
async function strip(text) {
  const all = [...new Set(text.match(DATA) ?? [])];
  for (let i = 0; i < all.length; i += 8) await Promise.all(all.slice(i, i + 8).map(toFile));
  return text.replace(DATA, (u) => made.get(u));
}
const json = async (v) => await strip(JSON.stringify(v));

// 보기 사진은 앱에 넣지 않아요.
const SAMPLE = /^(ph|dm)\d+$/;
const A = Object.fromEntries(Object.entries(w.A).filter(([k]) => !SAMPLE.test(k)));
// 주제 이름의 글꼴은 파일 대신 주소로 넣어요(파일은 배포할 때 font.mjs가 받아요)
if (!/^data:font\/woff;base64,/.test(A.tf)) throw new Error("시안에 주제 이름의 글꼴이 없어요.");
A.tf = w.A.tf = FONT2;

// ── 3. 진짜 자료를 잇는 곳
function edit(name, text, list) {
  for (const [from, to, why] of list) {
    const n = typeof from === "string" ? text.split(from).length - 1 : (text.match(new RegExp(from, "g")) ?? []).length;
    if (n !== 1) throw new Error(`${name}: "${why}" 자리가 ${n}곳이에요. 시안이 바뀌었는지 봐 주세요.`);
    text = text.replace(from, () => to);
  }
  return text;
}
const { APP, UP, RV, MY, ENTRY, LOGIN, INV, TUT } = await import("./edits.mjs");
const live = (f) => fs.readFileSync(path.join(HERE, f), "utf8");
const T = w.FRS.T;
const getA = (p) => p.split(".").reduce((o, q) => o[q], A);
const fill = (h) =>
  `${h}<style>#root{overflow:clip}</style>`.replace(/~~([\w:.]+)~~/g, (m, q) => {
    if (q[0] !== "a" || q[1] !== ":") return T[+q];
    const k = q.slice(2);
    return SAMPLE.test(k) ? "" : getA(k);
  });
const pre = (h) => h.replace(/@~(\w+):(\w+)~@/g, (m, a, b) => (a === "A" ? w.A[b] : w.PRI[+b]));
const START = "Promise.all([document.fonts.load(";

const docs = {};
{
  let t = edit("홈", w.APP, APP);
  // 진짜 자료를 잇는 코드는 화면 코드 다음, 시작하는 줄 앞에 넣어요.
  const i = t.lastIndexOf(START);
  if (i < 0 || t.indexOf(START) !== i) throw new Error("홈: 시작하는 줄을 찾지 못했어요.");
  t = `${t.slice(0, i)}</script><script>${live("live.js")}</script><script>${t.slice(i)}`;
  docs.app = t;
}
docs.up = fill(edit("사진 올리기", w.FRS.up, UP));
docs.rv = fill(edit("행성 보기", w.FRS.rv, RV));
docs.my = fill(edit("내 사진", w.FRS.my, MY));
docs.login = pre(edit("첫 화면", edit("첫 화면", w.PRT.login, ENTRY), LOGIN));
docs.inv = pre(edit("초대 화면", edit("초대 화면", w.PRT.inv, ENTRY), INV));
docs.tut = pre(edit("튜토리얼", w.PRT.tut, TUT));

// 글꼴이 늦게 와도 화면이 멈추지 않게, 기다리는 일을 바깥 틀(shell.js의 font)에 맡겨요.
const WAIT = /document\.fonts\.load\('\d+px "Griun Popcorn"','가'\)/g;
for (const k of ["app", "up", "tut"]) {
  if ((docs[k].match(WAIT) ?? []).length !== 1) throw new Error(`${k}: 글꼴을 기다리는 자리가 하나가 아니에요.`);
  docs[k] = docs[k].replace(WAIT, (m) => `parent.${k === "up" ? "parent." : ""}PRE_.font(${m},window)`);
}

// 그림을 받다가 끊기면 다시 받는 코드는 모든 화면의 맨 앞에 넣어요(먼저 듣고 있어야 놓치지 않아요).
const FIRST = '<meta charset="utf-8">', LOST = `${FIRST}<style>[data-lost]{visibility:hidden!important}</style><script>${live("lost.js")}</script>`;
for (const [k, t] of Object.entries(docs)) {
  if (t.split(FIRST).length !== 2) throw new Error(`${k}: 맨 앞자리를 찾지 못했어요.`);
  // 선이 흔들리는 화면에는 그 움직임을 가볍게 돌리는 코드도 같이 넣어요
  const HEAD = t.includes("BOIL") ? `${LOST}<script>${live("boil.js")}</script>` : LOST;
  // 다크 모드에서 색을 억지로 뒤집는 휴대폰(갤럭시)에서도 밝게 두라는 표시. 바깥 틀에 적은 것은 안쪽 화면에 전해지지 않아서 화면마다 있어야 해요
  const LIGHT = t.includes('<meta name="color-scheme"') ? "" : '<meta name="color-scheme" content="only light">';
  const s = (await strip(t)).replaceAll(FROM, FONT).replace(FIRST, () => HEAD.replace(FIRST, FIRST + LIGHT));
  if (!s.includes(FONT) || /https?:\/\/cdn\./.test(s)) throw new Error(`${k}: 글꼴 주소가 바뀌었는지 봐 주세요.`);
  if (/data:image\/(webp|png|jpeg)/.test(s)) throw new Error(`${k}: 글자로 된 그림이 남았어요.`);
  fs.writeFileSync(path.join(OUT, `${k}.html`), s);
  console.log(k, Math.round(s.length / 1024), "KB");
}

// ── 4. 바깥 틀이 쓰는 그림 표와 코드
{
  const keep = { A, D0: w.D0, ACC: w.ACC, PLP: w.PLP, PLB: w.PLB, PLN: w.PLN, PLS: w.PLS, SDC: w.SDC, KPT: w.KPT, RVF: w.RVF.replace(/, 철호 님이 고른 "가"/, ""), LPF: w.LPF, HLS: w.HLS };
  let s = "";
  for (const [k, v] of Object.entries(keep)) s += `window.${k}=${await json(v)};\n`;
  s += `window.FRS={up:1,rv:1,my:1};\n${await strip(codes[1])}\nwindow.P3.who0={...window.P3.who};\n`;
  if (s.includes("data:font/")) throw new Error("글꼴 파일이 a.js에 남았어요.");
  if (s.includes("철호")) throw new Error("사람 이름이 a.js에 남았어요.");
  fs.writeFileSync(path.join(OUT, "a.js"), s);
  console.log("a.js", Math.round(s.length / 1024), "KB");
}
fs.copyFileSync(path.join(HERE, "shell.js"), path.join(OUT, "shell.js"));
const ver = crypto.createHash("sha1");
for (const f of fs.readdirSync(OUT).filter((f) => f !== "i").sort()) ver.update(fs.readFileSync(path.join(OUT, f)));
const V = ver.digest("hex").slice(0, 10);
const OFF = JSON.parse(await json([w.A.sdl[6][0], w.A.sdl[6][1]]));
if (OFF.some((q) => !/^\/so\/i\/\w+\.webp$/.test(q))) throw new Error("끊겼을 때 쓰는 그림을 찾지 못했어요.");
fs.writeFileSync(path.join(HERE, "../../lib/so-version.ts"), `// scripts/so/build.mjs가 만들어요. 화면 파일이 바뀌면 값도 바뀌어요.\nexport const SO_VERSION = "${V}";\nexport const SO_FONT = "${FONT}";\n// 인터넷이 끊겼을 때의 화면에서만 쓰는 그림(기본 씨앗). 나머지는 앱이 받은 것을 같이 담아요(shell.js의 keep)\nexport const SO_OFF = ${JSON.stringify(OFF)};\n`);
console.log(`그림 ${made.size}개 ${(bytes / 1048576).toFixed(1)}MB, 버전 ${V}`);
