import { CSS, IM, JS } from "./files";

// 관리자에게만 보내는 한 장. 모양과 움직임은 scripts/admin/에 있고 build.mjs가 files.ts로 묶어요.

// 글꼴 Pretendard(SIL OFL 1.1). 파일이 바뀌면 열리지 않게 값을 같이 적어요
const FONT = "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.css";
const FONT_SRI = "sha384-2nNKoOPayicGa+aRguOQuiZP+RqQ4G3jalfDeOgftkKD7zBM2gJXTwcFqCZltdv0";

export function adminPage(me: string, home: unknown) {
  const nonce = crypto.randomUUID();
  const files = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).origin;
  const data = JSON.stringify({ me, home, im: IM })
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
  // 이 화면이 부를 수 있는 곳을 우리 서버, 사진 저장소, 글꼴로만 좁혀요. 누가 글에 코드를 섞어도 움직이지 않아요.
  // 응답 머리에 적으면 next.config.ts의 것이 덮어써서 글 안에 적어요(다른 사이트가 끼워 넣는 것은 next.config.ts가 막아요)
  const csp = [
    "default-src 'none'",
    `script-src 'nonce-${nonce}'`,
    "style-src 'unsafe-inline' https://cdn.jsdelivr.net",
    "font-src https://cdn.jsdelivr.net",
    `img-src 'self' data: ${files}`,
    "connect-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join("; ");
  const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta http-equiv="content-security-policy" content="${csp}"><meta name="referrer" content="same-origin">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content">
<title>소우주 관리자</title><meta name="robots" content="noindex,nofollow"><meta name="color-scheme" content="only light"><meta name="theme-color" content="#F2F4F6">
<link rel="icon" href="/icon-192.png"><link rel="apple-touch-icon" href="/apple-icon.png">
<link rel="stylesheet" href="${FONT}" integrity="${FONT_SRI}" crossorigin="anonymous">
<style>${CSS}</style></head>
<body><div class="app"><nav class="side" id="side" aria-label="메뉴"></nav><main class="main"><header class="top" id="top"></header><div class="ls" id="ls"></div><section class="pane" id="pane" aria-label="자세히 보기"></section></main></div><nav class="tb" id="tb" aria-label="메뉴"></nav><dialog id="dlg"></dialog><div id="toast" role="status" popover="manual"></div>
<script nonce="${nonce}">window.AD=${data}</script><script nonce="${nonce}">${JS}</script></body></html>`;
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-store",
      "x-robots-tag": "noindex, nofollow",
    },
  });
}
