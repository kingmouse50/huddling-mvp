// 아이폰 바탕화면에서 켤 때 잠깐 보이는 그림(로고만). 첫 화면의 로고 자리를 그대로 찍어서, 앱이 뜰 때 로고가 움직이지 않아요.
// 쓰는 법: 개발 서버를 켜 둔 채로 node scripts/so/splash.mjs [주소]. 로고나 첫 화면이 바뀌었을 때만 다시 돌려요.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { SIZES } from "../../lib/so/splash.ts";

const URL_ = (process.argv[2] ?? "http://localhost:3000") + "/so/login.html";
const OUT = "public/splash";
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "so-splash-"));
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${dir}`, "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const stop = (code) => {
  chrome.kill("SIGKILL");
  process.exit(code);
};
setTimeout(() => (console.error("50초를 넘어 멈춰요."), stop(1)), 50000);

const url = await new Promise((ok) => {
  let b = "";
  chrome.stderr.on("data", (d) => {
    const m = /ws:\/\/\S+/.exec((b += d));
    if (m) ok(m[0]);
  });
});
const ws = new WebSocket(url);
await new Promise((ok) => (ws.onopen = ok));
let id = 0;
const wait = new Map();
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id) wait.get(m.id)(m);
};
const send = (method, params = {}, sessionId) =>
  new Promise((ok, no) => {
    wait.set(++id, (m) => (m.error ? no(new Error(m.error.message)) : ok(m.result)));
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });

const { targetId } = await send("Target.createTarget", { url: "about:blank" });
const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
const S = (m, p) => send(m, p, sessionId);
await S("Page.enable");
fs.mkdirSync(OUT, { recursive: true });
let sum = 0;
for (const [w, h, r, top] of SIZES) {
  await S("Emulation.setDeviceMetricsOverride", { width: w, height: h - top, deviceScaleFactor: r, mobile: true });
  await S("Page.navigate", { url: URL_ });
  await new Promise((ok) => setTimeout(ok, 500));
  await S("Runtime.evaluate", { expression: "SPL();document.getAnimations().forEach((a)=>{a.pause();a.currentTime=0});document.fonts.ready.then(()=>new Promise(r=>setTimeout(r,900)))", awaitPromise: true });
  const { data } = await S("Page.captureScreenshot", { format: "png" });
  const shot = sharp(Buffer.from(data, "base64"));
  const [R, G, B] = await shot.clone().extract({ left: 0, top: 0, width: 1, height: 1 }).removeAlpha().raw().toBuffer();
  const f = await shot.extend({ top: top * r, background: { r: R, g: G, b: B } }).png({ palette: true, quality: 90, compressionLevel: 9 }).toFile(path.join(OUT, `${w}x${h}@${r}.png`));
  sum += f.size;
  if (f.width !== w * r || f.height !== h * r) throw new Error(`${w}x${h}: 크기가 달라요.`);
}
console.log(`켤 때 그림 ${SIZES.length}장 ${(sum / 1024).toFixed(0)}KB`);
stop(0);
