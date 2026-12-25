// 화면을 눌러 보는 시험을 한꺼번에 돌려요. 지어낸 자료(/dev/so)로만 하고 서버에는 닿지 않아요.
// 쓰는 법: 개발 서버(3000번)를 켜 둔 채로, 앱 폴더에서 node scripts/so/test/all.mjs
//   하나만: node scripts/so/test/친구.mjs   찍은 그림: 임시 폴더의 so-test/shot
//   PC 크기로: SO_PC=1 node scripts/so/test/all.mjs
//   인터넷 끊김은 npm run build 뒤에 따로: node scripts/so/test/인터넷끊김.mjs
import { spawn } from "node:child_process";
import path from "node:path";
const HERE = import.meta.dirname;
const L = ["켤때", "그림끊김", "선흔들림 home", "선흔들림 out", "빈주 none", "빈주 gift", "올리고고치기", "고치고지우기", "태어나기", "친구", "설정", "이름정하기", "이름정하기 inv", "아는이름 name", "아는이름 set", "튜토리얼", "지난행성", "남기기", "내사진", "밤9시", "저장이안될때", "고치기가안될때", "별마당", "목도리", "다크모드", "바탕화면안내", "카톡에서넘기기", "약관", "선물과소식 nogift", "선물과소식 gift", "선물과소식 lost", "선물과소식 news", "선물과소식 animal", "드나들기 cut", "드나들기 set", "드나들기 out", "드나들기 leave", "드나들기 notice", "드나들기 lost", "월말정산 month", "월말정산 month4", "뒤로가기", "못올린까닭", "아이폰사진", "스타받기", "자판 376x552x304", "자판 320x568x253", "자판 376x552x304 tut", "자판 320x568x253 tut", "폭 w320 320 568 1 180", "폭 w1280 1280 800 0 360"];
const run = (t, slot) => new Promise((ok) => {
  const [f, ...a] = t.split(" "), p = spawn(process.execPath, [path.join(HERE, f + ".mjs"), ...a], { env: { ...process.env, SLOT: String(slot) } });
  let s = "";
  p.stdout.on("data", (d) => (s += d));
  p.stderr.on("data", (d) => (s += d));
  p.on("close", (c) => ok([c, s]));
});
let bad = 0;
const only = process.argv.slice(2), Q = L.filter((t) => !only.length || only.some((o) => t.startsWith(o)));
await Promise.all([1, 2, 3].map(async (slot) => {
  for (let t; (t = Q.shift()); ) {
    const [c, s] = await run(t, slot), no = c || /!!|ERR |기록:|55초를 넘어/.test(s);
    if (no) bad++;
    console.log(no ? `걸림  ${t}\n${s.slice(0, 1500)}` : `통과  ${t}`);
  }
}));
console.log(bad ? `${bad}개가 걸렸어요.` : "모두 통과했어요.");
process.exit(bad ? 1 : 0);
