import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 사진 한 장의 주소. 화면에는 이 주소(/photo/사진 id)만 나와요.
// 볼 수 있는 사람인지 DB 규칙(RLS)으로 확인한 뒤에만, 10분짜리 주소로 넘겨 줘요.
// 볼 수 없는 사람이 이 주소를 열면 "없는 사진"으로 답해요.
// ?raw를 붙이면 넘기지 않고 파일을 그대로 줘요. 올려 둔 내 사진을 다시 맞출 때 써요
// (다른 주소에서 온 사진은 브라우저가 다시 저장하지 못하게 막아요).
export async function GET(request: NextRequest, ctx: RouteContext<"/photo/[id]">) {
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

  const box = supabase.storage.from("photos");
  if (request.nextUrl.searchParams.has("raw")) {
    const { data: file } = await box.download(photo.storage_path as string);
    if (!file) return new NextResponse("없는 사진이에요.", { status: 404 });
    return new NextResponse(file, {
      headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff" },
    });
  }

  const { data: signed } = await box.createSignedUrl(photo.storage_path as string, 600);

  if (!signed?.signedUrl) {
    return new NextResponse("없는 사진이에요.", { status: 404 });
  }

  const response = NextResponse.redirect(signed.signedUrl, 302);
  // 주소가 살아 있는 동안에는 다시 묻지 않아요. 같은 사진을 여러 번 내려받지 않게요
  response.headers.set("Cache-Control", "private, max-age=540");
  return response;
}
