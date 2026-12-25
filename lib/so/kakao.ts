import type { SupabaseClient } from "@supabase/supabase-js";

// 탈퇴할 때 카카오와의 연결도 끊어요(카카오 문서가 회원 탈퇴에 넣으라고 적은 것, docs/41_data-move.md 3장).
// 열쇠(KAKAO_ADMIN_KEY)는 Vercel의 Environment Variables에만 넣어요. 없으면 연결만 남고 탈퇴는 그대로 돼요.

// 카카오가 준 회원 번호. 계정을 지우면 알 수 없어서 지우기 전에 꺼내 둬요
export async function kakaoId(db: SupabaseClient) {
  const { data } = await db.auth.getUser();
  const id = data.user?.identities?.find((q) => q.provider === "kakao")?.id;
  return id && /^\d+$/.test(id) ? id : null;
}

export async function kakaoUnlink(id: string | null) {
  const key = process.env.KAKAO_ADMIN_KEY;
  if (!id) return;
  if (!key) return console.warn("kakao: KAKAO_ADMIN_KEY가 없어서 연결을 끊지 못했어요");
  try {
    const r = await fetch("https://kapi.kakao.com/v1/user/unlink", {
      method: "POST",
      headers: { authorization: `KakaoAK ${key}`, "content-type": "application/x-www-form-urlencoded;charset=utf-8" },
      body: new URLSearchParams({ target_id_type: "user_id", target_id: id }),
      signal: AbortSignal.timeout(5000),
    });
    // 회원 번호는 남기지 않고, 되지 않은 까닭의 번호만 적어요
    if (!r.ok) console.error("kakao unlink", r.status);
  } catch (error) {
    console.error("kakao unlink", (error as Error).name);
  }
}
