import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { DeleteAccountButton } from "./delete-account-button";
import { PushToggle } from "./push-toggle";
import { ReminderForm } from "./reminder-form";

export const metadata: Metadata = { title: "설정 · 한 주에 한 주제" };

// 내 리마인드 설정을 읽어서 고르는 칸에 채워요.
async function Reminder() {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase
    .from("reminders")
    .select("weekday, at_minute, enabled")
    .maybeSingle();

  const initial = data
    ? {
        weekday: data.weekday as number,
        time: `${String(Math.floor((data.at_minute as number) / 60)).padStart(2, "0")}:${String((data.at_minute as number) % 60).padStart(2, "0")}`,
        enabled: data.enabled as boolean,
      }
    : null;
  return <ReminderForm initial={initial} />;
}

// 로그인하지 않은 사람은 proxy.ts가 /login으로 보내요.
export default function SettingsPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-6 p-6">
      <h1 className="text-2xl font-bold">설정</h1>

      <section aria-label="알림" className="card flex flex-col gap-4">
        <h2 className="font-semibold">알림</h2>
        <p className="text-sm text-sub">
          알림은 한 주에 많아야 두 번 와요. 일요일 밤 10시 공개 알림, 그리고
          아래에서 정한 리마인드예요.
        </p>
        <PushToggle />
      </section>

      <section aria-label="리마인드" className="card flex flex-col gap-4">
        <h2 className="font-semibold">리마인드</h2>
        <p className="text-sm text-sub">
          정한 요일과 시각까지 이번 주 사진을 안 올렸을 때만 한 번 와요. 몇 분
          늦게 올 수 있어요.
        </p>
        <Suspense fallback={<p className="text-sm text-sub">불러오는 중…</p>}>
          <Reminder />
        </Suspense>
      </section>

      <section aria-label="탈퇴" className="card flex flex-col gap-4">
        <h2 className="font-semibold">탈퇴</h2>
        <p className="text-sm text-sub">
          탈퇴하면 아래가 바로 지워지고, 되돌릴 수 없어요.
        </p>
        <ul className="list-disc pl-5 text-sm text-sub">
          <li>계정(이메일, 닉네임)</li>
          <li>내가 올린 사진과 글, 거기에 붙은 스티커와 댓글</li>
          <li>내가 친구 사진에 남긴 스티커와 댓글</li>
          <li>친구 관계, 만들어 둔 초대 링크</li>
          <li>공개 화면을 본 기록, 알림 설정</li>
        </ul>
        <DeleteAccountButton />
      </section>

      <Link href="/home" className="text-sm underline">
        ← 홈으로
      </Link>
    </main>
  );
}
