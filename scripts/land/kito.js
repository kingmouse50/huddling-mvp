// 마지막 장면의 키토: 앱의 키토 인형(P3.kit)을 그대로 세우고, 몸짓 계산식만 옮겨 왔어요(public/so/tut.html의 GEST).
// 들어오면 만세 점프 → 손 흔들기, 그다음부터는 숨 쉬다가 손을 흔들어요
const S = Math.sin, PI2 = Math.PI * 2;
const EZ = { o: (t) => 1 - (1 - t) ** 3, io: (t) => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2), s: (t) => .5 - .5 * Math.cos(Math.PI * t), qi: (t) => t * t, l: (t) => t, sb: (t) => (t < .72 ? 1.07 * (.5 - .5 * Math.cos(Math.PI * t / .72)) : 1.07 - .07 * (.5 - .5 * Math.cos(Math.PI * (t - .72) / .28))) };
const kf = (t, ...K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const a = K[i - 1], b = K[i]; return a[1] + (b[1] - a[1]) * EZ[b[2] || "s"]((t - a[0]) / (b[0] - a[0])); } return K[K.length - 1][1]; };
const wob = (t, t0, a, f = 3.2, d = 4.6) => (t < t0 ? 0 : a * Math.exp(-d * (t - t0)) * S(PI2 * f * (t - t0)));
const blinkAt = (t, ...at) => { for (const a of at) { const d = Math.abs(t - a); if (d < .075) return Math.max(.08, d / .075); } return 1; };
const PO = { rest: [0, 0, 1], up: [64, 62, 1.24], wo: [64, 34, 1.22], wi: [74, 84, 1.22] };
const mix = (A, B, u) => [0, 1, 2].map((i) => A[i] + (B[i] - A[i]) * u), arms = (L, R) => ({ aL: L[0], bL: L[1], lL: L[2], aR: R[0], bR: R[1], lR: R[2] });
const idle = (t) => ({ sy: 1 + .012 * S(PI2 * t / 2.6), sx: 1 - .007 * S(PI2 * t / 2.6), hy: -.8 * S(PI2 * t / 2.6), hr: 1.6 * S(PI2 * t / 5.2), aL: 2.4 * S(PI2 * t / 2.6), aR: 2.4 * S(PI2 * t / 2.6), blink: blinkAt(t % 5.2, 1.3, 3.7, 3.95), eR: wob(t % 5.2, 2.1, 9, 2.6, 3.6), f: wob(t % 5.2, 2.2, -8, 2.4, 3.4), tl: 3 * S(PI2 * t / 2.6), wag: 3 * S(PI2 * t / 2.6) });
const hi = (t) => {
  const u = kf(t, [0, 0], [.36, 1, "sb"], [2.1, 1], [2.68, 0, "io"]), w = t > .28 && t < 2.1 ? S(PI2 * (t - .28) / .52) : 0, w2 = t > .36 && t < 2.18 ? S(PI2 * (t - .36) / .52) : 0, A = mix(PO.wo, PO.wi, .5 + .5 * w);
  A[1] = PO.wo[1] + (PO.wi[1] - PO.wo[1]) * (.5 + .5 * w2);
  return { ...arms(PO.rest, mix(PO.rest, A, u)), hr: -6 * u + 1.4 * w * u, x: -1.5 * u, eR: -5 * u + wob(t, .25, 8) + 3 * w * u, eL: -3 * u - 2.5 * w * u, f: wob(t, .3, -10) - 4 * w * u, mouth: u > .5 ? "open" : "w", tl: 4 * u - 3 * w * u, blink: blinkAt(t, 2.3), sy: 1 + .015 * w * w * u, wag: 8 * S(PI2 * t / .44) * u };
};
const jump = (t) => {
  const g = .34, L = g + .52, air = t > g && t < L, y = air ? -96 * ((t - g) / .52) * (1 - (t - g) / .52) : 0, vy = air ? (t - g) / .52 * 2 - 1 : 0;
  const sq = kf(t, [0, 0], [.26, 1, "o"], [g, -.6, "qi"], [g + .14, -.75], [L - .08, -.1], [L, .15, "l"], [L + .09, 1.05, "o"], [L + .3, -.18, "s"], [L + .46, .05], [L + .6, 0]);
  const A = mix(PO.rest, PO.up, kf(t, [0, 0], [.24, -.1], [g + .12, 1.03, "o"], [L - .05, 1], [L + .16, .78], [L + .62, 0, "io"]));
  A[1] = PO.up[1] * kf(t, [0, 0], [.28, -.12], [g + .17, 1.06, "o"], [L - .02, 1], [L + .2, .8], [L + .68, 0, "io"]);
  const pre = t < g + .03 ? kf(t, [0, 0], [.26, 9], [g, 6], [g + .03, 0]) : 0, e = (air ? 7 * -vy : 0) - pre + wob(t, L, -15, 2.9, 4.4), k = air ? 4 * S(Math.PI * (t - g) / .52) : 0;
  return { y, sy: 1 - .13 * sq, sx: 1 + .09 * sq, ...arms(A, A), hy: kf(t, [0, 0], [.26, 4], [g + .12, -3], [L, -1], [L + .1, 5, "o"], [L + .34, -1], [L + .5, 0]), eL: e, eR: -e, f: (air ? 10 * vy : 0) + wob(t, L, -16, 2.5, 3.6), fL: k, fR: k, tl: (air ? -10 * vy : 0) + wob(t, L, 12, 2.4, 3.6), wag: (air ? 9 * vy : 0) + wob(t, L, 12, 2.6, 3), mouth: t > .3 && t < L + .75 ? "open" : "w", blink: t > .2 && t < .3 ? .5 : 1 };
};
// 앱과 같은 느긋함: 몸짓을 1.3배로 늘려요
const SL = 1.3, J = 2.1 * SL, H = 2.75 * SL, GAP = 3.6;
const pose = (t) => {
  if (t < .5) return idle(0);
  t -= .5;
  if (t < J) return jump(t / SL);
  t = (t - J) % (H + GAP);
  return t < H ? hi(t / SL) : idle(t - H);
};
const stand = (host) => {
  const P = window.P3 || parent.P3, parts = window.KPT || parent.KPT;
  if (!P?.kit || !parts) return null;
  const K = P.kit(window)(host, parts);
  let on = 0, t = 0, last = 0;
  const f = (n) => { if (!on) return; t += Math.min(.05, (n - last) / 1000); last = n; K.set(pose(t)); requestAnimationFrame(f); };
  K.set(idle(0));
  return { K, at: (x) => K.set(pose(x)), run(v) { if (v === on) return; on = v; if (v) { last = performance.now(); requestAnimationFrame(f); } } };
};
