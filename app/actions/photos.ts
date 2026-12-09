"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentWeek } from "@/lib/weeks";

export type UploadState = { ok: boolean; message?: string };

const CAPTION_MAX = 40;
const PHOTO_LIMIT = 3;
const FILE_MAX_BYTES = 3 * 1024 * 1024;

// 사진 올리기. 브라우저에서 줄인 JPEG 한 장과 한 줄 글을 받아요.
// 여기서 한 번 확인하고, DB와 저장소 규칙이 한 번 더 막아요(decisions 5).
export async function uploadPhoto(formData: FormData): Promise<UploadState> {
  const captionValue = formData.get("caption");
  const caption = typeof captionValue === "string" ? captionValue.trim() : "";
  const file = formData.get("photo");

  if (!caption) {
    return { ok: false, message: "한 줄 글을 써 주세요." };
  }
  if (caption.length > CAPTION_MAX) {
    return { ok: false, message: `한 줄 글은 ${CAPTION_MAX}자까지예요.` };
  }
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, message: "사진을 골라 주세요." };
  }
  if (file.type !== "image/jpeg" || file.size > FILE_MAX_BYTES) {
    return { ok: false, message: "사진을 올리지 못했어요. 다른 사진으로 해 주세요." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    return { ok: false, message: "로그인이 풀렸어요. 다시 로그인해 주세요." };
  }

  const current = await getCurrentWeek();
  if (!current.ok) {
    return { ok: false, message: "올리지 못했어요. 잠시 뒤에 다시 해 주세요." };
  }
  if (!current.week) {
    return { ok: false, message: "이번 주 주제가 준비되면 올릴 수 있어요." };
  }
  const weekId = current.week.id;

  const { count, error: countError } = await supabase
    .from("photos")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("week_id", weekId);
  if (countError) {
    return { ok: false, message: "올리지 못했어요. 잠시 뒤에 다시 해 주세요." };
  }
  if ((count ?? 0) >= PHOTO_LIMIT) {
    return { ok: false, message: `이번 주에는 ${PHOTO_LIMIT}장까지 올릴 수 있어요.` };
  }

  // 위치: 사람 id/주 id/사진 id.jpg
  const id = crypto.randomUUID();
  const path = `${userId}/${weekId}/${id}.jpg`;

  const { error: uploadError } = await supabase.storage
    .from("photos")
    .upload(path, file, { contentType: "image/jpeg", upsert: false });
  if (uploadError) {
    return { ok: false, message: "사진을 올리지 못했어요. 잠시 뒤에 다시 해 주세요." };
  }

  const { error: insertError } = await supabase.from("photos").insert({
    id,
    user_id: userId,
    week_id: weekId,
    storage_path: path,
    caption,
  });
  if (insertError) {
    // 표에 못 넣었으면 올려 둔 파일도 치워요.
    await supabase.storage.from("photos").remove([path]);
    if (insertError.message?.includes("photo_limit")) {
      return { ok: false, message: `이번 주에는 ${PHOTO_LIMIT}장까지 올릴 수 있어요.` };
    }
    return { ok: false, message: "올리지 못했어요. 잠시 뒤에 다시 해 주세요." };
  }

  refresh();
  return { ok: true };
}
