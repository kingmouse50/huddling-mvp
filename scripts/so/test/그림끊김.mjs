// 모든 그림의 처음 두 번을 끊어도 화면이 온전히 돌아오는지 봐요(scripts/so/lost.js).
// 쓰는 법: 개발 서버를 켠 채로 node scripts/so/test/그림끊김.mjs
import http from "node:http";
import { chrome } from "./cdp.mjs";
const n = new Map();
const S = http.createServer((q, s) => {
  const p = q.url.split("?")[0];
  if (p.startsWith("/so/i/")) {
    n.set(p, (n.get(p) ?? 0) + 1);
    if (n.get(p) <= 2) return (s.statusCode = 503), s.end();
  }
  const r = http.request({ host: "localhost", port: 3000, path: q.url, method: q.method, headers: { ...q.headers, host: "localhost:3000" } }, (a) => (s.writeHead(a.statusCode, a.headers), a.pipe(s)));
  r.on("error", () => s.destroy());
  q.pipe(r);
}).listen(0);
await new Promise((ok) => S.on("listening", ok));
const c = await chrome(process.env.SLOT || "1");
let bad = 0;
for (const k of ["s=name&k=first", "s=home&k=up", "s=tut&k=first"]) {
  n.clear();
  const p = await c.open(`http://localhost:${S.address().port}/dev/so?${k}`);
  await p.wait(9000);
  // 숨은 채 남은 그림, 끊긴 채 보이는 그림, 끊긴 주소로 남은 바탕 그림
  const r = await p.ev(`(()=>{const o={lost:0,broken:0,css:0,all:0};for(const f of document.querySelectorAll('#dev>iframe')){const d=f.contentDocument;o.lost+=d.querySelectorAll('[data-lost]').length;for(const i of d.querySelectorAll('img')){o.all++;if(/so\\/i\\//.test(i.src)&&i.complete&&!i.naturalWidth)o.broken++}const no=new Set(f.contentWindow.performance.getEntriesByType('resource').filter(r=>r.initiatorType=='css'&&r.decodedBodySize<100).map(r=>new URL(r.name)).filter(u=>!u.search).map(u=>u.pathname));for(const s of d.querySelectorAll("style,[style*='webp']"))for(const m of (s.localName=='style'?s.textContent:s.getAttribute('style')).matchAll(/url\\(["']?(\\/so\\/i\\/\\w+\\.webp)["']?\\)/g))no.has(m[1])&&o.css++}return JSON.stringify(o)})()`);
  const o = JSON.parse(r), err = p.log.filter((x) => x.startsWith("ERR")), no = o.lost || o.broken || o.css || err.length;
  if (no) bad++;
  console.log(no ? "!!" : "ok", k, r, err.join(" "));
}
console.log(bad ? `${bad}개가 걸렸어요.` : "모두 통과했어요.");
S.close();
c.close();
