import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// 새 앱에서 없어진 주소. 예전 알림이나 저장해 둔 주소로 열면 앱으로 보내요.
// 로그인 전에 볼 화면은 첫 화면과 초대장이 알아서 골라요(lib/so/page.ts).
const OLD_PATHS = ["/login", "/signup", "/friends", "/reveal", "/settings", "/drafts"];

function startsWithAny(pathname: string, paths: string[]) {
  return paths.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

// 매 요청마다 로그인 상태를 새로 고치고, 주소에 맞게 보내 줘요.
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([key, value]) =>
            supabaseResponse.headers.set(key, value),
          );
        },
      },
    },
  );

  // createServerClient와 getClaims() 사이에 다른 코드를 넣지 않아요(Supabase 안내).
  const { data } = await supabase.auth.getClaims();
  const isLoggedIn = Boolean(data?.claims);
  const { pathname } = request.nextUrl;

  if (startsWithAny(pathname, OLD_PATHS)) {
    const url = request.nextUrl.clone();
    url.pathname = isLoggedIn ? "/home" : "/";
    url.search = "";
    const redirectResponse = NextResponse.redirect(url);
    // 새로 고친 로그인 쿠키를 그대로 옮겨 줘요.
    supabaseResponse.cookies
      .getAll()
      .forEach((cookie) => redirectResponse.cookies.set(cookie));
    return redirectResponse;
  }

  return supabaseResponse;
}
