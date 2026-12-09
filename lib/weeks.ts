import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export type Week = {
  id: number;
  title: string;
  starts_at: string;
  reveal_at: string;
};

export type CurrentWeekResult =
  | { ok: true; week: Week | null }
  | { ok: false };

// "이번 주" = 시작 시각 ≤ 지금 < 공개 시각인 줄 (decisions 4)
export async function getCurrentWeek(): Promise<CurrentWeekResult> {
  // 지금 시각을 쓰니, 요청이 올 때마다 새로 찾도록 먼저 알려요.
  await connection();
  const now = new Date().toISOString();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("weeks")
    .select("id, title, starts_at, reveal_at")
    .lte("starts_at", now)
    .gt("reveal_at", now)
    .order("starts_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) return { ok: false };
  return { ok: true, week: data };
}

// "공개 중인 주" = 공개 시각 ≤ 지금 < 공개 시각 + 7일인 줄 (decisions 6)
export async function getRevealedWeek(): Promise<CurrentWeekResult> {
  await connection();
  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  const weekAgoIso = new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("weeks")
    .select("id, title, starts_at, reveal_at")
    .lte("reveal_at", nowIso)
    .gt("reveal_at", weekAgoIso)
    .order("reveal_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) return { ok: false };
  return { ok: true, week: data };
}
