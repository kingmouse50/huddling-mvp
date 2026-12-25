import type { SupabaseClient } from "@supabase/supabase-js";
import { fromServer, RING } from "./items";

// 홈 화면이 쓰는 자료를 한 번에 모아요. 모양은 scripts/so/live.js와 짝이에요.
// 누가 무엇을 볼 수 있는지는 DB 규칙(RLS)이 정하고, 여기서는 받은 것을 놓기만 해요.

type Row = Record<string, unknown>;
type My = { id: string; src: string; t: string; r: Got[] };
type Got = { n: string; s: number; c: string; p: string; a: string; id: string; at: number };
type Cell = {
  w: number;
  id?: number;
  t?: string;
  p?: number;
  seed?: number;
  /** 모인 사진이 없어서 행성이 태어나지 않은 주 */
  no?: 1;
  my?: My[];
  fr?: [string, string, string, string][];
  re?: { s: number; c: string }[];
};
type Cur = { m: string; w: number; n: number; t: string; p: number; id: number; at: number };

export type SoData = {
  ts: number;
  nick: string;
  /** 친구들이 아는 이름(안 적었으면 빈칸) */
  kn: string;
  /** 닉네임과 아는 이름을 다시 바꿀 수 있는 날. 지금 바꿀 수 있으면 빈칸 */
  nl: string;
  kl: string;
  st: number;
  own: string[];
  wear: Record<string, string>;
  fl: { id: string; n: string; kn: string; pf: string; rg: string; hd: string; fr: string; bb: string; at: number }[];
  inv: { code: string; d: string }[];
  no: { rm: number; d: number; t: number };
  mo: { t: string; c: Cell[] }[];
  last: string;
  /** 막 지나간 주. 행성이 태어나지 않았어도 넣어요(월말 정산을 여는 때를 알기 위해) */
  lq: string;
  last_id: string;
  phase: "up" | "ready" | "wait";
  topic: string;
  seed: number;
  cur: Cur;
  ph: { id: string; src: string; t: string } | null;
  nx: Cur | null;
  gm: { m: string; n: number };
  ms: string[];
  solo: number;
  notices: { id: number; t: string; b: string }[];
};

export type SoStage = "name" | "tut" | "home";

