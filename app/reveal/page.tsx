import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getRevealedWeek } from "@/lib/weeks";
import { CurrentTopic, CurrentTopicFallback } from "@/app/current-topic";

export const metadata: Metadata = { title: "공개 · 한 주에 한 주제" };

const NEXT_LABEL = "다음 주 주제";

export default function RevealPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-6 p-6 sm:max-w-2xl">
      <h1 className="sr-only">공개</h1>
      <Suspense fallback={<p className="text-sm text-sub">불러오는 중…</p>}>
        <Revealed />
      </Suspense>
      {/* 다음 주 주제 = 지금 올릴 수 있는 주의 주제 */}
      <Suspense fallback={<CurrentTopicFallback label={NEXT_LABEL} />}>
        <CurrentTopic label={NEXT_LABEL} />
      </Suspense>
      <Link href="/home" className="text-sm underline">
        ← 홈으로
      </Link>
    </main>
  );
}

async function Revealed() {
  const revealed = await getRevealedWeek();
  if (!revealed.ok) {
    return <Failed />;
  }

  // 아직 공개된 주 없음
  if (!revealed.week) {
    return (
      <p className="text-sm text-sub">
        아직 공개된 사진이 없어요. 일요일 밤 10시에 한꺼번에 열려요.
      </p>
    );
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims?.sub) {
    redirect("/login");
  }

  // S9: 이 주의 공개 화면을 처음 연 때를 한 번만 기록해요. 화면에는 아무것도 안 보여요.
  // 기록에 실패해도 사진 보는 데는 영향이 없게 해요.
  await supabase.rpc("record_reveal_view", { p_week_id: revealed.week.id });

  // DB 규칙이 나와 친구의 사진만 돌려줘요(공개 중일 때만).
  const { data: photos, error } = await supabase
    .from("photos")
    .select("id, user_id")
    .eq("week_id", revealed.week.id)
    .order("created_at", { ascending: true });
  if (error) {
    return <Failed />;
  }

  // 사람마다 첫 사진 하나. 올린 사람만 남아요(지킬 것 2).
  const firstPhoto = new Map<string, string>();
  for (const photo of photos) {
    const userId = photo.user_id as string;
    if (!firstPhoto.has(userId)) firstPhoto.set(userId, photo.id as string);
  }

  let people: { userId: string; nickname: string; photoId: string }[] = [];
  if (firstPhoto.size > 0) {
    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select("id, nickname")
      .in("id", [...firstPhoto.keys()]);
    if (profilesError) {
      return <Failed />;
    }
    people = profiles
      .map((profile) => ({
        userId: profile.id as string,
        nickname: profile.nickname as string,
        photoId: firstPhoto.get(profile.id as string)!,
      }))
      // 닉네임 가나다순(decisions 8). 올린 시각 순이 아니에요.
      .sort((a, b) => a.nickname.localeCompare(b.nickname, "ko"));
  }

  return (
    <section aria-label="공개된 사진" className="flex flex-col gap-4">
      <div>
        <p className="text-sm text-sub">공개된 주제</p>
        <h2 className="text-2xl font-bold">{revealed.week.title}</h2>
      </div>
      {people.length === 0 ? (
        <p className="text-sm text-sub">이번에는 올린 사람이 없어요.</p>
      ) : (
        <ul className="grid grid-cols-3 gap-4 sm:grid-cols-5">
          {people.map((person) => (
            <li key={person.userId}>
              <Link
                href={`/reveal/${person.userId}`}
                className="flex flex-col gap-2"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/photo/${person.photoId}`}
                  alt={`${person.nickname} 님의 카드 열기`}
                  loading="lazy"
                  className="aspect-square w-full rounded-photo object-cover"
                />
                <span className="truncate text-center text-sm">
                  {person.nickname}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Failed() {
  return (
    <p role="alert" className="text-sm text-danger">
      공개된 사진을 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.
    </p>
  );
}
