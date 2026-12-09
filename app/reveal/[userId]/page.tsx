import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getRevealedWeek } from "@/lib/weeks";
import { stickerOf } from "@/lib/stickers";
import { CommentBox } from "./comment-box";
import { CommentReactionBar } from "./comment-reaction-bar";
import { DeletePhotoButton } from "./delete-photo-button";
import { StickerBar } from "./sticker-bar";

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
  const photoIds = photos.map((photo) => photo.id as string);

  // 스티커: DB 규칙이 "내가 붙인 것"과 "내 사진에 친구가 붙인 것"만 돌려줘요.
  const { data: stickerRows } = await supabase
    .from("stickers")
    .select("photo_id, user_id, kind, created_at")
    .in("photo_id", photoIds)
    .order("created_at", { ascending: true });
  const stickers = stickerRows ?? [];

  // 댓글: DB 규칙이 "내가 쓴 것"과 "내 사진에 친구가 쓴 것"만 돌려줘요.
  const { data: commentRows } = await supabase
    .from("comments")
    .select("id, photo_id, user_id, body, owner_reaction, created_at")
    .in("photo_id", photoIds)
    .order("created_at", { ascending: true });
  const comments = commentRows ?? [];

  // 친구 카드: 사진마다 내가 붙인 스티커
  const mine = new Map<string, number>();
  // 내 카드: 사진마다 "닉네임 + 스티커" 목록
  const received = new Map<string, { nickname: string; kind: number }[]>();
  // 친구 카드: 사진마다 내가 쓴 댓글 / 내 카드: 사진마다 "닉네임 + 댓글" 목록
  const myComments = new Map<string, { body: string; reaction: number | null }>();
  const receivedComments = new Map<
    string,
    { id: string; nickname: string; body: string; reaction: number | null }[]
  >();

  if (isMine) {
    const giverIds = [
      ...new Set([
        ...stickers.map((row) => row.user_id as string),
        ...comments.map((row) => row.user_id as string),
      ]),
    ];
    const nicknames = new Map<string, string>();
    if (giverIds.length > 0) {
      const { data: givers } = await supabase
        .from("profiles")
        .select("id, nickname")
        .in("id", giverIds);
      for (const giver of givers ?? []) {
        nicknames.set(giver.id as string, giver.nickname as string);
      }
    }
    for (const row of stickers) {
      const nickname = nicknames.get(row.user_id as string);
      if (!nickname) continue;
      const list = received.get(row.photo_id as string) ?? [];
      list.push({ nickname, kind: row.kind as number });
      received.set(row.photo_id as string, list);
    }
    for (const row of comments) {
      const nickname = nicknames.get(row.user_id as string);
      if (!nickname) continue;
      const list = receivedComments.get(row.photo_id as string) ?? [];
      list.push({
        id: row.id as string,
        nickname,
        body: row.body as string,
        reaction: (row.owner_reaction as number | null) ?? null,
      });
      receivedComments.set(row.photo_id as string, list);
    }
  } else {
    for (const row of stickers) {
      if (row.user_id === myId) mine.set(row.photo_id as string, row.kind as number);
    }
    for (const row of comments) {
      if (row.user_id === myId) {
        myComments.set(row.photo_id as string, {
          body: row.body as string,
          reaction: (row.owner_reaction as number | null) ?? null,
        });
      }
    }
  }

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
            {isMine ? (
              <>
                {/* 받은 스티커: 누가 어떤 것을 붙였는지만. 숫자는 쓰지 않아요(지킬 것 3). */}
                {(received.get(photo.id) ?? []).length > 0 && (
                  <ul aria-label="받은 스티커" className="flex flex-wrap gap-2">
                    {(received.get(photo.id) ?? []).map((item, index) => (
                      <li
                        key={index}
                        className="rounded-full border px-3 py-1 text-sm"
                      >
                        {item.nickname} {stickerOf(item.kind)?.emoji}
                      </li>
                    ))}
                  </ul>
                )}
                {/* 받은 댓글: 누가 무엇을 썼는지만. 숫자는 쓰지 않아요. */}
                {(receivedComments.get(photo.id) ?? []).length > 0 && (
                  <ul aria-label="받은 댓글" className="flex flex-col gap-2">
                    {(receivedComments.get(photo.id) ?? []).map((item) => (
                      <li
                        key={item.id}
                        className="flex flex-col gap-2 rounded border p-3 text-sm"
                      >
                        <p>
                          <span className="font-semibold">{item.nickname}</span>{" "}
                          {item.body}
                        </p>
                        <CommentReactionBar
                          commentId={item.id}
                          current={item.reaction}
                        />
                      </li>
                    ))}
                  </ul>
                )}
                <DeletePhotoButton id={photo.id} />
              </>
            ) : (
              <>
                <StickerBar
                  photoId={photo.id}
                  current={mine.get(photo.id) ?? null}
                />
                <CommentBox
                  photoId={photo.id}
                  mine={myComments.get(photo.id)?.body ?? null}
                  reaction={
                    stickerOf(myComments.get(photo.id)?.reaction ?? 0)?.emoji ??
                    null
                  }
                />
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
