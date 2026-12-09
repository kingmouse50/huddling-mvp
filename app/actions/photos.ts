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

export type PhotoActionState = { ok: boolean; message?: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const REVEALED = "공개된 뒤에는 고칠 수 없어요. 지우기만 할 수 있어요.";
const FAILED = "하지 못했어요. 잠시 뒤에 다시 해 주세요.";

// 글 고치기: 공개 전에만. DB 규칙이 한 번 더 막아요.
export async function updateCaption(
  id: string,
  captionValue: string,
): Promise<PhotoActionState> {
  const caption = captionValue.trim();
  if (!UUID.test(id)) return { ok: false, message: FAILED };
  if (!caption) return { ok: false, message: "한 줄 글을 써 주세요." };
  if (caption.length > CAPTION_MAX) {
    return { ok: false, message: `한 줄 글은 ${CAPTION_MAX}자까지예요.` };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("photos")
    .update({ caption })
    .eq("id", id)
    .select("id");

  if (error) return { ok: false, message: FAILED };
  // 규칙에 막히면 바뀐 줄이 0개예요(공개된 뒤이거나 내 사진이 아님).
  if (!data || data.length === 0) return { ok: false, message: REVEALED };

  refresh();
  return { ok: true };
}

// 사진 바꾸기: 새 파일을 올리고, DB 함수가 옛 줄을 새 줄로 한 번에 바꿔요.
export async function replacePhoto(
  id: string,
  formData: FormData,
): Promise<PhotoActionState> {
  const file = formData.get("photo");
  if (!UUID.test(id)) return { ok: false, message: FAILED };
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

  const { data: old } = await supabase
    .from("photos")
    .select("week_id, storage_path")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();
  if (!old) return { ok: false, message: FAILED };

  const newId = crypto.randomUUID();
  const newPath = `${userId}/${old.week_id}/${newId}.jpg`;

  const { error: uploadError } = await supabase.storage
    .from("photos")
    .upload(newPath, file, { contentType: "image/jpeg", upsert: false });
  if (uploadError) return { ok: false, message: FAILED };

  const { data: result, error } = await supabase.rpc("replace_photo", {
    p_old: id,
    p_new: newId,
  });
  if (error || result !== "ok") {
    await supabase.storage.from("photos").remove([newPath]);
    return { ok: false, message: result === "revealed" ? REVEALED : FAILED };
  }

  // 옛 파일을 치워요. 실패해도 화면에는 영향이 없어요.
  await supabase.storage.from("photos").remove([old.storage_path as string]);

  refresh();
  return { ok: true };
}

// 지우기: 내 사진만, 언제든.
export async function deletePhoto(id: string): Promise<PhotoActionState> {
  if (!UUID.test(id)) return { ok: false, message: FAILED };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("photos")
    .delete()
    .eq("id", id)
    .select("storage_path");

  if (error || !data || data.length === 0) {
    return { ok: false, message: "지우지 못했어요. 잠시 뒤에 다시 해 주세요." };
  }

  await supabase.storage
    .from("photos")
    .remove(data.map((row) => row.storage_path as string));

  refresh();
  return { ok: true };
}
