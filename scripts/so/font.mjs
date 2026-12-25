// 글꼴 둘(그리운 팝콘체, 주제 이름의 원스토어 모바일 POP체)을 앱 안에 넣어요. 배포할 때 next build 앞에서 돌아요(package.json의 build).
// 파일은 고치거나 줄이지 않은 원본이에요(만든 곳의 조건: 개작·수정·판매 금지. https://griun.co.kr/fonts/popcorn, 2026-12-25 금 확인).
// 파일을 다시 올려도 되는지는 적혀 있지 않아서 공개 저장소에는 올리지 않아요(.gitignore).
// 원스토어 모바일 POP체는 파일을 고치거나 다시 나눠 주면 안 돼요(https://noonnu.cc/font_page/676, 2026-12-25 금 확인). 그래서 똑같이 해요.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const FROM = "https://cdn.jsdelivr.net/gh/Project-Noonnu/2609271946@griun-popcorn-rg/griun-popcorn-rg/Griun_Popcorn-Rg.woff2";
const SHA = "438d803f8d6942b6f7413e4ceed79f0930ba6fb222e5ad64e4b0bd061eeea3e7";
// 이름에 내용의 값이 들어 있어요. 파일이 바뀌면 주소도 바뀌어요
export const FONT = `/font/${SHA.slice(0, 12)}.woff2`;
// 주제 이름의 글꼴. 칠한 그림이 아직 없는 주제와 작은 이름에 써요
const FROM2 = "https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2105_2@1.0/ONE-Mobile-POP.woff";
const SHA2 = "f4bee0ae05bb506744f7eda3d0ce1305f701a8dcd350f25088351fef2d1bfd48";
export const FONT2 = `/font/${SHA2.slice(0, 12)}.woff`;
const PUB = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../public");

async function get(from, sha, url) {
  const FILE = path.join(PUB, url), same = (b) => crypto.createHash("sha256").update(b).digest("hex") === sha;
  if (fs.existsSync(FILE) && same(fs.readFileSync(FILE))) return console.log("글꼴이 이미 있어요.");
  let why;
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(from, { signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error(`답 ${r.status}`);
      const b = Buffer.from(await r.arrayBuffer());
      if (!same(b)) throw new Error("알고 있는 파일과 내용이 달라요");
      fs.mkdirSync(path.dirname(FILE), { recursive: true });
      fs.writeFileSync(FILE, b);
      return console.log(`글꼴을 넣었어요(${b.length}바이트).`);
    } catch (e) {
      why = e;
      await new Promise((ok) => setTimeout(ok, 2000 * (i + 1)));
    }
  }
  // 글꼴 없이 배포되지 않게 여기서 멈춰요. 그동안에는 먼저 배포한 것이 그대로 떠 있어요
  console.error("글꼴을 넣지 못했어요:", why?.message);
  process.exit(1);
}
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await get(FROM, SHA, FONT);
  await get(FROM2, SHA2, FONT2);
}
