import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getRevealedWeek } from "@/lib/weeks";
import { DeletePhotoButton } from "./delete-photo-button";

export const metadata: Metadata = { title: "카드 · 한 주에 한 주제" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function CardPage({ params }: PageProps<"/reveal/[userId]">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-6 p-6 sm:max-w-lg">
      <Link href="/reveal" className="text-sm underline">
        ← 공개 화면으로
      </Link>
      <Suspense fallback={<p className="text-sm opacity-60">불러오는 중…</p>}>
        <Card params={params} />
      </Suspense>
    </main>
  );
}

// 친구가 아님, 공개 중이 아님, 그 주에 안 올림 → 모두 같은 문구예요.
// 까닭을 나눠 알려 주면 "안 올렸다"는 것이 드러나요(지킬 것 2).
function CannotSee() {
  return <p>볼 수 없어요.</p>;
}

async function Card({ params }: Pick<PageProps<"/reveal/[userId]">, "params">) {
  const { userId } = await params;

  const revealed = await getRevealedWeek();
  if (!UUID.test(userId) || !revealed.ok || !revealed.week) {
    return <CannotSee />;
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const myId = claimsData?.claims?.sub;
  if (!myId) {
    redirect("/login");
  }

  // DB 규칙이 볼 수 있는 사진만 돌려줘요(내 사진, 공개 중인 친구 사진).
  const [{ data: photos }, { data: profile }] = await Promise.all([
    supabase
      .from("photos")
      .select("id, caption")
      .eq("user_id", userId)
      .eq("week_id", revealed.week.id)
      .order("created_at", { ascending: true }),
    supabase.from("profiles").select("nickname").eq("id", userId).maybeSingle(),
  ]);

  if (!photos || photos.length === 0 || !profile) {
    return <CannotSee />;
  }

  const isMine = userId === myId;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">{profile.nickname}</h1>
        <p className="text-sm opacity-70">주제: {revealed.week.title}</p>
      </div>
      <ul className="flex flex-col gap-6">
        {photos.map((photo) => (
          <li key={photo.id} className="flex flex-col gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/photo/${photo.id}`}
              alt={photo.caption}
              className="w-full rounded"
            />
            <p>{photo.caption}</p>
            {isMine && <DeletePhotoButton id={photo.id} />}
          </li>
        ))}
      </ul>
    </section>
  );
}
