import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/next-path";

// 로그인해야 들어갈 수 있는 주소
const PROTECTED_PATHS = ["/home", "/friends", "/invite", "/photo", "/reveal", "/settings"];
// 로그인한 사람은 다시 볼 필요가 없는 주소 (첫 화면 "/"도 같아요)
const AUTH_PATHS = ["/login", "/signup"];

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

  let redirectTo: string | null = null;
  // 로그인·가입 뒤에 돌아갈 주소(초대 화면만)
  let nextPath: string | null = null;
  if (!isLoggedIn && startsWithAny(pathname, PROTECTED_PATHS)) {
    redirectTo = "/login";
    nextPath = safeNext(pathname);
  } else if (
    isLoggedIn &&
    (pathname === "/" || startsWithAny(pathname, AUTH_PATHS))
  ) {
    redirectTo = safeNext(request.nextUrl.searchParams.get("next")) ?? "/home";
  }

  if (redirectTo) {
    const url = request.nextUrl.clone();
    url.pathname = redirectTo;
    url.search = "";
    if (nextPath) url.searchParams.set("next", nextPath);
    const redirectResponse = NextResponse.redirect(url);
    // 새로 고친 로그인 쿠키를 그대로 옮겨 줘요.
    supabaseResponse.cookies
      .getAll()
      .forEach((cookie) => redirectResponse.cookies.set(cookie));
    return redirectResponse;
  }

  return supabaseResponse;
}
