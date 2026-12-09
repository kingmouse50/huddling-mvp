import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/actions/auth";
import { CurrentTopic, CurrentTopicFallback } from "@/app/current-topic";
import { MyWeek } from "./my-week";

export const metadata: Metadata = { title: "홈 · 한 주에 한 주제" };

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">홈</h1>
      <Suspense fallback={<CurrentTopicFallback />}>
        <CurrentTopic />
      </Suspense>
      <Suspense fallback={<p className="text-sm opacity-60">불러오는 중…</p>}>
        <MyWeek />
      </Suspense>
      {/* 로그인 정보를 읽는 부분은 Suspense 안에 둬요(Cache Components 규칙). */}
      <Suspense fallback={<p className="text-sm opacity-60">불러오는 중…</p>}>
        <Me />
      </Suspense>
    </main>
  );
}

async function Me() {
  // 로그인 확인은 "지금 시각"을 읽어요. 요청이 올 때만 만들도록 먼저 알려요.
  await connection();
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  // proxy.ts가 먼저 막지만, 한 번 더 확인해요.
  if (!userId) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("nickname")
    .eq("id", userId)
    .maybeSingle();

  return (
    <section className="flex flex-col gap-4">
      {profile ? (
        <p>
          <span className="font-semibold">{profile.nickname}</span> 님, 반가워요.
        </p>
      ) : (
        <p role="alert" className="text-sm text-red-600">
          닉네임을 찾지 못했어요. profiles 표가 만들어졌는지 확인해 주세요.
        </p>
      )}
      <Link href="/reveal" className="rounded border px-3 py-2 text-center">
        공개된 사진 보기
      </Link>
      <Link href="/friends" className="rounded border px-3 py-2 text-center">
        친구
      </Link>
      <Link href="/settings" className="text-sm underline">
        설정
      </Link>
      <form action={logout}>
        <button type="submit" className="rounded border px-3 py-2">
          로그아웃
        </button>
      </form>
    </section>
  );
}
