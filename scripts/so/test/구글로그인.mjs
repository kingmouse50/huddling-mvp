// 구글 로그인이 우리 주소로 돌아오는지 봐요. 구글과 Supabase는 흉내만 내서 밖으로 나가지 않아요.
// 쓰는 법: node scripts/so/test/구글로그인.mjs
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { exchangeGoogleCode, googleReady, googleUrl, newTicket, readTicket } from "../../../lib/google.ts";
let bad = 0;
const ok = (name, yes) => { if (!yes) bad++; console.log(`${yes ? "ok" : "!!"}  ${name}`); };
const hash = (t, how) => createHash("sha256").update(t).digest(how), O = "https://sowooju.app";

delete process.env.GOOGLE_CLIENT_SECRET;
ok("비밀 값이 없으면 예전 길로", !googleReady());
process.env.GOOGLE_CLIENT_SECRET = "fake";
ok("비밀 값이 있으면 새 길로", googleReady());

const t = newTicket("/invite/ABC123"), u = new URL(googleUrl(O, t)), q = u.searchParams;
ok("구글로 가고 우리 주소로 돌아옴", u.host === "accounts.google.com" && q.get("redirect_uri") === O + "/auth/google");
ok("이메일만 물음", q.get("scope") === "openid email");
ok("비밀 값과 원래 값은 주소에 없음", ![process.env.GOOGLE_CLIENT_SECRET, t.nonce, t.verifier].some((v) => u.href.includes(v)));
ok("쿠키에서 그대로 다시 읽힘", JSON.stringify(readTicket(JSON.stringify(t))) === JSON.stringify(t));
ok("망가진 쿠키는 버림", [undefined, "", "{}", "null", "x", '{"state":"a","nonce":"b","verifier":"c"}'].every((v) => readTicket(v) === null));
ok("표는 누를 때마다 다름", newTicket(null).state !== newTicket(null).state);

// 흉내 낸 구글: 처음 보낸 것과 짝이 맞을 때만 증표를 줘요
const real = globalThis.fetch;
let seen;
globalThis.fetch = async (url, init) => {
  const s = String(url);
  if (s === "https://oauth2.googleapis.com/token") {
    const b = new URLSearchParams(init.body);
    const match = b.get("code") === "good" && b.get("redirect_uri") === q.get("redirect_uri") && b.get("client_id") === q.get("client_id") && hash(b.get("code_verifier"), "base64url") === q.get("code_challenge");
    return match ? Response.json({ id_token: "ID", access_token: "AT" }) : Response.json({ error: "invalid_grant" }, { status: 400 });
  }
  if (s.includes("/auth/v1/token?grant_type=id_token")) { seen = JSON.parse(init.body); return Response.json({ error_code: "test", msg: "흉내" }, { status: 400 }); }
  throw new Error("밖으로 나가려 함: " + s);
};
const g = await exchangeGoogleCode(O, "good", t.verifier);
ok("코드를 증표로 바꿈", g.idToken === "ID" && g.accessToken === "AT");
ok("틀린 코드는 막힘", await exchangeGoogleCode(O, "bad", t.verifier).then(() => false, (e) => /400 invalid_grant/.test(e.message)));
ok("다른 사람의 표는 막힘", await exchangeGoogleCode(O, "good", newTicket(null).verifier).then(() => false, () => true));
const db = createClient("http://test.local", "k", { auth: { persistSession: false, autoRefreshToken: false } });
await db.auth.signInWithIdToken({ provider: "google", token: g.idToken, access_token: g.accessToken, nonce: t.nonce });
ok("Supabase에 증표를 넘김", seen.provider === "google" && seen.id_token === "ID" && seen.access_token === "AT");
ok("Supabase가 맞춰 볼 값이 구글에 보낸 것과 짝", hash(seen.nonce, "hex") === q.get("nonce"));
globalThis.fetch = real;
console.log(bad ? `${bad}개가 걸렸어요.` : "모두 통과했어요.");
process.exit(bad ? 1 : 0);
