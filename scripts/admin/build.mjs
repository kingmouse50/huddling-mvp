// 관리자 페이지의 모양(page.css), 움직임(page.js), 그림(im/)을 lib/admin/files.ts 하나로 묶어요.
// 쓰는 법: node scripts/admin/build.mjs
// public/에 두지 않는 까닭: 거기 두면 관리자가 아닌 사람도 파일을 열 수 있어요. 관리자인 것을 확인한 뒤에만 한 장으로 보내요.
import fs from "node:fs";
import path from "node:path";
const H = import.meta.dirname, read = (f) => fs.readFileSync(path.join(H, f), "utf8");
const css = read("page.css").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n+/g, "\n").trim();
const js = `(()=>{${read("page.js")}})()`;
new Function(js); // 틀린 곳이 있으면 여기서 멈춰요
if (/<\/script/i.test(js) || /<\/style/i.test(css)) throw new Error("닫는 표시가 글 안에 있어요");
const im = Object.fromEntries(fs.readdirSync(path.join(H, "im")).filter((f) => f.endsWith(".webp")).sort().map((f) => [f.slice(0, -5), `data:image/webp;base64,${fs.readFileSync(path.join(H, "im", f)).toString("base64")}`]));
fs.writeFileSync(path.join(H, "../../lib/admin/files.ts"), `// scripts/admin/build.mjs가 만든 파일이에요. 직접 고치지 않아요.
export const CSS = ${JSON.stringify(css)};
export const JS = ${JSON.stringify(js)};
export const IM: Record<string, string> = ${JSON.stringify(im, null, 1)};
`);
console.log(`묶었어요. 모양 ${css.length}자, 움직임 ${js.length}자, 그림 ${Object.keys(im).length}개`);
