import { NextResponse, type NextRequest } from "next/server";
import { admin, nowhere } from "@/lib/admin/who";
import { UUID } from "@/lib/so/guard";

// 관리자에게 보이는 사진 한 장. 앱의 /photo/사진 id와 달리 공개 전과 가린 사진도 열려요
export async function GET(_request: NextRequest, ctx: RouteContext<"/admin/photo/[id]">) {
  const a = await admin();
  if (!a) return nowhere();
  const { id } = await ctx.params;
  const none = () => new NextResponse("없는 사진이에요.", { status: 404, headers: { "cache-control": "no-store" } });
  if (!UUID.test(id)) return none();
  const r = await a.db.rpc("admin_photo_path", { p_id: id });
  if (r.error || !r.data) return none();
  const { data } = await a.db.storage.from("photos").createSignedUrl(String(r.data), 600);
  if (!data?.signedUrl) return none();
  const to = NextResponse.redirect(data.signedUrl, 302);
  to.headers.set("Cache-Control", "private, max-age=540");
  return to;
}
