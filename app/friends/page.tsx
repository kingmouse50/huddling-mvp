import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createInvite } from "@/app/actions/friends";
import { CopyLinkButton } from "./copy-link-button";
import { CreateInviteButton } from "./create-invite-button";
import { UnfriendButton } from "./unfriend-button";

export const metadata: Metadata = { title: "친구 · 한 주에 한 주제" };

export default function FriendsPage({
  searchParams,
}: PageProps<"/friends">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-6 p-6">
      <h1 className="text-2xl font-bold">친구</h1>
      <Suspense fallback={<p className="text-sm text-sub">불러오는 중…</p>}>
        <Friends searchParams={searchParams} />
      </Suspense>
      <Link href="/home" className="text-sm underline">
        ← 홈으로
      </Link>
    </main>
  );
}

// 12/16(수)처럼, 한국 시간으로 적어요.
function formatUntil(iso: string) {
  const parts = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "numeric",
    day: "numeric",
    weekday: "short",
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${get("month")}/${get("day")}(${get("weekday")})`;
}

async function Friends({
  searchParams,
}: Pick<PageProps<"/friends">, "searchParams">) {
  const { error: failed, full } = await searchParams;
  await connection();
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    redirect("/login");
  }

  const nowIso = new Date().toISOString();
  const [{ data: invites, error: invitesError }, { data: rows, error: rowsError }] =
    await Promise.all([
      // 아직 쓸 수 있는 내 링크(안 썼고, 기간이 남은 것)
      supabase
        .from("invites")
        .select("code, expires_at")
        .eq("inviter_id", userId)
        .is("used_at", null)
        .gt("expires_at", nowIso)
        .order("created_at", { ascending: false }),
      supabase.from("friendships").select("friend_id").eq("user_id", userId),
    ]);

  if (invitesError || rowsError) {
    return (
      <p role="alert" className="text-sm text-danger">
        친구 정보를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.
      </p>
    );
  }

  // 친구의 닉네임만 읽어요. 이번 주에 올렸는지는 표시하지 않아요(PRD 지킬 것 2).
  const friendIds = (rows ?? []).map((row) => row.friend_id as string);
  let friends: { id: string; nickname: string }[] = [];
  if (friendIds.length > 0) {
    const { data: profiles, error } = await supabase
      .from("profiles")
      .select("id, nickname")
      .in("id", friendIds);
    if (error) {
      return (
        <p role="alert" className="text-sm text-danger">
          친구 목록을 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.
        </p>
      );
    }
    friends = (profiles ?? [])
      .map((profile) => ({
        id: profile.id as string,
        nickname: profile.nickname as string,
      }))
      .sort((a, b) => a.nickname.localeCompare(b.nickname, "ko"));
  }

  // 지금 열어 본 주소(내 컴퓨터든 배포 주소든)로 초대 링크를 만들어요.
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const proto =
    headerList.get("x-forwarded-proto") ??
    (host?.startsWith("localhost") ? "http" : "https");
  const origin = `${proto}://${host}`;
  const links = (invites ?? []).map((invite) => ({
    code: invite.code as string,
    url: `${origin}/invite/${invite.code}`,
    until: formatUntil(invite.expires_at as string),
  }));

  return (
    <>
      <section aria-label="초대 링크" className="card flex flex-col gap-4">
        <h2 className="font-semibold">초대 링크</h2>
        <p className="text-sm text-sub">
          링크 하나로 친구 한 명만 맺을 수 있어요. 친구마다 새로 만들어 보내
          주세요.
        </p>
        <form action={createInvite} className="flex flex-col">
          <CreateInviteButton />
        </form>
        {failed && (
          <p role="alert" className="text-sm text-danger">
            링크를 만들지 못했어요. 잠시 뒤에 다시 눌러 주세요.
          </p>
        )}
        {full && (
          <p role="alert" className="text-sm text-danger">
            아직 안 쓴 링크가 20개예요. 먼저 만든 링크를 보내 주세요.
          </p>
        )}

        {links.length > 0 && (
          <ul className="flex flex-col gap-3">
            {links.map((link) => (
              <li
                key={link.code}
                className="inset flex flex-col gap-3"
              >
                <input
                  readOnly
                  value={link.url}
                  aria-label="초대 링크 주소"
                  className="field text-sm"
                />
                <p className="text-sm text-sub">
                  아직 안 쓴 링크예요. {link.until}까지 쓸 수 있어요.
                </p>
                <CopyLinkButton link={link.url} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="친구 목록" className="flex flex-col gap-4">
        <h2 className="font-semibold">친구 {friends.length}명</h2>
        {friends.length === 0 ? (
          <p className="text-sm text-sub">
            아직 친구가 없어요. 링크를 만들어 보내 보세요.
          </p>
        ) : (
          <ul className="card flex flex-col py-2">
            {friends.map((friend) => (
              <li
                key={friend.id}
                className="flex min-h-12 items-center justify-between gap-3"
              >
                <span className="truncate">{friend.nickname}</span>
                <UnfriendButton id={friend.id} nickname={friend.nickname} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
