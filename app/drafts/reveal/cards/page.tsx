import type { Metadata } from "next";
import Link from "next/link";
import { PersonCard } from "@/app/reveal/[userId]/person-card";
import { WEEK } from "../../tokens";
import { PEOPLE } from "../data";

export const metadata: Metadata = { title: "카드 예시 · 친구 8명" };

// 실제 카드 화면(app/reveal/[userId]/page.tsx)과 같은 모양이에요. 버튼을 눌러도 저장되지 않아요.
export default function Page() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-4 p-6 sm:max-w-lg">
      <div className="sticky top-0 z-10 -my-4 bg-background py-4">
        <Link href="/drafts/reveal" className="btn btn-secondary btn-sm">
          ← 공개 화면으로
        </Link>
      </div>
      <p className="text-sm text-sub">주제: {WEEK.title}</p>
      {PEOPLE.map((person) => (
        <PersonCard
          key={person.id}
          userId={person.id}
          nickname={person.nickname}
          isMine={false}
          photos={person.photos}
        />
      ))}
    </main>
  );
}
