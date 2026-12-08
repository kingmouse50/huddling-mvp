import { getCurrentWeek } from "@/lib/weeks";

// 이번 주 주제 한 칸. `/`와 `/home`에서 같이 써요.
// 부르는 쪽에서 <Suspense>로 감싸 줘요(지금 시각을 읽어요).
export async function CurrentTopic() {
  const result = await getCurrentWeek();

  return (
    <section
      aria-label="이번 주 주제"
      className="flex flex-col gap-1 rounded border p-4"
    >
      <p className="text-sm opacity-60">이번 주 주제</p>
      {!result.ok ? (
        <p role="alert" className="text-sm text-red-600">
          주제를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.
        </p>
      ) : result.week ? (
        <p className="text-xl font-semibold">{result.week.title}</p>
      ) : (
        <p className="text-xl font-semibold opacity-60">이번 주 주제 준비 중</p>
      )}
    </section>
  );
}

export function CurrentTopicFallback() {
  return (
    <section className="flex flex-col gap-1 rounded border p-4">
      <p className="text-sm opacity-60">이번 주 주제</p>
      <p className="text-xl font-semibold opacity-30">불러오는 중…</p>
    </section>
  );
}
