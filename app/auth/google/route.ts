import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { exchangeGoogleCode, GOOGLE_COOKIE, readTicket } from "@/lib/google";
import { safeNext } from "@/lib/next-path";
import { createClient } from "@/lib/supabase/server";

// 구글에서 우리 주소로 바로 돌아오는 자리
export async function GET(request: NextRequest) {
  const { origin, searchParams: q } = request.nextUrl;
  const jar = await cookies();
  const ticket = readTicket(jar.get(GOOGLE_COOKIE)?.value);
  jar.delete({ name: GOOGLE_COOKIE, path: "/auth" }); // 한 번만 써요
  const next = safeNext(ticket?.next);
  const code = q.get("code");

  // 내가 누른 로그인이 맞는지 먼저 봐요
  if (code && ticket && q.get("state") === ticket.state) {
    try {
      const { idToken, accessToken } = await exchangeGoogleCode(origin, code, ticket.verifier);
      const db = await createClient();
      const { error } = await db.auth.signInWithIdToken({ provider: "google", token: idToken, access_token: accessToken, nonce: ticket.nonce });
      if (error) throw error;
      return NextResponse.redirect(new URL(next ?? "/home", origin));
    } catch (e) {
      console.error("google", e instanceof Error ? e.message : e);
    }
  }
  const back = new URL(next ?? "/", origin);
  // 스스로 취소한 때는 아무 말 없이 첫 화면으로
  if (q.get("error") !== "access_denied") back.searchParams.set("e", "1");
  return NextResponse.redirect(back);
}
