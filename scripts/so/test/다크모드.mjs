// 다크 모드에서 색을 억지로 뒤집는 휴대폰(갤럭시): 모든 화면에 "항상 밝게" 표시가 있어야 해요. 사진 화면 셋에만 없어서 새까맣게 보였어요(12/25 금)
import { chrome, sheet } from "./cdp.mjs";
process.env.SO_DARK = "1";
const C = await chrome(process.env.SLOT || "1"), L = [];
// 표시가 있는 문서에서는 바탕색(canvas)이 하양이고, 없으면 까맣게 나와요
const LOOK = `(()=>{const o=[],f=w=>{const d=w.document,e=d.createElement('div');e.style.cssText='background-color:canvas;position:absolute';d.body.append(e);if(w.location.href!='about:blank')o.push([w.location.pathname,w.getComputedStyle(e).backgroundColor]);e.remove();for(const i of d.querySelectorAll('iframe'))try{f(i.contentWindow)}catch{}};f(window);return JSON.stringify(o)})()`;
const seen = new Set();
for (const [q, f] of [["s=out", 0], ["s=tut", 0], ["s=out&i=ok", 0], ["s=home&k=up", (p) => p.click("app", "#plus")], ["s=home&k=done", (p) => p.click("app", "#p0")], ["s=home&k=past", (p) => p.app("openPl(U.last)")]]) {
  const p = await C.open("http://localhost:3000/dev/so?" + q, { pre: "localStorage.so_al=1" });
  await p.wait(f ? 3600 : 2600);
  if (f) { await f(p); await p.wait(2600); }
  for (const [u, c] of JSON.parse(await p.ev(LOOK))) { seen.add(u); if (c !== "rgb(255, 255, 255)") console.log("!! 어둡게 뒤집혀요", q, u, c); }
  const n = "dm" + L.length; await p.shot(n); L.push(n);
}
for (const k of ["app", "up", "rv", "my", "login", "inv", "tut"]) if (!seen.has(`/so/${k}.html`)) console.log("!! 보지 못한 화면", k);
console.log("본 화면", [...seen].join(" "));
await sheet(L, "dark", 240); C.close();
