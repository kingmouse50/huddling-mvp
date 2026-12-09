"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type NotifyState = { ok: boolean; message?: string };

const FAILED = "저장하지 못했어요. 잠시 뒤에 다시 해 주세요.";

// 이 기기에서 알림 켜기: 알림 받을 곳을 저장해요.
export async function savePushSubscription(subscription: {
  endpoint?: string;
  keys?: { p256dh?: string; auth?: string };
}): Promise<NotifyState> {
  const endpoint = subscription?.endpoint ?? "";
  const p256dh = subscription?.keys?.p256dh ?? "";
  const auth = subscription?.keys?.auth ?? "";
  if (!endpoint.startsWith("https://") || !p256dh || !auth) {
    return { ok: false, message: FAILED };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("save_push_subscription", {
    p_endpoint: endpoint,
    p_p256dh: p256dh,
    p_auth: auth,
  });
  if (error || data !== "ok") return { ok: false, message: FAILED };
  return { ok: true };
}

// 이 기기에서 알림 끄기.
export async function deletePushSubscription(
  endpoint: string,
): Promise<NotifyState> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("delete_push_subscription", {
    p_endpoint: endpoint,
  });
  if (error || data !== "ok") return { ok: false, message: FAILED };
  return { ok: true };
}

// 리마인드 설정 저장. 요일은 0(일)~6(토), 시각은 "21:00" 꼴(한국 시간).
export async function saveReminder(
  weekday: number,
  time: string,
  enabled: boolean,
): Promise<NotifyState> {
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6 || !match) {
    return { ok: false, message: "요일과 시각을 골라 주세요." };
  }
  const atMinute = Number(match[1]) * 60 + Number(match[2]);
  if (atMinute > 1439 || Number(match[2]) > 59) {
    return { ok: false, message: "요일과 시각을 골라 주세요." };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    return { ok: false, message: "로그인이 풀렸어요. 다시 로그인해 주세요." };
  }

  const { error } = await supabase.from("reminders").upsert(
    {
      user_id: userId,
      weekday,
      at_minute: atMinute,
      enabled,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (error) return { ok: false, message: FAILED };

  refresh();
  return { ok: true };
}
