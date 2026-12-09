"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isInviteCode } from "@/lib/next-path";

// "친구 맺기": DB 함수(accept_invite)가 두 사람 사이를 한 번에 친구로 만들어요.
// 내 링크, 이미 친구, 없는 링크는 DB 함수가 막고, 초대 화면이 그 상태를 보여 줘요.
export async function acceptInvite(code: string) {
  if (!isInviteCode(code)) {
    redirect("/friends");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("accept_invite", { p_code: code });

  if (error) {
    redirect(`/invite/${code}?error=1`);
  }
  if (data === "not_logged_in") {
    redirect(`/login?next=${encodeURIComponent(`/invite/${code}`)}`);
  }
  if (data === "ok") {
    redirect(`/invite/${code}?joined=1`);
  }
  redirect(`/invite/${code}`);
}

// "초대 링크 만들기": 한 번만 쓸 수 있는 링크를 새로 만들어요.
export async function createInvite() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_invite");

  if (error) {
    redirect("/friends?error=1");
  }
  if (!data) {
    // 아직 쓸 수 있는 링크가 20개면 더 만들지 않아요.
    redirect("/friends?full=1");
  }
  redirect("/friends");
}

export type FriendActionState = { ok: boolean; message?: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// "끊기": 두 사람 사이를 한 번에 끊어요. 상대에게 알리지 않아요(decisions 12).
export async function removeFriend(friendId: string): Promise<FriendActionState> {
  const failed = { ok: false, message: "끊지 못했어요. 잠시 뒤에 다시 해 주세요." };
  if (!UUID.test(friendId)) return failed;

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("remove_friend", {
    p_friend: friendId,
  });
  if (error || (data !== "ok" && data !== "not_friend")) return failed;

  refresh();
  return { ok: true };
}
