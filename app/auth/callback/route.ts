import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/next-path";
import { createClient } from "@/lib/supabase/server";

// 카카오와 구글에서 돌아오는 자리
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const next = safeNext(q.get("next"));
  const code = q.get("code");
  if (code) {
    const db = await createClient();
    const { error } = await db.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next ?? "/home", request.nextUrl.origin));
    console.error("callback", error.message);
  }
  const back = new URL(next ?? "/", request.nextUrl.origin);
  // 스스로 취소한 때는 아무 말 없이 첫 화면으로
  if (q.get("error") !== "access_denied") back.searchParams.set("e", "1");
  return NextResponse.redirect(back);
}
