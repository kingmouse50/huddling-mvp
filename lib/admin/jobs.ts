import { no, UUID, yes } from "@/lib/so/guard";
import { kakaoUnlink } from "@/lib/so/kakao";
import type { AdminDb } from "./who";

type V = Record<string, unknown>;
type Job = (db: AdminDb, v: V) => Promise<Response>;

// 서버에서 쓰는 이름(SQL의 ops.find)
const KIND: Record<string, string> = { photo: "사진", comment: "친구에게 쓴 글", reply: "답글" };
const WHY_MAX = 100;

const id = (v: unknown) => (typeof v === "string" && UUID.test(v) ? v : null);
const kind = (v: unknown) => (typeof v === "string" && Object.hasOwn(KIND, v) ? KIND[v] : null);
const why = (v: unknown) => {
  const t = typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "";
  return t && t.length <= WHY_MAX ? t : null;
};
const fail = (r: { error: { code?: string } | null }, k: string) => {
  console.error("admin", k, r.error?.code);
  return no("fail");
};
const give = (k: string, r: { data: unknown; error: { code?: string } | null }) => (r.error ? fail(r, k) : yes({ d: r.data }));
const said = (k: string, r: { data: unknown; error: { code?: string } | null }) =>
  r.error ? fail(r, k) : r.data === "ok" ? yes() : no(String(r.data));

// 관리자가 시킬 수 있는 일. 여기 없는 이름은 받지 않아요
export const JOBS: Record<string, Job> = {
  home: async (db) => give("home", await db.rpc("admin_home")),
  async user(db, v) {
    const u = id(v.id);
    if (!u) return no("fail");
    const r = await db.rpc("admin_user", { p_id: u });
    return !r.error && !r.data ? no("not_found") : give("user", r);
  },
  async email(db, v) {
    const u = id(v.id);
    return u ? give("email", await db.rpc("admin_email", { p_id: u })) : no("fail");
  },
  async photo(db, v) {
    const p = id(v.id);
    return p ? give("photo", await db.rpc("admin_photo", { p_id: p })) : no("fail");
  },
  // 접속 기록. before보다 앞선 것을 새것부터 줘요
  async log(db, v) {
    if (v.before !== undefined && !Number.isSafeInteger(v.before)) return no("fail");
    return give("log", await db.rpc("admin_log", v.before === undefined ? {} : { p_before: v.before }));
  },
  async hide(db, v) {
    const k = kind(v.kind), p = id(v.id), t = why(v.why);
    if (!k || !p) return no("fail");
    return t ? said("hide", await db.rpc("admin_hide", { p_kind: k, p_id: p, p_reason: t })) : no("no_reason");
  },
  async show(db, v) {
    const k = kind(v.kind), p = id(v.id);
    return k && p ? said("show", await db.rpc("admin_show", { p_kind: k, p_id: p })) : no("fail");
  },
  // 사진은 표에서 지운 다음 파일도 지워요. 파일만 남으면 화면에 알려요
  async remove(db, v) {
    const k = kind(v.kind), p = id(v.id), t = why(v.why);
    if (!k || !p) return no("fail");
    if (!t) return no("no_reason");
    const file = v.kind === "photo" ? await db.rpc("admin_photo_path", { p_id: p }) : null;
    if (file?.error) return fail(file, "remove");
    const r = await db.rpc("admin_remove", { p_kind: k, p_id: p, p_reason: t });
    if (r.error || r.data !== "ok") return said("remove", r);
    if (!file?.data) return yes();
    const x = await db.storage.from("photos").remove([String(file.data)]);
    const left = x.error || !x.data?.length;
    if (left) console.error("admin remove file", x.error?.name ?? "none");
    return yes(left ? { left: 1 } : {});
  },
  // 계정 지우기: 사진 파일 → 계정 → 카카오와의 연결(탈퇴와 같은 차례, app/api/so/route.ts의 leave)
  async leave(db, v) {
    const u = id(v.id);
    if (!u) return no("fail");
    const r = await db.rpc("admin_user_leftovers", { p_id: u });
    if (r.error) return fail(r, "leave");
    if (r.data) {
      const { files } = r.data as { files: string[] };
      if (files.length && (await db.storage.from("photos").remove(files)).error) return no("fail");
    }
    const done = await db.rpc("admin_remove_user", { p_id: u });
    if (!done.error && done.data === "ok") {
      const kakao = String((r.data as { kakao: string | null } | null)?.kakao ?? "");
      await kakaoUnlink(/^\d+$/.test(kakao) ? kakao : null);
    }
    return said("leave", done);
  },
};
