import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentWeek } from "@/lib/weeks";
import { UploadForm } from "./upload-form";

const PHOTO_LIMIT = 3;

// 올리기 칸과 "이번 주 내 사진". 부르는 쪽에서 <Suspense>로 감싸 줘요.
export async function MyWeek() {
  const current = await getCurrentWeek();

  if (!current.ok) {
    return (
      <p role="alert" className="text-sm text-red-600">
        내 사진을 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.
      </p>
    );
  }

  // 이번 주 주제 없음 → 올리기 막힘
  if (!current.week) {
    return (
      <section aria-label="올려 두기" className="flex flex-col gap-2">
        <h2 className="font-semibold">올려 두기</h2>
        <p className="text-sm opacity-70">
          이번 주 주제가 준비되면 올릴 수 있어요.
        </p>
      </section>
    );
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    redirect("/login");
  }

  const { data: photos, error } = await supabase
    .from("photos")
    .select("id, caption")
    .eq("user_id", userId)
    .eq("week_id", current.week.id)
    .order("created_at", { ascending: true });

  if (error) {
    return (
      <p role="alert" className="text-sm text-red-600">
        내 사진을 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.
      </p>
    );
  }

  const count = photos.length;

  return (
    <>
      <section aria-label="올려 두기" className="flex flex-col gap-2">
        <h2 className="font-semibold">올려 두기</h2>
        {count >= PHOTO_LIMIT ? (
          <p className="text-sm opacity-70">
            이번 주 {PHOTO_LIMIT}장을 다 올렸어요.
          </p>
        ) : (
          <>
            <p className="text-sm opacity-70">
              이번 주에 {PHOTO_LIMIT}장까지 올릴 수 있어요. 친구에게는 일요일
              밤 10시에 보여요.
            </p>
            <UploadForm remaining={PHOTO_LIMIT - count} />
          </>
        )}
      </section>

      <section aria-label="이번 주 내 사진" className="flex flex-col gap-2">
        <h2 className="font-semibold">
          이번 주 내 사진 {count}/{PHOTO_LIMIT}
        </h2>
        {count === 0 ? (
          <p className="text-sm opacity-70">아직 올린 사진이 없어요.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {photos.map((photo) => (
              <li key={photo.id} className="flex flex-col gap-2 rounded border p-3">
                {/* 사진 주소는 볼 수 있는 사람에게만 열려요(app/photo/[id]). */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/photo/${photo.id}`}
                  alt={photo.caption}
                  className="w-full rounded"
                />
                <p>{photo.caption}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
