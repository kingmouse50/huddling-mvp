import type { NextRequest } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isInviteCode } from "@/lib/next-path";
import { no, sameSite, UUID, yes } from "@/lib/so/guard";
import { kakaoId, kakaoUnlink } from "@/lib/so/kakao";
import { KIND, RING, SOLD, wearToServer, ITEM } from "@/lib/so/items";
import { buildState, dayLabel, remindMinute } from "@/lib/so/state";
import { TERMS_VERSION } from "@/lib/so/terms";
import { createClient } from "@/lib/supabase/server";
import { COMMENT_MAX, CAPTION_MAX, KNOWN_NAME_MAX, NICKNAME_MAX, textLength } from "@/lib/text";

// 홈의 자료
export async function GET() {
  const db = await createClient();
  const { data } = await db.auth.getClaims();
  const me = data?.claims?.sub;
  if (!me) return no("out", 401);
  try {
    return yes(await buildState(db, me));
  } catch (error) {
    console.error("state", error);
    return no("fail");
  }
}

type V = Record<string, unknown>;
type Job = (db: SupabaseClient, me: string, v: V) => Promise<Response>;

const text = (v: unknown, max: number) => {
  const t = typeof v === "string" ? v.trim() : "";
  const n = textLength(t);
  return n >= 1 && n <= max ? t : null;
};
const blank = (v: unknown) => v == null || (typeof v === "string" && !v.trim());
const id = (v: unknown) => (typeof v === "string" && UUID.test(v) ? v : null);
const int = (v: unknown, a: number, b: number) => (Number.isInteger(v) && Number(v) >= a && Number(v) <= b ? Number(v) : null);
// 함수가 돌려준 말이 ok면 성공
const said = (r: { data: unknown; error: unknown }, ...good: string[]) =>
  !r.error && ["ok", ...good].includes(String(r.data)) ? yes() : no(r.error ? "fail" : String(r.data));
const rows = (r: { data: unknown[] | null; error: unknown }) => (!r.error && r.data?.length ? yes() : no("closed"));

