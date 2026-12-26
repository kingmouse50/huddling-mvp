// 마지막 장면: 언덕 위의 키토와 양옆의 마스, 키티. 키토는 pose대로 움직이고, 친구들은 키토를 따라 손을 흔들어요
// rest는 인형 사이에 쉬는 틈이에요. 하나씩 나눠 세워서 화면이 멈추지 않게 해요
const friends = async (host, rest) => {
  const mk = (c, who) => {
    const h = Object.assign(document.createElement("div"), { className: `kt fr3 ${c}` });
    h.setAttribute("aria-hidden", "true");
    host.before(h);
    return doll(h, who);
  };
  await rest();
  const K = doll(host);
  await rest();
  const M = mk("km", "mouse");
  await rest();
  const C = mk("kc", "cheese");
  const base = { sx: 1, sy: 1, blink: 1, lL: 1, lR: 1 };
  // 두 자세 사이를 이어요
  const blend = (a, b, u) => {
    const o = { ...b };
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (typeof (a[k] ?? b[k]) === "number") o[k] = (a[k] ?? base[k] ?? 0) * (1 - u) + (b[k] ?? base[k] ?? 0) * u;
    return o;
  };
  // 왼쪽에 선 마스는 바깥쪽 손을 흔들어요
  const flip = (q) => ({ ...q, aL: q.aR, bL: q.bR, lL: q.lR, aR: q.aL, bR: q.bL, lR: q.lL, eL: -(q.eR || 0), eR: -(q.eL || 0), hr: -(q.hr || 0), x: -(q.x || 0) });
  // 처음에는 키토가 땅에 닿는 순간 마스, 조금 뒤 키티. 그다음부터는 키토가 손을 흔들 때 한 친구씩 번갈아 따라 해요
  const turn = H + GAP, n0 = 0.5 + J, first = { m: 1.72, c: 2.12 };
  const when = (t, f, odd) => {
    if (t < n0 + turn + 0.55) return t - f;
    const i = Math.floor((t - n0 - 0.55) / turn), j = i % 2 === odd ? i : i - 1;
    return j < 1 ? t - f : t - (n0 + j * turn + 0.55);
  };
  const friend = (t, u, o, mirror) => {
    const z = idle(t + o);
    if (u < 0 || u >= H) return z;
    const h = mirror ? flip(hi(u / SL)) : hi(u / SL), m = Math.min(1, u / 0.25, (H - u) / 0.25);
    return m < 1 ? blend(z, h, m) : h;
  };
  const at = (t) => {
    K?.set(pose(t));
    M?.set(friend(t, when(t, first.m, 1), 1.1, 1));
    C?.set(friend(t, when(t, first.c, 0), 2.3));
  };
  let on = 0, t = 0, last = 0;
  const f = (n) => {
    if (!on) return;
    t += Math.min(0.05, (n - last) / 1000);
    last = n;
    at(t);
    requestAnimationFrame(f);
  };
  at(0);
  return { at, run(v) { if (v === on) return; on = v; if (v) { last = performance.now(); requestAnimationFrame(f); } } };
};