const SAFE: Record<string, string> = { "<": "＜", ">": "＞", "&": "＆", '"': "＂", "\\": "＼" };
// 사용자가 쓴 글을 화면 코드에 그대로 넣어도 괜찮은 글자로 바꿔요(shell.js의 safe와 같아요)
export const safe = (s: unknown) =>
  String(s ?? "")
    .replace(/[<>&"\\]/g, (m) => SAFE[m])
    .replace(/\s+/g, " ");

// 한국 시간의 날짜
const HOUR = 3600_000;
const kst = (t: number) => new Date(t + 9 * HOUR);
const DAY = "일월화수목금토";
export const dayLabel = (iso: string) => {
  const d = kst(Date.parse(iso));
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()}(${DAY[d.getUTCDay()]})`;
};

// 이름을 다시 바꿀 수 있는 날: 바꾼 날부터 14일째(SQL의 name_open과 같아요). 이미 지났으면 빈칸
const openDay = (at: unknown, now: number) => {
  if (!at) return "";
  const d = kst(Date.parse(String(at)));
  const on = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 14) - 9 * HOUR;
  return now < on ? dayLabel(new Date(on).toISOString()) : "";
};

// 행성이 태어나는 일요일이 그 달의 몇 번째인지, 그 달에 일요일이 몇 번인지
function place(at: number) {
  const d = kst(at);
  const y = d.getUTCFullYear();
  const mo = d.getUTCMonth();
  const day = d.getUTCDate();
  const last = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
  const first = ((day - 1) % 7) + 1;
  return { y, mo, w: Math.ceil(day / 7), n: Math.floor((last - first) / 7) + 1, key: y * 12 + mo };
}
const nextSunday = (t: number) => {
  const d = kst(t);
  const at = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + ((7 - d.getUTCDay()) % 7), 21) - 9 * HOUR;
  return at > t ? at : at + 7 * 24 * HOUR;
};

const REMIND_MIN = [540, 720, 1080, 1200];
export const remindMinute = (t: number) => REMIND_MIN[t];
const remindIndex = (m: number) => REMIND_MIN.reduce((b, v, i) => (Math.abs(v - m) < Math.abs(REMIND_MIN[b] - m) ? i : b), 0);

const planet = (w: Row) => 8 + Number(w.planet_color) * 8 + Number(w.planet_shape);
// 액세서리는 접어 뒀어요(12/25 금). 그동안에는 무엇을 골랐든 모두 별 목도리로 보여요. 산타 모자 선물만 그대로예요
// 다시 열 때는 fromServer(id)를 그대로 돌려줘요. 고른 것은 서버에 남아 있어요
const headOf = (id: unknown) => (fromServer(id) === "hd_snt" ? "hd_snt" : "hd_scf");

const wearOf = (p: Row) => ({
  hd: headOf(p.wear_head),
  sc: fromServer(p.wear_scarf).replace(/^sc_/, "") || "blue",
  fr: fromServer(p.wear_frame) || "0",
  bb: fromServer(p.wear_bubble) || "0",
  yd: fromServer(p.wear_yard),
  pf: fromServer(p.wear_animal).replace(/^pf_/, "") || "k",
  rg: RING[Number(p.wear_ring) || 0] ?? "ws",
});

export async function buildState(
  db: SupabaseClient,
  me: string,
): Promise<{ s: SoStage; nick: string; d: SoData | null }> {
  const now = Date.now();
  const iso = new Date(now).toISOString();

  const all = await Promise.all([
    db.from("profiles").select("id, nickname, known_name, wear_head, wear_scarf, wear_animal, wear_frame, wear_bubble, wear_yard, wear_ring"),
    db.from("consents").select("agreed_at").order("agreed_at").limit(1),
    db.from("tutorial_views").select("seen_at").limit(1),
    db.from("weeks").select("id, title, starts_at, reveal_at, planet_shape, planet_color").not("planet_shape", "is", null).lte("starts_at", iso).order("reveal_at"),
    db.rpc("my_stars"),
    db.from("owned_items").select("item_id"),
    db.from("friendships").select("friend_id, created_at").order("created_at"),
    db.from("invites").select("code, expires_at").is("used_at", null).gt("expires_at", iso).order("expires_at", { ascending: false }),
    // 한 번에 1,000줄까지 와요. 넘치면 오래된 것부터 빠지게 새것부터 받아요
    db.from("photos").select("id, user_id, week_id, caption, created_at").order("created_at", { ascending: false }).order("id"),
    db.from("comments").select("id, photo_id, user_id, body, created_at").order("created_at", { ascending: false }),
    db.from("stickers").select("photo_id, user_id, kind, created_at").order("created_at", { ascending: false }),
    db.from("replies").select("comment_id, body").order("created_at", { ascending: false }),
    db.from("reminders").select("weekday, at_minute, enabled").maybeSingle(),
    db.rpc("unopened_planet"),
    db.from("notices").select("id, title, body").is("read_at", null).order("created_at"),
    db.from("month_recaps").select("month"),
    db.from("name_changes").select("nickname_at, known_name_at").maybeSingle(),
  ]);
  const bad = all.find((r) => r.error);
  if (bad?.error) throw new Error(`state: ${bad.error.code} ${bad.error.message}`);
  const list = (i: number) => (all[i].data ?? []) as Row[];

  const people = new Map(list(0).map((p) => [String(p.id), p]));
  const mine = people.get(me);
  const joined = list(1)[0]?.agreed_at as string | undefined;
  if (!mine || !joined) return { s: "name", nick: mine ? safe(mine.nickname) : "", d: null };
  const nick = safe(mine.nickname);

  // 화면은 이름으로 친구를 가려요. 닉네임은 하나뿐이지만, "내 사진"이라는 닉네임은 화면의 말과 겹쳐서 숫자를 붙여요
  const used = new Set([nick, "내 사진"]);
  const name = new Map<string, string>();
  const fl: SoData["fl"] = [];
  for (const f of list(6)) {
    const p = people.get(String(f.friend_id));
    if (!p) continue;
    const n0 = safe(p.nickname);
    let n = n0;
    for (let k = 2; used.has(n); k++) n = `${n0} ${k}`;
    used.add(n);
    name.set(String(p.id), n);
    const w = wearOf(p);
    fl.push({ id: String(p.id), n, kn: safe(p.known_name), pf: w.pf, rg: w.rg, hd: w.hd, fr: w.fr, bb: w.bb, at: Date.parse(String(f.created_at)) || 0 });
  }

  // 사진과 거기에 남긴 것
  const photos = list(8).reverse();
  const comments = list(9).reverse();
  const stickers = list(10).reverse();
  const reply = new Map(list(11).map((r) => [String(r.comment_id), safe(r.body)]));
  const src = (p: Row) => `/photo/${p.id}`;
  const got = (photo: string): Got[] => {
    const by = new Map<string, Got>();
    const at = (u: string) => {
      const n = name.get(u);
      if (!n) return null;
      let g = by.get(u);
      if (!g) {
        const f = fl.find((x) => x.id === u);
        by.set(u, (g = { n, s: 0, c: "", p: `${f?.pf}:${f?.hd}`, a: "", id: "", at: 0 }));
      }
      return g;
    };
    for (const c of comments) {
      if (c.photo_id !== photo || c.user_id === me) continue;
      const g = at(String(c.user_id));
      if (g) Object.assign(g, { c: safe(c.body), id: String(c.id), a: reply.get(String(c.id)) ?? "", at: Math.max(g.at, Date.parse(String(c.created_at)) || 0) });
    }
    for (const s of stickers) {
      if (s.photo_id !== photo || s.user_id === me) continue;
      const g = at(String(s.user_id));
      if (g) Object.assign(g, { s: Number(s.kind), at: Math.max(g.at, Date.parse(String(s.created_at)) || 0) });
    }
    return [...by.values()];
  };
  const inside = (week: number) => {
    const all = photos.filter((p) => Number(p.week_id) === week);
    const fr = all.filter((p) => p.user_id !== me && name.has(String(p.user_id)));
    return {
      my: all.filter((p) => p.user_id === me).map((p) => ({ id: String(p.id), src: src(p), t: safe(p.caption), r: got(String(p.id)) })),
      fr: fr.map((p) => [src(p), name.get(String(p.user_id))!, safe(p.caption), String(p.id)] as [string, string, string, string]),
      re: fr.map((p) => ({
        s: Number(stickers.find((s) => s.photo_id === p.id && s.user_id === me)?.kind ?? 0),
        c: safe(comments.find((c) => c.photo_id === p.id && c.user_id === me)?.body ?? ""),
      })),
    };
  };

  // 들어온 뒤에 태어나는 행성부터 보여요
  const since = Date.parse(joined);
  const weeks = list(3).filter((w) => Date.parse(String(w.reveal_at)) > since);
  const reveal = (w: Row) => Date.parse(String(w.reveal_at));
  const running = weeks.filter((w) => reveal(w) > now).at(-1) ?? null;
  const unopened = weeks.find((w) => Number(w.id) === Number(all[13].data)) ?? null;
  const seedWeek = unopened ?? running;
  const seedAt = seedWeek ? reveal(seedWeek) : nextSunday(now);

  const label = (y: number, mo: number) => {
    const n = kst(now);
    return n.getUTCFullYear() * 12 + n.getUTCMonth() - (y * 12 + mo) >= 11 ? `${y}년 ${mo + 1}월` : `${mo + 1}월`;
  };
  const cur = (w: Row): Cur => {
    const q = place(reveal(w));
    return { m: label(q.y, q.mo), w: q.w, n: q.n, t: safe(w.title), p: planet(w), id: Number(w.id), at: reveal(w) };
  };

  // 달마다 일요일 수만큼 칸을 놓아요. 첫 달은 들어온 주부터예요
  const seedPlace = place(seedAt);
  const old = weeks.filter((w) => reveal(w) <= now && w !== unopened);
  const firstAt = old.length ? reveal(old[0]) : seedAt;
  const first = place(Math.min(firstAt, seedAt));
  const mo: SoData["mo"] = [];
  for (let key = seedPlace.key; key >= first.key; key--) {
    const y = Math.floor(key / 12);
    const m = key % 12;
    const n = place(Date.UTC(y, m, 1 + ((7 - new Date(Date.UTC(y, m, 1)).getUTCDay()) % 7), 12)).n;
    const c: Cell[] = [];
    for (let w = key === first.key ? first.w : 1; w <= n; w++) {
      const hit = old.find((x) => place(reveal(x)).key === key && place(reveal(x)).w === w);
      if (hit) {
        const q = inside(Number(hit.id));
        c.push({ w, id: Number(hit.id), t: safe(hit.title), ...(q.my.length || q.fr.length ? { p: planet(hit) } : { no: 1 as const }), ...q });
      } else if (key === seedPlace.key && w === seedPlace.w)
        c.push(seedWeek ? { w, id: Number(seedWeek.id), t: safe(seedWeek.title), seed: planet(seedWeek), ...inside(Number(seedWeek.id)) } : { w, t: "", seed: 14, my: [], fr: [], re: [] });
      else c.push({ w });
    }
    mo.push({ t: label(y, m), c });
  }
  const lastWeek = old.at(-1);
  let last = "";
  let lq = "";
  if (lastWeek)
    mo.forEach((m, i) =>
      m.c.forEach((c, j) => {
        if (c.id !== Number(lastWeek.id) || c.seed != null) return;
        lq = `${i}_${j}`;
        if (c.p != null) last = lq;
      }),
    );

  const seedCell = seedWeek ? inside(Number(seedWeek.id)) : { my: [], fr: [], re: [] };
  const own = seedCell.my[0];
  const phase = unopened ? "ready" : running ? "up" : "wait";
  const next = place(Date.UTC(seedPlace.y, seedPlace.mo + 1, 1 + ((7 - new Date(Date.UTC(seedPlace.y, seedPlace.mo + 1, 1)).getUTCDay()) % 7), 12));
  const rem = all[12].data as Row | null;
  const names = all[16].data as Row | null;
  const stars = Number(all[4].data ?? 0);
  // 스타는 공개될 때 들어와요(SQL의 pay_stars). 그 행성을 처음 열 때 쌓이는 장면이 나와서, 그 전에는 받기 전 숫자를 줘요
  const hold = unopened && own ? 100 : 0;

  const d: SoData = {
    ts: now,
    nick,
    kn: safe(mine.known_name),
    nl: openDay(names?.nickname_at, now),
    kl: openDay(names?.known_name_at, now),
    st: Math.max(0, stars - hold),
    own: list(5).map((o) => fromServer(o.item_id)).filter(Boolean),
    wear: wearOf(mine),
    fl,
    inv: list(7).map((i) => ({ code: String(i.code), d: dayLabel(String(i.expires_at)) })),
    // 처음에는 목요일 밤 8시로 켜 둬요(12/25 금에 정함). 알림을 켠 사람에게만 가요
    no: { rm: rem ? (rem.enabled ? 1 : 0) : 1, d: rem ? Number(rem.weekday) : 4, t: rem ? remindIndex(Number(rem.at_minute)) : 3 },
    mo,
    last,
    lq,
    last_id: last && lastWeek ? String(lastWeek.id) : "",
    phase,
    topic: seedWeek ? safe(seedWeek.title) : "",
    seed: seedWeek ? planet(seedWeek) : 14,
    cur: seedWeek ? cur(seedWeek) : { m: label(seedPlace.y, seedPlace.mo), w: seedPlace.w, n: seedPlace.n, t: "", p: 14, id: 0, at: 0 },
    // 다시 맞출 수 있게, 이번 주 사진은 파일을 그대로 받는 주소로 줘요
    ph: own ? { id: own.id, src: `${own.src}?raw=1`, t: own.t } : null,
    nx: unopened && running ? cur(running) : null,
    gm: { m: label(next.y, next.mo), n: next.n },
    // 정산을 이미 본 달. 못 봤으면 그 달의 마지막 행성을 다 봤을 때 나와요
    ms: list(15).map((r) => {
      const [y, m] = String(r.month).split("-").map(Number);
      return label(y, m - 1);
    }),
    solo: seedCell.fr.length ? 0 : seedCell.my.length ? 1 : 2,
    notices: list(14).map((n) => ({ id: Number(n.id), t: safe(n.title), b: safe(n.body) })),
  };
  return { s: list(2).length ? "home" : "tut", nick, d };
}
