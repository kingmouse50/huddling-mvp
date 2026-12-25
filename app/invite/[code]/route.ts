import type { NextRequest } from "next/server";
import { openApp } from "@/lib/so/page";

// 초대장. 로그인하기 전에도 보낸 사람의 닉네임 하나만 보여요
export async function GET(request: NextRequest, ctx: RouteContext<"/invite/[code]">) {
  const { code } = await ctx.params;
  return openApp({ code, failed: request.nextUrl.searchParams.has("e") });
}
