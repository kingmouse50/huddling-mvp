import type { Metadata } from "next";
import Link from "next/link";
import { WEEK } from "../tokens";
import { PEOPLE } from "./data";

export const metadata: Metadata = { title: "공개 예시 · 친구 8명" };

// 실제 공개 화면(app/reveal/page.tsx)과 같은 모양을 예시 친구 8명으로 그려요.
// 로그인 없이 모양을 보는 곳이에요.
export default function Page() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-6 p-6 sm:max-w-2xl">
      <section aria-label="공개된 사진" className="flex flex-col gap-4">
        <div>
          <p className="text-sm text-sub">공개된 주제</p>
          <h1 className="text-2xl font-bold">{WEEK.title}</h1>
        </div>
        <ul className="grid grid-cols-3 gap-4 sm:grid-cols-5">
          {PEOPLE.map((person) => (
            <li key={person.id}>
              <Link
                href={`/drafts/reveal/cards#card-${person.id}`}
                className="flex flex-col gap-2"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={person.photos[0].src}
                  alt={`${person.nickname} 님의 카드 열기`}
                  className="aspect-square w-full rounded-photo object-cover"
                />
                <span className="truncate text-center text-sm">
                  {person.nickname}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section aria-label="다음 주 주제" className="card flex flex-col gap-1">
        <p className="text-sm text-sub">다음 주 주제</p>
        <p className="text-2xl font-bold">{WEEK.next}</p>
      </section>
    </main>
  );
}
