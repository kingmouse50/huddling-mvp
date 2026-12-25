import type { NextRequest } from "next/server";
import { JOBS } from "@/lib/admin/jobs";
import { adminPage } from "@/lib/admin/page";
import { admin, noMethod, nowhere } from "@/lib/admin/who";
import { no, sameSite } from "@/lib/so/guard";

// 관리자 페이지. 관리자가 아니면 없는 주소와 똑같이 답해요
export async function GET() {
  const a = await admin();
  if (!a) return nowhere();
  const r = await a.db.rpc("admin_home");
  if (r.error) {
    console.error("admin home", r.error.code);
    return new Response("불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.", { status: 503, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  }
  return adminPage(a.me, r.data);
}

export async function POST(request: NextRequest) {
  if (!sameSite(request) || !request.headers.get("content-type")?.startsWith("application/json")) return noMethod();
  const a = await admin();
  if (!a) return noMethod();
  const body = (await request.json().catch(() => null)) as { k?: unknown; v?: unknown } | null;
  const k = body?.k;
  if (typeof k !== "string" || !Object.hasOwn(JOBS, k)) return no("what", 400);
  try {
    return await JOBS[k](a.db, body?.v && typeof body.v === "object" ? (body.v as Record<string, unknown>) : {});
  } catch (error) {
    console.error("admin", k, (error as Error).name);
    return no("fail");
  }
}

// 적어 두지 않으면 Next.js가 "POST도 받는 주소"라고 알려 줘서, 없는 주소와 똑같이 맞춰요
export const OPTIONS = () => new Response(null, { status: 204, headers: { allow: "GET, HEAD, OPTIONS" } });
