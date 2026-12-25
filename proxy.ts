import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    // 정적 파일과 이미지, 묶어 둔 화면(/so/), 글꼴, 로그인 없이 보는 글은 빼고 모든 주소에서 실행해요.
    "/((?!_next/static|_next/image|so/|font/|heic/|terms$|privacy$|favicon.ico|sw.js|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2)$).*)",
  ],
};
