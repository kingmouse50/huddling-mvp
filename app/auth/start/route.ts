import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { GOOGLE_COOKIE, googleReady, googleUrl, newTicket } from "@/lib/google";
import { safeNext } from "@/lib/next-path";
import { createClient } from "@/lib/supabase/server";

// 받는 것은 이메일뿐이에요(docs/41_data-move.md 3장)
const SCOPE = { kakao: "account_email", google: "openid email" } as const;

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const provider = q.get("p");
  const next = safeNext(q.get("next"));
  const back = new URL(next ?? "/", request.nextUrl.origin);
  back.searchParams.set("e", "1");
  if (provider !== "kakao" && provider !== "google") return NextResponse.redirect(back);

  // 구글은 우리 주소로 바로 돌아와요. 로그인 창에 우리 주소가 보이게 하려고요
  if (provider === "google" && googleReady()) {
    const ticket = newTicket(next);
    (await cookies()).set(GOOGLE_COOKIE, JSON.stringify(ticket), { httpOnly: true, secure: request.nextUrl.protocol === "https:", sameSite: "lax", path: "/auth", maxAge: 600 });
    return NextResponse.redirect(googleUrl(request.nextUrl.origin, ticket));
  }

  const to = new URL("/auth/callback", request.nextUrl.origin);
  if (next) to.searchParams.set("next", next);
  const db = await createClient();
  const { data, error } = await db.auth.signInWithOAuth({
    provider,
    options: { redirectTo: to.toString(), queryParams: { scope: SCOPE[provider] }, skipBrowserRedirect: true },
  });
  return NextResponse.redirect(error || !data.url ? back : data.url);
}
