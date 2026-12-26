// 관리자 페이지 시험을 차례로 돌려요. 시험마다 흉내 서버를 새로 켜서 자료가 섞이지 않아요. 진짜 서버에는 닿지 않아요.
// 준비: 앱을 흉내 서버 주소로 묶어 3417번에 켜 두기
//   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54399 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=fake npm run build (그다음 npx next start -p 3417)
// 동시에 돌리려면: 묶은 앱을 폴더째 하나 더 두고, FAKE_PORT(흉내 서버)와 AD_APP(앱 주소)을 다르게 줘요
// 쓰는 법: PGLITE=<pglite의 dist/index.js> node scripts/admin/test/all.mjs <사진 폴더> [시험 이름]
import { spawn } from "node:child_process";
import path from "node:path";
const H = import.meta.dirname, ROOT = path.join(H, "../../.."), [pics, only] = process.argv.slice(2);
const run = (f, a = []) => new Promise((ok) => {
  const p = spawn(process.execPath, [path.join(H, f), ...a]);
  let s = "";
  p.stdout.on("data", (d) => (s += d)); p.stderr.on("data", (d) => (s += d));
  p.on("close", (c) => ok([c, s]));
});
let bad = 0;
for (const [f, ...a] of [["막기.mjs"], ["화면.mjs", "pc"], ["화면.mjs", "phone"], ["화면.mjs", "폭"]]) {
  if (only && ![f, ...a].join(" ").includes(only)) continue;
  const fake = spawn(process.execPath, [path.join(H, "fake.mjs"), ROOT, pics], { stdio: ["ignore", "pipe", "inherit"] });
  await new Promise((ok) => fake.stdout.on("data", (d) => /켰어요/.test(d) && ok()));
  if (f === "화면.mjs") await fetch(`http://127.0.0.1:${process.env.FAKE_PORT || 54399}/peek`, { method: "POST", body: "select ops.make_admin('철호')" });
  const [, s] = await run(f, a), no = /^!!|Error|ERR |멈춤/m.test(s) || !s.includes("모두 통과했어요.");
  if (no) bad++;
  console.log(no ? `걸림  ${f} ${a}\n${s.split("\n").filter((l) => !l.startsWith("ok")).join("\n").slice(0, 3500)}` : `통과  ${f} ${a}  (${s.match(/^ok/gm).length}개)`);
  await new Promise((ok) => { fake.on("close", ok); fake.kill(); });
}
process.exit(bad ? 1 : 0);
