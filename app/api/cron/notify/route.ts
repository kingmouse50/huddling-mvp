import { createClient } from "@supabase/supabase-js";
import { sendNotification, setVapidDetails } from "web-push";

// Supabase의 예약 작업이 5분마다 부르는 주소예요.
// 비밀 값은 DB가 만들고 DB가 확인해요. 여기서는 받은 값을 그대로 넘기기만 해요.

const MESSAGES: Record<string, { body: string; url: string; tag: string }> = {
  // 지킬 것 2: 사진도, 누가 올렸는지도, 안 올린 친구 이야기도 넣지 않아요.
  reveal: { body: "이번 주 사진이 공개됐어요.", url: "/reveal", tag: "reveal" },
  reminder: {
    body: "이번 주 주제에 올릴 사진이 아직 없어요.",
    url: "/home",
    tag: "reminder",
  },
};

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
  let sent = 0;
  let failed = 0;

  await Promise.all(
    due.map(async (item) => {
      const message = MESSAGES[item.kind];
      if (!message) return;
      try {
        await sendNotification(
          { endpoint: item.endpoint, keys: { p256dh: item.p256dh, auth: item.auth } },
          JSON.stringify({ title: "한 주에 한 주제", ...message }),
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
