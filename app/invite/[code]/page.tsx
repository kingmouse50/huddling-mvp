import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { acceptInvite } from "@/app/actions/friends";
import { isInviteCode } from "@/lib/next-path";
import { AcceptButton } from "./accept-button";

export const metadata: Metadata = { title: "친구 초대 · 한 주에 한 주제" };

type Invite = {
  nickname: string | null;
  status: "not_found" | "self" | "already" | "used" | "expired" | "open";
};

export default function InvitePage(props: PageProps<"/invite/[code]">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">친구 초대</h1>
      <Suspense fallback={<p className="text-sm opacity-60">불러오는 중…</p>}>
        <Invite {...props} />
      </Suspense>
    </main>
  );
}

function FriendsLink() {
  return (
    <Link href="/friends" className="rounded border px-3 py-2 text-center">
      친구 목록 보기
    </Link>
  );
}

async function Invite({ params, searchParams }: PageProps<"/invite/[code]">) {
  const { code } = await params;
  const { joined, error: failed } = await searchParams;
  await connection();

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims?.sub) {
    // proxy.ts가 먼저 보내지만, 한 번 더 확인해요.
    redirect(
      isInviteCode(code)
        ? `/login?next=${encodeURIComponent(`/invite/${code}`)}`
        : "/login",
    );
  }

  // 없는 링크
  if (!isInviteCode(code)) {
    return <Notice text="없는 링크예요. 보내 준 친구에게 링크를 다시 받아 주세요." />;
  }

  // 초대 코드로는 초대한 사람의 닉네임 한 가지만 알 수 있어요.
  const { data, error } = await supabase
    .rpc("get_invite", { p_code: code })
    .maybeSingle();

  if (error) {
    return (
      <p role="alert" className="text-sm text-red-600">
        초대 정보를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.
      </p>
    );
  }

  const invite = data as Invite | null;
  switch (invite?.status) {
    case "self":
      return <Notice text="내 링크예요. 친구에게 보내 주세요." />;
    case "already":
      return (
        <section className="flex flex-col gap-4">
          <p>
            <span className="font-semibold">{invite.nickname}</span>{" "}
            {joined ? "님과 친구가 됐어요." : "님과는 이미 친구예요."}
          </p>
          <FriendsLink />
        </section>
      );
    case "used":
      return (
        <Notice text="이미 쓴 링크예요. 링크 하나로 한 명만 친구를 맺을 수 있어요. 친구에게 새 링크를 받아 주세요." />
      );
    case "expired":
      return (
        <Notice text="기간이 지난 링크예요. 친구에게 새 링크를 받아 주세요." />
      );
    case "open":
      return (
        <section className="flex flex-col gap-4">
          <p>
            <span className="font-semibold">{invite.nickname}</span> 님이
            친구로 초대했어요.
          </p>
          <p className="text-sm opacity-70">
            친구가 되면 일요일 밤 10시에 서로 올린 사진을 볼 수 있어요.
          </p>
          {failed && (
            <p role="alert" className="text-sm text-red-600">
              친구를 맺지 못했어요. 잠시 뒤에 다시 눌러 주세요.
            </p>
          )}
          <form action={acceptInvite.bind(null, code)} className="flex flex-col">
            <AcceptButton />
          </form>
        </section>
      );
    default:
      return (
        <Notice text="없는 링크예요. 보내 준 친구에게 링크를 다시 받아 주세요." />
      );
  }
}

function Notice({ text }: { text: string }) {
  return (
    <section className="flex flex-col gap-4">
      <p>{text}</p>
      <FriendsLink />
    </section>
  );
}
