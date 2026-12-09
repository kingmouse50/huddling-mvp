import type { Metadata } from "next";
import Link from "next/link";
import { DeleteAccountButton } from "./delete-account-button";

export const metadata: Metadata = { title: "설정 · 한 주에 한 주제" };

// 로그인하지 않은 사람은 proxy.ts가 /login으로 보내요.
export default function SettingsPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">설정</h1>
      <section aria-label="탈퇴" className="flex flex-col gap-3">
        <h2 className="font-semibold">탈퇴</h2>
        <p className="text-sm opacity-70">
          탈퇴하면 아래가 바로 지워지고, 되돌릴 수 없어요.
        </p>
        <ul className="list-disc pl-5 text-sm opacity-70">
          <li>계정(이메일, 닉네임)</li>
          <li>내가 올린 사진과 글, 거기에 붙은 스티커와 댓글</li>
          <li>내가 친구 사진에 남긴 스티커와 댓글</li>
          <li>친구 관계</li>
        </ul>
        <DeleteAccountButton />
      </section>
      <Link href="/home" className="text-sm underline">
        ← 홈으로
      </Link>
    </main>
  );
}
