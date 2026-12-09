import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 사진 한 장의 주소. 화면에는 이 주소(/photo/사진 id)만 나와요.
// 볼 수 있는 사람인지 DB 규칙(RLS)으로 확인한 뒤에만, 1분짜리 주소로 넘겨 줘요.
// 볼 수 없는 사람이 이 주소를 열면 "없는 사진"으로 답해요.
export async function GET(_request: NextRequest, ctx: RouteContext<"/photo/[id]">) {
  const { id } = await ctx.params;
  if (!UUID.test(id)) {
    return new NextResponse("없는 사진이에요.", { status: 404 });
  }

  const supabase = await createClient();
  const { data: photo } = await supabase
    .from("photos")
    .select("storage_path")
    .eq("id", id)
    .maybeSingle();

  if (!photo) {
    return new NextResponse("없는 사진이에요.", { status: 404 });
  }

  const { data: signed } = await supabase.storage
    .from("photos")
    .createSignedUrl(photo.storage_path as string, 60);

  if (!signed?.signedUrl) {
    return new NextResponse("없는 사진이에요.", { status: 404 });
  }

  const response = NextResponse.redirect(signed.signedUrl, 302);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
