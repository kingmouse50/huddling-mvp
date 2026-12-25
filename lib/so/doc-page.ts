import { SO_FONT } from "@/lib/so-version";
import { PRIVACY_OLD } from "./privacy-old";
import { TERMS_HTML } from "./terms-html";

// 이용 약관과 개인정보 처리방침. 로그인하지 않아도 볼 수 있어요.
// 앱 안에서는 겹친 화면으로 열리고(shell.js의 doc), 주소로 바로 열 수도 있어요.
export function docPage(k: "terms" | "privacy", v = "") {
  const { title, html: cur } = TERMS_HTML[k];
  // 예전 처리방침(?v=시행일)
  const old = k === "privacy" && Object.hasOwn(PRIVACY_OLD, v) ? PRIVACY_OLD[v] : null;
  const html = old ? `<p>예전 글이에요. ${old.until}에 바뀌었어요.</p>\n${old.html}` : cur;
  const other = k === "terms" ? "privacy" : "terms";
  return new Response(
    `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${title} · 소우주</title><meta name="color-scheme" content="only light"><meta name="theme-color" content="#EAF5FD">
<style>@font-face{font-family:'Griun Popcorn';src:url('${SO_FONT}');font-display:swap}
*{margin:0;padding:0;box-sizing:border-box}html{color-scheme:only light;-webkit-text-size-adjust:100%;text-size-adjust:100%;background:#EAF5FD}body{font:18px/28px 'Griun Popcorn','Apple SD Gothic Neo',sans-serif;color:#2A294F;word-break:keep-all;overflow-wrap:anywhere}
:root{--hy:clamp(44px,9.4vh,80px);--hx:34px}header{position:sticky;top:calc(44px - var(--hy));z-index:1;background:#EAF5FD;padding:env(safe-area-inset-top) 0 0}header div{position:relative;height:calc(var(--hy) + 30px)}header button{position:absolute;left:calc(var(--hx) - 24px);top:calc(var(--hy) - 24px);width:48px;height:48px;border:0;background:none;color:inherit;cursor:pointer;display:grid;place-items:center}h1{position:absolute;left:64px;right:64px;top:calc(var(--hy) - 18px);text-align:center;font-size:26px;line-height:36px;font-weight:400}@media(min-width:700px){:root{--hy:58px;--hx:64px}h1{font-size:34px;line-height:44px;top:calc(var(--hy) - 22px)}}
main{max-width:760px;margin:0 auto;padding:4px 20px calc(48px + env(safe-area-inset-bottom))}h2{font-size:22px;line-height:30px;font-weight:400;margin:34px 0 8px}p{margin:0 0 8px}ul,ol{padding-left:22px;margin:0 0 12px}li{margin:0 0 6px}li::marker{color:#5C6B95}b{font-weight:400;background:linear-gradient(transparent 62%,#FFE28F 62%)}a{color:inherit;text-underline-offset:4px}
table{width:100%;border-collapse:collapse;margin:8px 0 14px;font-size:16px;line-height:24px;background:#fff;border-radius:20px;overflow:hidden}th,td{font-weight:400;text-align:left;vertical-align:top;padding:12px 14px;border-top:2px solid #EAF5FD}thead th{background:#D3E8FA;border:0}tbody th{color:#2A294F;min-width:112px}td{color:#4E5B88}
@media(max-width:640px){thead{display:none}table,tbody,tr,th,td{display:block}tr{padding:14px 16px}tr+tr{border-top:4px solid #EAF5FD}tbody th{font-size:18px;line-height:26px;padding:0 0 6px;border:0}td{padding:0 0 6px;border:0}td::before{content:attr(data-l);display:block;color:#2A294F;opacity:.72}}
nav{margin-top:36px;display:flex;flex-wrap:wrap;gap:0 24px}nav a{display:inline-flex;align-items:center;height:48px}:focus-visible{outline:4px solid #7FAEDB;outline-offset:2px;border-radius:12px}</style></head>
<body><header><div><button id="b" aria-label="닫기"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4.5 7.6 12l7.4 7.5"/></svg></button><h1>${title}</h1></div></header>
<main>${html}<nav>${old ? `<a href="/privacy">지금 글 보기</a>` : `<a href="/${other}">${TERMS_HTML[other].title} 보기</a>${k === "privacy" ? Object.keys(PRIVACY_OLD).map((d) => `<a href="/privacy?v=${d}">예전 글 보기</a>`).join("") : ""}`}</nav></main>
<script>(function(){var P=parent!==window&&parent.PRE_,x=function(){P?P.undoc():location.href='/'};document.getElementById('b').onclick=x;addEventListener('keydown',function(e){if(e.key=='Escape'&&P)x()})})()</script></body></html>`,
    { headers: { "content-type": "text/html; charset=utf-8" } },
  );
}
