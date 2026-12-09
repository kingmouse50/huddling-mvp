"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type CommentState = { ok: boolean; message?: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BODY_MAX = 40;
const CLOSED = "지금은 댓글을 남길 수 없어요. 공개 기간이 끝났을 수 있어요.";

// 댓글 남기기. 사진 한 장에 한 사람이 하나예요. 고치기는 없어요.
export async function addComment(
  photoId: string,
  bodyValue: string,
): Promise<CommentState> {
  const body = bodyValue.trim();
  if (!UUID.test(photoId)) return { ok: false, message: CLOSED };
  if (!body) return { ok: false, message: "댓글을 써 주세요." };
  if (body.length > BODY_MAX) {
    return { ok: false, message: `댓글은 ${BODY_MAX}자까지예요.` };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    return { ok: false, message: "로그인이 풀렸어요. 다시 로그인해 주세요." };
  }

  const { error } = await supabase
    .from("comments")
    .insert({ photo_id: photoId, user_id: userId, body });

  if (error) {
    // 23505: 같은 사진에 이미 내 댓글이 있어요.
    if (error.code === "23505") {
      return { ok: false, message: "이 사진에는 이미 댓글을 남겼어요." };
    }
    return { ok: false, message: CLOSED };
  }

  refresh();
  return { ok: true };
}

// 내 댓글 지우기.
export async function deleteComment(photoId: string): Promise<CommentState> {
  const failed = { ok: false, message: "지우지 못했어요. 잠시 뒤에 다시 해 주세요." };
  if (!UUID.test(photoId)) return failed;

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) return failed;

  const { data, error } = await supabase
    .from("comments")
    .delete()
    .eq("photo_id", photoId)
    .eq("user_id", userId)
    .select("id");
  if (error || !data || data.length === 0) return failed;

  refresh();
  return { ok: true };
}

// 받은 댓글에 이모티콘 붙이기·바꾸기·떼기(kind가 null이면 떼기). 사진 주인만 돼요.
export async function setCommentReaction(
  commentId: string,
  kind: number | null,
): Promise<CommentState> {
  const closed = {
    ok: false,
    message: "지금은 이모티콘을 붙일 수 없어요. 공개 기간이 끝났을 수 있어요.",
  };
  if (!UUID.test(commentId)) return closed;
  if (kind !== null && !(Number.isInteger(kind) && kind >= 1 && kind <= 5)) {
    return closed;
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("set_comment_reaction", {
    p_comment: commentId,
    p_kind: kind,
  });
  if (error || data !== "ok") return closed;

  refresh();
  return { ok: true };
}
