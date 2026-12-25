import { NextResponse, type NextRequest } from "next/server";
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

  const to = new URL("/auth/callback", request.nextUrl.origin);
  if (next) to.searchParams.set("next", next);
  const db = await createClient();
  const { data, error } = await db.auth.signInWithOAuth({
    provider,
    options: { redirectTo: to.toString(), queryParams: { scope: SCOPE[provider] }, skipBrowserRedirect: true },
  });
  return NextResponse.redirect(error || !data.url ? back : data.url);
}
