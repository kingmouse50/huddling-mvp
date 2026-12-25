import { LAND } from "@/lib/land";
import { isInviteCode } from "@/lib/next-path";
import { SO_FONT, SO_OFF, SO_VERSION } from "@/lib/so-version";
import { createClient } from "@/lib/supabase/server";
import { splashLinks } from "./splash";
import { TERMS_VERSION } from "./terms";
import { buildState, safe } from "./state";

// 앱 화면은 public/so/에 묶여 있어요(scripts/so/build.mjs가 확정 시안에서 만들어요).
// 여기서는 그것을 여는 HTML 한 장과, 처음에 필요한 자료를 같이 보내요.

const TITLE = "소우주";
const ABOUT = "소소한 우리의 한 주. 한 주에 한 주제, 일요일 밤에 같이 보는 일상";

// 배포한 주소. 링크 미리보기 그림은 전체 주소여야 떠요
const SITE = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000";

export function shell(so: Record<string, unknown>, extra = "", status = 200) {
  const og = so.inv ? "/og-invite.png" : "/og.png";
  const data = JSON.stringify({ v: SO_VERSION, off: SO_OFF, terms: TERMS_VERSION, key: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "", ...so })
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
  const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-visual">
<title>${TITLE}</title><meta name="description" content="${ABOUT}"><meta name="color-scheme" content="only light"><meta name="theme-color" content="#EAF5FD">
<meta property="og:title" content="${TITLE}"><meta property="og:description" content="${ABOUT}"><meta property="og:site_name" content="${TITLE}"><meta property="og:type" content="website"><meta property="og:image" content="${SITE}${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="600"><meta name="twitter:card" content="summary_large_image">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="${TITLE}"><meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/icon-192.png"><link rel="apple-touch-icon" href="/apple-icon.png">${splashLinks}
<link rel="preload" as="font" type="font/woff2" crossorigin href="${SO_FONT}">
<link rel="preload" as="script" href="/so/a.js?v=${SO_VERSION}">
<style>@font-face{font-family:'Griun Popcorn';src:url('${SO_FONT}');font-display:block}
*{margin:0;padding:0;box-sizing:border-box}html{color-scheme:only light;-webkit-text-size-adjust:100%;text-size-adjust:100%;overscroll-behavior:none}html,body{height:100%;overflow:hidden;background:#EAF5FD}
main{position:fixed;inset:0;overflow-x:hidden;overflow-y:auto;overscroll-behavior:none}#dev{position:relative;width:100%;height:100%;overflow:hidden;background:#EAF5FD}
iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;color-scheme:light}#doc{position:fixed;inset:0;z-index:20;background:#EAF5FD}
#stk,noscript{position:fixed;inset:0;z-index:30;background:#EAF5FD;color:#2A294F;font:20px/28px 'Griun Popcorn','Apple SD Gothic Neo',sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px}#stk h2{font-weight:400;font-size:26px;line-height:34px;margin-bottom:4px}#stk p{color:#4E5B88}#stk button{margin-top:22px;height:56px;padding:0 28px;border:2px solid #2A294F;border-radius:20px;background:#ACD0F7;color:#2A294F;font:inherit;font-size:22px;cursor:pointer}</style></head>
<body><main><div id="dev"></div></main><noscript>자바스크립트를 켜면 볼 수 있어요.</noscript>
<script>window.SO=${data}</script>${extra}<script src="/so/a.js?v=${SO_VERSION}"></script><script src="/so/shell.js?v=${SO_VERSION}"></script></body></html>`;
  return new Response(html, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "private, no-store" },
  });
}

const INV: Record<string, string> = { open: "ok", self: "me", already: "fr", used: "used", expired: "old", not_found: "no" };

// "/", "/home", "/invite/코드"가 모두 이 한 장을 써요
// land: 로그인하지 않은 사람에게 첫 화면 아래로 소개를 이어 줘요. 기본 주소("/")에서만 켜요
export async function openApp({ code, failed, land }: { code?: string; failed?: boolean; land?: boolean } = {}) {
  try {
    const db = await createClient();
    const { data } = await db.auth.getClaims();
    const me = data?.claims?.sub;

    let inv: { code: string; by: string; st: string } | undefined;
    if (code !== undefined) {
      const good = isInviteCode(code);
      const r = good ? await db.rpc("get_invite", { p_code: code }).maybeSingle<{ nickname: string | null; status: string }>() : null;
      if (r?.error) throw new Error(r.error.message);
      inv = { code: good ? code : "", by: safe(r?.data?.nickname), st: INV[r?.data?.status ?? "not_found"] ?? "no" };
    }
    if (!me) return shell({ s: "out", inv, e: failed ? 1 : 0 }, land ? LAND : "");
    return shell({ ...(await buildState(db, me)), inv });
  } catch (error) {
    console.error("openApp", error);
    // 자료를 받지 못했을 때: 화면 없이 다시 해 보게만 해요
    return broken();
  }
}

function broken() {
  return new Response(
    `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="only light"><title>${TITLE}</title><style>body{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:#EAF5FD;color:#2A294F;font:20px/28px 'Apple SD Gothic Neo',sans-serif}h1{font-size:26px;line-height:34px;font-weight:500;margin:0 0 4px}p{margin:0;color:#4E5B88}a{margin-top:22px;padding:12px 28px;border:2px solid #2A294F;border-radius:20px;background:#ACD0F7;color:inherit;text-decoration:none;font-size:22px}</style><h1>불러오지 못했어요</h1><p>잠시 뒤에 다시 해 주세요.</p><a href="">다시 시도</a></html>`,
    { status: 503, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
  );
}
