import Link from "next/link";
import { Suspense } from "react";
import { CurrentTopic, CurrentTopicFallback } from "./current-topic";

// 첫 화면(로그인 전). 로그인한 사람은 proxy.ts가 /home으로 보내요.
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 p-6">
      <h1 className="text-2xl font-semibold leading-snug">
        한 주에 한 주제,
        <br />
        일요일 밤에 같이 보는 일상
      </h1>

      <Suspense fallback={<CurrentTopicFallback />}>
        <CurrentTopic />
      </Suspense>

      <div className="flex flex-col gap-2">
        <Link
          href="/signup"
          className="rounded bg-foreground px-3 py-2 text-center text-background"
        >
          가입하기
        </Link>
        <Link href="/login" className="rounded border px-3 py-2 text-center">
          로그인
        </Link>
      </div>
    </main>
  );
}
