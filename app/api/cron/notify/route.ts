import { createClient } from "@supabase/supabase-js";
import { sendNotification, setVapidDetails } from "web-push";

// Supabase의 예약 작업이 5분마다 부르는 주소예요.
// 비밀 값은 DB가 만들고 DB가 확인해요. 여기서는 받은 값을 그대로 넘기기만 해요.

// 지킬 것 2: 사진도, 누가 올렸는지도, 안 올린 친구 이야기도 넣지 않아요.
// 주제를 읽지 못했을 때는 주제 없는 문장으로 보내요.
function message(kind: string, pet: string | undefined, topic: string | null) {
  if (kind === "reveal") return { body: topic ? `${topic} 행성이 태어났어요` : "이번 주 행성이 태어났어요", url: "/home", tag: "reveal" };
  if (kind === "reminder") return { body: remindLine(topic, PET[pet ?? ""] ?? "키토"), url: "/home", tag: "reminder" };
  return null;
}

// 별마당에서 데려온 동물. 없으면 키토예요. 새 동물도 이름이 받침 없이 끝나야 "가"가 맞아요
const PET: Record<string, string> = { "animal-mouse": "마스", "animal-cheese-cat": "키티" };

// 다섯 가지를 한 주에 하나씩 차례로 써서, 지난주와 같은 말이 가지 않아요
const LINES = [
  (t: string) => `[${t}] 사진을 애타게 기다리고 있어요..!`,
  (t: string, pet: string) => `${pet}가 [${t}] 사진 소식에 귀를 쫑긋 세우고 있어요`,
  (t: string) => `씨앗이 [${t}] 사진을 먹고 쑥쑥 크고 싶대요`,
  (t: string) => `[${t}] 사진, 딱 한 장이면 충분해요!`,
  (t: string) => `일요일 밤 9시에 행성이 태어나요. [${t}] 사진도 같이 담아요.`,
];
function remindLine(topic: string | null, pet: string) {
  const week = Math.floor((Date.now() + 9 * 3600_000 - 3 * 86400_000) / (7 * 86400_000));
  return topic ? LINES[week % LINES.length](topic, pet) : "이번 주 사진을 애타게 기다리고 있어요..!";
}

type Due = { kind: string; endpoint: string; p256dh: string; auth: string };

export async function POST(request: Request) {
  const header = request.headers.get("authorization") ?? "";
  const secret = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!secret) return new Response("unauthorized", { status: 401 });

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) {
    // 열쇠가 없으면 "보냈다" 표시를 남기지 않도록, DB를 부르기 전에 멈춰요.
    return new Response("push keys missing", { status: 500 });
  }
  setVapidDetails(new URL(request.url).origin, publicKey, privateKey);

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  const { data, error } = await supabase.rpc("claim_due_notifications", {
    p_secret: secret,
  });
  if (error) return new Response("unauthorized", { status: 401 });

  const due = (data ?? []) as Due[];
  const topics: Record<string, string | null> = {};
  if (due.length) {
    const now = new Date().toISOString();
    const pick = () => supabase.from("weeks").select("title").not("planet_shape", "is", null).lte("starts_at", now);
    const [born, week] = await Promise.all([
      pick().lte("reveal_at", now).order("reveal_at", { ascending: false }).limit(1).maybeSingle(),
      pick().gt("reveal_at", now).order("reveal_at").limit(1).maybeSingle(),
    ]);
    topics.reveal = (born.data?.title as string | undefined) ?? null;
    topics.reminder = (week.data?.title as string | undefined) ?? null;
  }
  let sent = 0;
  let failed = 0;

  await Promise.all(
    due.map(async (item) => {
      const [kind, pet] = item.kind.split(" ");
      const text = message(kind, pet, topics[kind] ?? null);
      if (!text) return;
      try {
        await sendNotification(
          { endpoint: item.endpoint, keys: { p256dh: item.p256dh, auth: item.auth } },
          JSON.stringify({ title: "소우주", ...text }),
          { TTL: 60 * 60 * 12 },
        );
        sent += 1;
      } catch (err) {
        failed += 1;
        const status = (err as { statusCode?: number }).statusCode;
        // 404·410: 더는 받지 못하는 기기예요. 줄을 치워요.
        if (status === 404 || status === 410) {
          await supabase.rpc("remove_dead_subscription", {
            p_secret: secret,
            p_endpoint: item.endpoint,
          });
        }
      }
    }),
  );

  return Response.json({ sent, failed });
}
