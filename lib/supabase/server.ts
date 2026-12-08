import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// 서버(Server Component, Server Action)에서 쓰는 Supabase 연결.
// 요청마다 새로 만들어요.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Component에서는 쿠키를 쓸 수 없어요.
            // proxy.ts가 매 요청마다 로그인 상태를 새로 고쳐 주니 무시해도 돼요.
          }
        },
      },
    },
  );
}
