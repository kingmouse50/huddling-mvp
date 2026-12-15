import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getRevealedWeek } from "@/lib/weeks";
import { PersonCard, type CardPhoto } from "./person-card";
import { ScrollToCard } from "./scroll-to-card";

export const metadata: Metadata = { title: "카드 · 한 주에 한 주제" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function CardPage({ params }: PageProps<"/reveal/[userId]">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-4 p-6 sm:max-w-lg">
      {/* 어디까지 내려가도 돌아갈 수 있게 위에 붙여 둬요. */}
      <div className="sticky top-0 z-10 -my-4 bg-background py-4">
        <Link href="/reveal" className="btn btn-secondary btn-sm">
          ← 공개 화면으로
        </Link>
      </div>
      <Suspense fallback={<p className="text-sm text-sub">불러오는 중…</p>}>
        <Cards params={params} />
      </Suspense>
    </main>
  );
}

// 친구가 아님, 공개 중이 아님, 그 주에 안 올림 → 모두 같은 문구예요.
// 까닭을 나눠 알려 주면 "안 올렸다"는 것이 드러나요(지킬 것 2).
function CannotSee() {
  return <p>볼 수 없어요.</p>;
}

// 누른 사람의 카드부터, 그 주에 올린 사람들의 카드를 아래로 이어서 보여 줘요(PRD 공개 화면).
// 순서는 공개 목록과 같아요(닉네임 가나다순, decisions 8).
async function Cards({ params }: Pick<PageProps<"/reveal/[userId]">, "params">) {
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
  const { data: photoRows } = await supabase
    .from("photos")
    .select("id, user_id, caption")
    .eq("week_id", revealed.week.id)
    .order("created_at", { ascending: true });
  const photos = photoRows ?? [];

  // 누른 사람이 그 주에 올린 사진이 없으면(또는 볼 수 없으면) 아무 카드도 보여 주지 않아요.
  if (!photos.some((photo) => photo.user_id === userId)) {
    return <CannotSee />;
  }

  const photoIds = photos.map((photo) => photo.id as string);
  const ownerIds = [...new Set(photos.map((photo) => photo.user_id as string))];

  const [{ data: stickerRows }, { data: commentRows }] = await Promise.all([
    // 스티커: DB 규칙이 "내가 붙인 것"과 "내 사진에 친구가 붙인 것"만 돌려줘요.
    supabase
      .from("stickers")
      .select("photo_id, user_id, kind, created_at")
      .in("photo_id", photoIds)
      .order("created_at", { ascending: true }),
    // 댓글: DB 규칙이 "내가 쓴 것"과 "내 사진에 친구가 쓴 것"만 돌려줘요.
    supabase
      .from("comments")
      .select("id, photo_id, user_id, body, owner_reaction, created_at")
      .in("photo_id", photoIds)
      .order("created_at", { ascending: true }),
  ]);
  const stickers = stickerRows ?? [];
  const comments = commentRows ?? [];

  // 닉네임: 올린 사람들과, 내 사진에 반응한 친구들
  const nicknameIds = [
    ...new Set([
      ...ownerIds,
      ...stickers.map((row) => row.user_id as string),
      ...comments.map((row) => row.user_id as string),
    ]),
  ];
  const { data: profileRows } = await supabase
    .from("profiles")
    .select("id, nickname")
    .in("id", nicknameIds);
  const nicknames = new Map<string, string>();
  for (const profile of profileRows ?? []) {
    nicknames.set(profile.id as string, profile.nickname as string);
  }
  if (!nicknames.has(userId)) {
    return <CannotSee />;
  }

  // 사진마다 카드에 그릴 것을 모아요.
  const byOwner = new Map<string, CardPhoto[]>();
  const byPhoto = new Map<string, CardPhoto>();
  const mineIds = new Set<string>();
  for (const photo of photos) {
    const owner = photo.user_id as string;
    const item: CardPhoto = {
      id: photo.id as string,
      src: `/photo/${photo.id}`,
      caption: photo.caption as string,
      mySticker: null,
      myComment: null,
      receivedStickers: [],
      receivedComments: [],
    };
    byPhoto.set(item.id, item);
    if (owner === myId) mineIds.add(item.id);
    byOwner.set(owner, [...(byOwner.get(owner) ?? []), item]);
  }

  for (const row of stickers) {
    const item = byPhoto.get(row.photo_id as string);
    if (!item) continue;
    if (mineIds.has(item.id)) {
      // 내 카드: "닉네임 + 스티커" 목록
      const nickname = nicknames.get(row.user_id as string);
      if (nickname) {
        item.receivedStickers.push({ nickname, kind: row.kind as number });
      }
    } else if (row.user_id === myId) {
      // 친구 카드: 내가 붙인 스티커
      item.mySticker = row.kind as number;
    }
  }
  for (const row of comments) {
    const item = byPhoto.get(row.photo_id as string);
    if (!item) continue;
    const reaction = (row.owner_reaction as number | null) ?? null;
    if (mineIds.has(item.id)) {
      const nickname = nicknames.get(row.user_id as string);
      if (nickname) {
        item.receivedComments.push({
          id: row.id as string,
          nickname,
          body: row.body as string,
          reaction,
        });
      }
    } else if (row.user_id === myId) {
      item.myComment = { body: row.body as string, reaction };
    }
  }

  const people = ownerIds
    .filter((id) => nicknames.has(id))
    .map((id) => ({ id, nickname: nicknames.get(id)! }))
    .sort((a, b) => a.nickname.localeCompare(b.nickname, "ko"));

  return (
    <>
      <p className="text-sm text-sub">주제: {revealed.week.title}</p>
      {people.map((person) => (
        <PersonCard
          key={person.id}
          userId={person.id}
          nickname={person.nickname}
          isMine={person.id === myId}
          photos={byOwner.get(person.id) ?? []}
        />
      ))}
      <ScrollToCard userId={userId} />
    </>
  );
}
