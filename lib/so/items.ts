// 별마당 물건의 이름: 화면에서 쓰는 이름 ↔ 서버에서 쓰는 이름
export const ITEM: Record<string, string> = {
  // 처음부터 모두가 가진 것. 서버에서도 산 적이 없어도 쓸 수 있어요
  hd_scf: "head-star-scarf",
  hd_rib: "head-ribbon",
  hd_flw: "head-flower",
  hd_spt: "head-sprout",
  hd_gl: "head-glasses",
  hd_ber: "head-beret",
  hd_crw: "head-crown",
  // 크리스마스 행성을 다 본 뒤의 선물. 별마당에서는 못 사요
  hd_snt: "head-santa",
  pf_m: "animal-mouse",
  pf_c: "animal-cheese-cat",
  sc_pink: "scarf-pink",
  sc_mint: "scarf-mint",
  sc_peach: "scarf-apricot",
  sc_navy: "scarf-navy",
  fr1: "frame-pink-line",
  fr1b: "frame-sky-line",
  fr3: "frame-tape",
  fr2: "frame-stamp",
  fr5: "frame-flower",
  fr4: "frame-cloud",
  bp: "bubble-pink",
  bm: "bubble-mint",
  bs: "bubble-stitch",
  yd_pot: "yard-flowerpot",
  yd_mbx: "yard-mailbox",
  yd_tnt: "yard-tent",
  // 이달의 선물. 별마당에서는 못 사고 월말 정산에서 받아요
  yd_snm: "yard-snowman",
  yd_blh: "yard-heart-balloon",
};

const BACK = Object.fromEntries(Object.entries(ITEM).map(([a, b]) => [b, a]));
export const fromServer = (id: unknown) => (typeof id === "string" && BACK[id]) || "";

// 입는 자리: 화면의 갈래 → 서버의 갈래
export const KIND: Record<string, string> = { hd: "head", pf: "animal", sc: "scarf", fr: "frame", bb: "bubble", yd: "yard" };
export const RING = ["ws", "wy", "wp", "wm", "wo"];
// 지금 별마당에서 파는 것: 액세서리와 프로필 동물만(12/25 금). 산타 모자는 표에서 팔지 않는 것으로 막아요
export const SOLD = /^(hd|pf)_/;

// 화면은 목도리를 'blue'처럼 뒤만, 테두리와 말풍선의 기본을 '0'으로 적어요
export function wearToServer(k: string, v: string): string | null | undefined {
  if (v === "" || v === "0" || (k === "sc" && v === "blue") || (k === "pf" && v === "k")) return null;
  return ITEM[k === "sc" || k === "pf" ? `${k}_${v}` : v];
}
