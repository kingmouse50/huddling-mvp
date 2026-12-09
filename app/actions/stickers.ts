"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type StickerState = { ok: boolean; message?: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CLOSED = "지금은 스티커를 붙이거나 뗄 수 없어요. 공개 기간이 끝났을 수 있어요.";

// kind가 1~5면 붙이거나 바꾸고, null이면 떼요.
// 누구 사진에, 언제 붙일 수 있는지는 DB 규칙이 막아요.
export async function setSticker(
  photoId: string,
  kind: number | null,
): Promise<StickerState> {
  if (!UUID.test(photoId)) return { ok: false, message: CLOSED };
  if (kind !== null && !(Number.isInteger(kind) && kind >= 1 && kind <= 5)) {
    return { ok: false, message: CLOSED };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    return { ok: false, message: "로그인이 풀렸어요. 다시 로그인해 주세요." };
  }

  if (kind === null) {
    const { data, error } = await supabase
      .from("stickers")
      .delete()
      .eq("photo_id", photoId)
      .eq("user_id", userId)
      .select("photo_id");
    if (error || !data || data.length === 0) {
      return { ok: false, message: CLOSED };
    }
  } else {
    const { data, error } = await supabase
      .from("stickers")
      .upsert(
        { photo_id: photoId, user_id: userId, kind },
        { onConflict: "photo_id,user_id" },
      )
      .select("photo_id");
    if (error || !data || data.length === 0) {
      return { ok: false, message: CLOSED };
    }
  }

  refresh();
  return { ok: true };
}
