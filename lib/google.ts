import { createHash, randomBytes } from "node:crypto";

// 구글 로그인을 Supabase 주소를 거치지 않고 우리 주소로 바로 받아요.
// 그래야 구글 로그인 창에 supabase.co 대신 우리 주소가 보여요.
// 계정은 전과 같아요. 구글이 준 증표를 Supabase에 넘겨 로그인해요(signInWithIdToken).

// 구글 앱 번호. 로그인 창 주소에 늘 드러나는 값이라 비밀이 아니에요.
// Supabase에 넣은 번호와 같아야 해요.
const CLIENT_ID = "313703657738-nfmcousaasltkj0jpa4c0ar9b4d61nep.apps.googleusercontent.com";
export const GOOGLE_PATH = "/auth/google";
export const GOOGLE_COOKIE = "so_google";

export type GoogleTicket = { state: string; nonce: string; verifier: string; next: string | null };

const random = () => randomBytes(32).toString("base64url");
const sha256 = (text: string) => createHash("sha256").update(text).digest();

// 비밀 값이 없으면 예전 길(Supabase 주소)로 가요
export const googleReady = () => Boolean(process.env.GOOGLE_CLIENT_SECRET);

export function newTicket(next: string | null): GoogleTicket {
  return { state: random(), nonce: random(), verifier: random(), next };
}

export function googleUrl(origin: string, t: GoogleTicket) {
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: origin + GOOGLE_PATH,
    response_type: "code",
    scope: "openid email", // 받는 것은 이메일뿐이에요(docs/41_data-move.md 3장)
    state: t.state,
    nonce: sha256(t.nonce).toString("hex"), // Supabase가 원래 값과 맞춰 봐요
    code_challenge: sha256(t.verifier).toString("base64url"),
    code_challenge_method: "S256",
  }).toString();
  return url.toString();
}

export function readTicket(raw: string | undefined): GoogleTicket | null {
  try {
    const t = JSON.parse(raw ?? "");
    return [t.state, t.nonce, t.verifier].every((v) => typeof v === "string" && v.length > 20) ? t : null;
  } catch {
    return null;
  }
}

// 구글이 준 코드를 증표로 바꿔요
export async function exchangeGoogleCode(origin: string, code: string, verifier: string) {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: origin + GOOGLE_PATH,
      grant_type: "authorization_code",
      code,
      code_verifier: verifier,
    }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || typeof body.id_token !== "string") throw new Error(`google token ${res.status} ${body.error ?? ""}`);
  return { idToken: body.id_token as string, accessToken: body.access_token as string | undefined };
}
