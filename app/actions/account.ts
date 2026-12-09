"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AccountState = { ok: boolean; message?: string };

// 탈퇴: 사진 파일 → 계정 순서로 지워요. 계정이 지워지면 나머지 줄은 DB가 같이 지워요.
export async function deleteAccount(): Promise<AccountState> {
  const failed = {
    ok: false,
    message: "탈퇴하지 못했어요. 잠시 뒤에 다시 해 주세요.",
  };

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) return failed;

  // 1) 저장소의 내 사진 파일 지우기
  const { data: photos, error: photosError } = await supabase
    .from("photos")
    .select("storage_path")
    .eq("user_id", userId);
  if (photosError) return failed;

  const paths = photos.map((photo) => photo.storage_path as string);
  if (paths.length > 0) {
    const { error: removeError } = await supabase.storage
      .from("photos")
      .remove(paths);
    if (removeError) return failed;
  }

  // 2) 계정 지우기(본인 것만)
  const { data, error } = await supabase.rpc("delete_my_account");
  if (error || data !== "ok") return failed;

  // 3) 이 브라우저의 로그인 정보 치우기. 계정이 이미 없어서 실패해도 괜찮아요.
  await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);

  redirect("/");
}
