import { shell } from "@/lib/so/page";
import { createClient } from "@/lib/supabase/server";

// 관리자인지 확인해요. 페이지를 열 때, 사진을 받을 때, 일을 시킬 때마다 불러요.
// 여기서 통과해도 데이터베이스의 함수가 한 번 더 확인해요(supabase/migrations/20261226000000_admin.sql).
export async function admin() {
  try {
    const db = await createClient();
    const { data } = await db.auth.getClaims();
    const me = data?.claims?.sub;
    if (!me) return null;
    const r = await db.rpc("is_admin");
    if (r.error) console.error("admin", r.error.code);
    return r.data === true ? { db, me } : null;
  } catch (error) {
    console.error("admin", (error as Error).name);
    return null;
  }
}

// 관리자가 아니면 없는 주소와 똑같이 답해요(app/[...none]/route.ts와 같아요)
export const nowhere = () => shell({ s: "nf" }, "", 404);
export const noMethod = () => new Response(null, { status: 405 });
