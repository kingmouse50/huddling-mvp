import type { NextRequest } from "next/server";
import { no, sameSite, UUID, yes } from "@/lib/so/guard";
import { createClient } from "@/lib/supabase/server";
import { CAPTION_MAX, textLength } from "@/lib/text";

const MAX = 3 * 1024 * 1024;

// 사진 올리기와 바꾸기. 화면에서 맞춘 JPEG 한 장과 글을 받아요.
// 한 주에 한 장, 공개되기 전까지만 되는 것은 DB가 한 번 더 막아요.
export async function POST(request: NextRequest) {
  if (!sameSite(request)) return no("site", 403);
  if (Number(request.headers.get("content-length") ?? 0) > MAX + 100_000) return no("big", 413);
  const form = await request.formData().catch(() => null);
  const file = form?.get("photo");
  const text = String(form?.get("text") ?? "").trim();
  const week = Number(form?.get("week"));
  const old = String(form?.get("old") ?? "");
  const n = textLength(text);
  if (!(file instanceof File) || !file.size || file.size > MAX || n < 1 || n > CAPTION_MAX) return no("bad");
  // 이름만 JPEG인 파일을 막아요(JPEG는 늘 FF D8 FF로 시작해요)
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return no("bad");

  const db = await createClient();
  const { data } = await db.auth.getClaims();
  const me = data?.claims?.sub;
  if (!me) return no("out", 401);

  const box = db.storage.from("photos");
  const id = crypto.randomUUID();
  const put = (path: string) => box.upload(path, bytes, { contentType: "image/jpeg", upsert: false });

  if (old) {
    if (!UUID.test(old)) return no("bad");
    const was = await db.from("photos").select("week_id, storage_path").eq("id", old).eq("user_id", me).maybeSingle();
    if (was.error || !was.data) return no("fail");
    const path = `${me}/${was.data.week_id}/${id}.jpg`;
    if ((await put(path)).error) return no("fail");
    const r = await db.rpc("replace_photo", { p_old: old, p_new: id });
    if (r.error || r.data !== "ok") {
      await box.remove([path]);
      return no(r.data === "revealed" ? "closed" : "fail");
    }
    await box.remove([String(was.data.storage_path)]);
    // 사진은 이미 바뀌었으니, 글만 실패하면 새 번호를 같이 알려 줘요
    const t = await db.from("photos").update({ caption: text }).eq("id", id).select("id");
    return t.error || !t.data.length ? no("text") : yes({ id });
  }

  if (!Number.isInteger(week) || week < 1) return no("closed");
  const path = `${me}/${week}/${id}.jpg`;
  if ((await put(path)).error) return no("fail");
  const r = await db.from("photos").insert({ id, user_id: me, week_id: week, storage_path: path, caption: text });
  if (r.error) {
    await box.remove([path]);
    return no(r.error.message?.includes("photo_limit") ? "limit" : "closed");
  }
  return yes({ id });
}
