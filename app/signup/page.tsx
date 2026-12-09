import type { Metadata } from "next";
import { Suspense } from "react";
import { safeNext } from "@/lib/next-path";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "가입 · 한 주에 한 주제" };

export default function Page({ searchParams }: PageProps<"/signup">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">가입</h1>
      {/* 주소의 ?next= 를 읽는 부분은 Suspense 안에 둬요. */}
      <Suspense fallback={<p className="text-sm opacity-60">불러오는 중…</p>}>
        <FormWithNext searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function FormWithNext({
  searchParams,
}: Pick<PageProps<"/signup">, "searchParams">) {
  const { next } = await searchParams;
  const nextPath = safeNext(next);
  return (
    <>
      {nextPath && (
        <p className="rounded border p-3 text-sm">
          친구 초대를 받았어요. 가입하면 초대 화면으로 돌아가요.
        </p>
      )}
      <SignupForm next={nextPath} />
    </>
  );
}
