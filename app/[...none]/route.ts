import type { NextRequest } from "next/server";
import { shell } from "@/lib/so/page";

// 없는 주소. 파일을 찾는 주소(점이 있는 것)에는 짧게만 답해요
export async function GET(request: NextRequest) {
  // 그림과 글꼴 주소에는 "1년 동안 다시 묻지 않기"가 붙어서(next.config.ts), 없다는 답은 기억하지 않게 해요
  if (/\.\w+$/.test(request.nextUrl.pathname)) return new Response("없는 주소예요.", { status: 404, headers: { "cache-control": "no-store" } });
  return shell({ s: "nf" }, "", 404);
}