// 화면이 부를 수 있는 일. 여기 없는 이름은 받지 않아요. 할 수 있는 사람인지는 DB가 다시 확인해요
const JOBS: Record<string, Job> = {
  // 이름 정하기(닉네임, 친구들이 아는 이름, 약관 동의를 한 번에)
  async start(db, _me, v) {
    const nick = text(v.nick, NICKNAME_MAX);
    if (!nick) return no("bad_nickname");
    const known = blank(v.known) ? null : text(v.known, KNOWN_NAME_MAX);
    if (!known && !blank(v.known)) return no("bad_known_name");
    if (v.over14 !== true || v.terms !== TERMS_VERSION) return no("no_consent");
    return said(await db.rpc("start_membership", { p_nickname: nick, p_terms_version: TERMS_VERSION, p_over_14: true, p_known_name: known }));
  },
  async nick(db, _me, v) {
    const nick = text(v.v, NICKNAME_MAX);
    return nick ? said(await db.rpc("change_nickname", { p_nickname: nick })) : no("bad_nickname");
  },
  // 친구들이 아는 이름. 비워서 보내면 지워요
  async known(db, _me, v) {
    const name = blank(v.v) ? null : text(v.v, KNOWN_NAME_MAX);
    return name || blank(v.v) ? said(await db.rpc("change_known_name", { p_name: name })) : no("bad_known_name");
  },
  async tut(db, me) {
    const { error } = await db.from("tutorial_views").insert({ user_id: me });
    return !error || error.code === "23505" ? yes() : no("fail");
  },
  // 친구
  async invite(db) {
    const { data, error } = await db.rpc("create_invite");
    if (error) return no("fail");
    if (!data) return no("limit");
    const r = await db.from("invites").select("expires_at").eq("code", data).single();
    return r.error ? no("fail") : yes({ code: String(data), d: dayLabel(String(r.data.expires_at)) });
  },
  async accept(db, _me, v) {
    const code = typeof v.code === "string" && isInviteCode(v.code) ? v.code : null;
    return code ? said(await db.rpc("accept_invite", { p_code: code })) : no("not_found");
  },
  async unfriend(db, _me, v) {
    const f = id(v.id);
    return f ? said(await db.rpc("remove_friend", { p_friend: f }), "not_friend") : no("fail");
  },
  // 사진(올리기와 바꾸기는 /api/so/photo)
  async text(db, _me, v) {
    const p = id(v.id);
    const t = text(v.t, CAPTION_MAX);
    if (!p || !t) return no("fail");
    return rows(await db.from("photos").update({ caption: t }).eq("id", p).select("id"));
  },
  async unphoto(db, me, v) {
    const p = id(v.id);
    if (!p) return no("fail");
    const r = await db.from("photos").delete().eq("id", p).eq("user_id", me).select("storage_path");
    if (r.error || !r.data.length) return no("fail");
    await db.storage.from("photos").remove(r.data.map((q) => String(q.storage_path)));
    return yes();
  },
  async reveal(db, _me, v) {
    const w = int(v.id, 1, 1e9);
    if (!w) return no("fail");
    const { error } = await db.rpc("record_reveal_view", { p_week_id: w });
    return error ? no("fail") : yes();
  },
  // 월말 정산을 열었을 때. 모든 주를 함께했으면 이달의 선물도 이때 받아요
  async recap(db, _me, v) {
    const w = int(v.id, 1, 1e9);
    return w ? said(await db.rpc("open_month_recap", { p_week_id: w }), "gift") : no("fail");
  },
  // 이모지와 글. 0이나 빈 글이면 떼요
  async sticker(db, me, v) {
    const p = id(v.id);
    const kind = int(v.v, 0, 5);
    if (!p || kind === null) return no("fail");
    if (!kind) return rows(await db.from("stickers").delete().eq("photo_id", p).eq("user_id", me).select("photo_id"));
    return rows(await db.from("stickers").upsert({ photo_id: p, user_id: me, kind }, { onConflict: "photo_id,user_id" }).select("photo_id"));
  },
  async comment(db, me, v) {
    const p = id(v.id);
    if (!p) return no("fail");
    if (!v.v) return rows(await db.from("comments").delete().eq("photo_id", p).eq("user_id", me).select("id"));
    const t = text(v.v, COMMENT_MAX);
    if (!t) return no("fail");
    const { error } = await db.from("comments").insert({ photo_id: p, user_id: me, body: t });
    return error ? no("closed") : yes();
  },
  async reply(db, me, v) {
    const c = id(v.id);
    const t = text(v.v, COMMENT_MAX);
    if (!c || !t) return no("fail");
    const { error } = await db.from("replies").insert({ comment_id: c, user_id: me, body: t });
    return error ? no("closed") : yes();
  },
  async unreply(db, me, v) {
    const c = id(v.id);
    if (!c) return no("fail");
    return rows(await db.from("replies").delete().eq("comment_id", c).eq("user_id", me).select("comment_id"));
  },
  // 별마당과 프로필
  async buy(db, _me, v) {
    const item = typeof v.id === "string" && SOLD.test(v.id) ? ITEM[v.id] : undefined;
    if (!item) return no("not_found");
    const r = await db.rpc("buy_item", { p_item: item });
    if (r.error || !["ok", "owned"].includes(String(r.data))) return no(r.error ? "fail" : String(r.data));
    const s = await db.rpc("my_stars");
    return s.error ? no("fail") : yes({ st: Number(s.data) });
  },
  async wear(db, _me, v) {
    const kind = typeof v.k === "string" ? KIND[v.k] : undefined;
    const item = typeof v.v === "string" ? wearToServer(String(v.k), v.v) : undefined;
    if (!kind || item === undefined) return no("fail");
    return said(await db.rpc("wear_item", { p_kind: kind, p_item: item }));
  },
  // 특별한 주의 선물(크리스마스 행성을 다 본 뒤의 산타 모자)
  async weekgift(db, _me, v) {
    const w = int(v.id, 1, 1e9);
    return w ? said(await db.rpc("take_week_gift", { p_week_id: w }), "owned") : no("fail");
  },
  async ring(db, _me, v) {
    const i = RING.indexOf(String(v.v));
    return i < 0 ? no("fail") : said(await db.rpc("choose_ring", { p_ring: i }));
  },
  // 알림
  async push(db, me, v) {
    const s = (x: unknown) => (typeof x === "string" && x.length <= 2000 ? x : "");
    const endpoint = s(v.endpoint);
    if (!endpoint.startsWith("https://")) return no("fail");
    if (!v.on) return said(await db.rpc("delete_push_subscription", { p_endpoint: endpoint }));
    const p256dh = s(v.p256dh);
    const auth = s(v.auth);
    if (!p256dh || !auth) return no("fail");
    const r = await db.rpc("save_push_subscription", { p_endpoint: endpoint, p_p256dh: p256dh, p_auth: auth });
    // 처음 켠 사람: 잊지 않게 알림도 목요일 밤 8시로 켜져요. 이미 고른 것이 있으면 그대로 둬요
    if (!r.error) await db.from("reminders").upsert({ user_id: me, weekday: 4, at_minute: remindMinute(3), enabled: true }, { onConflict: "user_id", ignoreDuplicates: true });
    return said(r);
  },
  async remind(db, me, v) {
    const d = int(v.d, 0, 6);
    const t = int(v.t, 0, 3);
    if (d === null || t === null) return no("fail");
    const { error } = await db
      .from("reminders")
      .upsert({ user_id: me, weekday: d, at_minute: remindMinute(t), enabled: Boolean(v.on), updated_at: new Date().toISOString() }, { onConflict: "user_id" });
    return error ? no("fail") : yes();
  },
  async notice(db, _me, v) {
    const n = int(v.id, 1, 1e12);
    if (!n) return no("fail");
    const { error } = await db.from("notices").update({ read_at: new Date().toISOString() }).eq("id", n);
    return error ? no("fail") : yes();
  },
  // 드나들기
  async logout(db) {
    const { error } = await db.auth.signOut({ scope: "local" });
    return error ? no("fail") : yes();
  },
  // 탈퇴: 사진 파일 → 계정 → 카카오와의 연결. 계정이 지워지면 나머지 줄은 DB가 같이 지워요
  async leave(db, me) {
    const r = await db.from("photos").select("storage_path").eq("user_id", me);
    if (r.error) return no("fail");
    const paths = r.data.map((p) => String(p.storage_path));
    if (paths.length && (await db.storage.from("photos").remove(paths)).error) return no("fail");
    const kakao = await kakaoId(db);
    const done = await db.rpc("delete_my_account");
    if (done.error || done.data !== "ok") return no("fail");
    await Promise.all([db.auth.signOut({ scope: "local" }).catch(() => undefined), kakaoUnlink(kakao)]);
    return yes();
  },
};

export async function POST(request: NextRequest) {
  if (!sameSite(request) || !request.headers.get("content-type")?.startsWith("application/json")) return no("site", 403);
  const body = (await request.json().catch(() => null)) as { k?: unknown; v?: unknown } | null;
  const k = body?.k;
  if (typeof k !== "string" || !Object.hasOwn(JOBS, k)) return no("what", 400);
  const v = body?.v && typeof body.v === "object" ? (body.v as V) : {};

  const db = await createClient();
  const { data } = await db.auth.getClaims();
  const me = data?.claims?.sub;
  if (!me) return k === "logout" ? yes() : no("out", 401);
  try {
    return await JOBS[k](db, me, v);
  } catch (error) {
    console.error("so", k, error);
    return no("fail");
  }
}
