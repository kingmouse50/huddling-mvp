// 검은 선이 아주 조금 흔들리는 움직임(자글거리는 선)을 가볍게 돌려요. 홈, 첫 화면, 초대 화면에 들어가요(build.mjs).
// 시안은 흔들릴 때마다 필터로 선을 처음부터 다시 그려요. 아이폰에서는 그때마다 화면이 0.3초씩 멈췄어요(12/25 금).
// 여기서는 같은 계산을 화면 뒤에서 한 번만 해서 네 장을 두 줄로 이어 두고, 보이는 자리만 옮겨요.
// 화면 뒤에서 그리지 못하는 오래된 휴대폰에서는 선이 가만히 있어요.
window.BOIL = (() => {
  // s 선이 움직이는 폭, f 움직임의 결, g 선 안의 크레파스 결, c 칠의 결(시안의 lna, lnb, lnc, ls와 같은 값)
  const KIND = { a: { s: 2.3, f: 0.02, g: 0.2 }, b: { s: 1.5, f: 0.026, g: 0.16 }, c: { s: 1.5, f: 0.026, g: 0.16, c: 0.06 }, s: { s: 1.3, f: 0.05, g: 0 } };

  // ── 화면 뒤에서 도는 부분
  function work() {
    const tables = new Map();
    // SVG의 feTurbulence와 같은 계산
    function table(seed) {
      if (tables.has(seed)) return tables.get(seed);
      let q = seed;
      const next = () => ((q = 16807 * (q % 127773) - 2836 * ((q / 127773) | 0)) <= 0 && (q += 2147483647), q);
      const L = new Int32Array(514), G = [0, 1, 2, 3].map(() => new Float64Array(1028));
      for (const g of G)
        for (let i = 0; i < 256; i++) {
          const x = ((next() % 512) - 256) / 256, y = ((next() % 512) - 256) / 256, d = Math.hypot(x, y) || 1;
          L[i] = i;
          g[i * 2] = x / d;
          g[i * 2 + 1] = y / d;
        }
      for (let i = 255; i; i--) {
        const k = L[i], j = next() % 256;
        L[i] = L[j];
        L[j] = k;
      }
      for (let i = 0; i < 258; i++) {
        L[256 + i] = L[i];
        for (const g of G) (g[512 + i * 2] = g[i * 2]), (g[513 + i * 2] = g[i * 2 + 1]);
      }
      const o = { L, G };
      tables.set(seed, o);
      return o;
    }
    function noise({ L, G }, k, x, y) {
      x += 4096;
      y += 4096;
      const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = X & 255, b = Y & 255, g = G[k];
      const i = L[a], j = L[(a + 1) & 255], p = L[i + b] * 2, q = L[j + b] * 2, r = L[i + ((b + 1) & 255)] * 2, s = L[j + ((b + 1) & 255)] * 2;
      const e = u * u * (3 - 2 * u), h = v * v * (3 - 2 * v);
      const m = u * g[p] + v * g[p + 1], n = m + e * ((u - 1) * g[q] + v * g[q + 1] - m);
      const c = u * g[r] + (v - 1) * g[r + 1], d = c + e * ((u - 1) * g[s] + (v - 1) * g[s + 1] - c);
      return n + h * (d - n);
    }
    async function draw({ u, m, w, k, cap, bmp }) {
      m ||= await createImageBitmap(await (await fetch(u)).blob());
      // 이은 그림의 한 변이 4096을 넘으면 사파리가 줄여서 그려 선이 어긋나요
      const W = Math.floor(Math.min(m.width, cap || 2048, (2048 * m.width) / m.height)), H = Math.round((m.height * W) / m.width), z = W / w; // z: 화면 1칸에 든 점의 수
      const cv = new OffscreenCanvas(W, H), x = cv.getContext("2d", { willReadFrequently: true });
      x.imageSmoothingQuality = "high";
      x.drawImage(m, 0, 0, W, H);
      m.close();
      const S = x.getImageData(0, 0, W, H).data, N = W * H, R = Math.ceil(k.s * z * 0.5) + 1;
      // 선 둘레만 골라요. 면은 그대로 둬요
      const row = new Uint8Array(N), near = new Uint8Array(N), at = [];
      let some = false;
      for (let y = 0; y < H; y++)
        for (let i = y * W, e = i + W, l = -1e9, f = i; i < e; i++) {
          const o = i * 4;
          if (S[o + 3] > 20 && S[o] + S[o + 1] + S[o + 2] < 313) {
            for (f = Math.max(f, i - R, y * W); f <= i; f++) row[f] = 1;
            l = i;
            some = true;
          } else if (i - l <= R) (row[i] = 1), (f = i + 1);
        }
      if (!some) return null;
      for (let c = 0; c < W; c++)
        for (let y = 0, l = -1e9, f = 0; y < H; y++) {
          if (row[y * W + c]) {
            for (f = Math.max(f, y - R, 0); f <= y; f++) near[f * W + c] = 1;
            l = y;
          } else if (y - l <= R) (near[y * W + c] = 1), (f = y + 1);
        }
      for (let i = 0; i < N; i++) if (near[i] || (k.c && S[i * 4 + 3])) at.push(i);
      const out = new Uint8ClampedArray(S.length), all = bmp ? [] : new OffscreenCanvas(W * 2, H * 2), ax = bmp ? null : all.getContext("2d");
      const d = k.s * z;
      for (let n = 0; n < 4; n++) {
        const tw = table(3 + n * 17), tt = table(41 + n * 9), tc = table(5 + n * 11);
        out.set(S);
        for (const i of at) {
          const px = i % W, py = (i / W) | 0, X = px / z, Y = py / z, o = i * 4;
          let r, g, b, a;
          if (near[i]) {
            // 가장 가까운 점을 그대로 가져와요. 섞으면 크레파스 결이 뭉개져요
            const sx = Math.min(W - 1, Math.max(0, Math.round(px + (d * noise(tw, 0, X * k.f, Y * k.f)) / 2))), sy = Math.min(H - 1, Math.max(0, Math.round(py + (d * noise(tw, 1, X * k.f, Y * k.f)) / 2)));
            const p = (sy * W + sx) * 4;
            a = S[p + 3];
            if (!a) {
              out[o + 3] = 0;
              continue;
            }
            r = S[p];
            g = S[p + 1];
            b = S[p + 2];
            const q_ = Math.min(1, 2.7 - (2.2 * (r + g + b)) / 255);
            if (k.g && q_ > 0) {
              const t = 0.5 + (noise(tt, 0, X * 0.3, Y * 0.22) + noise(tt, 0, X * 0.6, Y * 0.44) / 2) / 2, e = k.g * q_ * Math.min(1, Math.max(0, 3.2 * t - 1.35)) * 255;
              r += 0.56 * e;
              g += 0.7 * e;
              b += 0.9 * e;
            }
          } else (r = S[o]), (g = S[o + 1]), (b = S[o + 2]), (a = S[o + 3]);
          if (k.c) {
            const t = 0.5 + (noise(tc, 0, X * 0.34, Y * 0.2) + noise(tc, 0, X * 0.68, Y * 0.4) / 2) / 2, e = 1 + k.c * Math.min(1, Math.max(0, 2 * t - 0.7));
            r *= e;
            g *= e;
            b *= e;
          }
          out[o] = r;
          out[o + 1] = g;
          out[o + 2] = b;
          out[o + 3] = a;
        }
        const id = new ImageData(out, W, H);
        if (bmp) all.push(await createImageBitmap(id));
        else ax.putImageData(id, (n & 1) * W, (n >> 1) * H);
      }
      return bmp ? all : all.convertToBlob({ type: "image/png" });
    }
    let line = Promise.resolve();
    onmessage = ({ data }) => {
      line = line.then(async () => {
        let r = null;
        try {
          r = await draw(data);
        } catch {}
        postMessage({ id: data.id, r }, Array.isArray(r) ? r : []);
      });
    };
  }

  // ── 화면 쪽
  const made = new Map(), asked = [];
  let wk = null;
  const can = typeof OffscreenCanvas !== "undefined" && typeof Worker !== "undefined" && typeof createImageBitmap !== "undefined";
  function ask(u, w, kind, bmp, e) {
    const key = `${kind}${bmp ? "*" : ""}${w} ${u}`;
    let o = made.get(key);
    if (o) return o;
    made.set(key, (o = {}));
    if (!can) return o;
    if (!wk) {
      wk = new Worker(URL.createObjectURL(new Blob([`(${work})()`], { type: "text/javascript" })));
      wk.onmessage = async ({ data: { id, r } }) => {
        const q = asked[id];
        asked[id] = null;
        if (!r) return;
        if (Array.isArray(r)) return made.get(q.key) === q.o ? void (q.o.b = r) : r.forEach((b) => b.close());
        const v = URL.createObjectURL(r), im = new Image();
        im.src = v;
        try {
          await im.decode();
          q.o.u = v;
          q.o.keep = im; // 풀어 둔 그림을 붙잡고 있어야 바꿔 끼울 때 다시 풀지 않아요
        } catch {}
      };
    }
    const q = { id: asked.push({ key, o }) - 1, w, k: KIND[kind], cap: bmp ? 640 : 0, bmp };
    if (!u.startsWith("data:")) wk.postMessage({ ...q, u: new URL(u, location.href).href });
    else {
      // 코드로 그린 선(SVG)은 화면 뒤에서 읽지 못해요. 여기서 한 번 그려서 넘겨요
      const c = document.createElement("canvas");
      c.width = Math.round(w * 3);
      c.height = Math.round(e.offsetHeight * 3);
      c.getContext("2d").drawImage(e, 0, 0, c.width, c.height);
      createImageBitmap(c).then((m) => wk.postMessage({ ...q, m }, [m]), () => {});
    }
    return o;
  }
  const seen = (e) => (e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true, checkOpacity: true, checkVisibilityCSS: true }) : e.getClientRects().length > 0);
  const pos = (n) => `${n & 1 ? 100 : 0}% ${n & 2 ? 100 : 0}%`;

  // <img>: 그림 자리는 비우고, 네 장을 이은 그림을 바탕에 깔아 보이는 자리만 옮겨요
  const EMPTY = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  function img(e, kind, n) {
    const b = e.bl_, u = e.getAttribute("src");
    if (!u || !seen(e)) return;
    if (u === EMPTY) return void (b && (e.style.backgroundPosition = pos(n)));
    if (b) (e.bl_ = null), (e.style.background = e.style.aspectRatio = ""); // 화면 코드가 다른 그림으로 바꿨어요
    if (!e.complete || !e.naturalWidth || !e.offsetWidth) return;
    const w = e.offsetWidth;
    if (Math.abs((w * e.naturalHeight) / e.naturalWidth - e.offsetHeight) > 1.5) return; // 늘려 쓰는 그림은 그대로 둬요
    const o = ask(u, w, kind, false, e);
    if (!o.u) return;
    e.bl_ = o;
    e.style.aspectRatio = `${e.naturalWidth}/${e.naturalHeight}`;
    e.style.background = `url(${o.u}) ${pos(n)}/200% 200% no-repeat`;
    e.src = EMPTY;
  }
  // 바탕에 깐 그림(카드)
  function bg(e, kind, n) {
    if (!seen(e)) return;
    if (e.bl_) return void (e.style.backgroundPosition = pos(n));
    const m = /url\(["']?(blob:[^"')]+)/.exec(e.style.background || e.style.backgroundImage);
    const o = m && e.offsetWidth && ask(m[1], e.offsetWidth, kind);
    if (!o?.u) return;
    e.bl_ = o;
    e.style.background = `url(${o.u}) ${pos(n)}/200% 200% no-repeat`;
  }
  // SVG 안의 <image>: 작은 창을 하나 만들고 그 안에서 옮겨요
  function svg(e, kind, n) {
    const im = e.bi_ || (e.bi_ = e.querySelector("image")), [w, h] = e.bw_ || (e.bw_ = [+im.getAttribute("width"), +im.getAttribute("height")]);
    const at = () => (im.setAttribute("x", n & 1 ? -w : 0), im.setAttribute("y", n & 2 ? -h : 0));
    if (e.bl_) return at();
    const vb = e.viewBox.baseVal, px = Math.round((e.getBoundingClientRect().width / vb.width) * w);
    const o = px && ask(im.getAttribute("href"), px, kind);
    if (!o?.u) return;
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    for (const [k, v] of Object.entries({ x: im.getAttribute("x") || 0, y: im.getAttribute("y") || 0, width: w, height: h, viewBox: `0 0 ${w} ${h}` })) s.setAttribute(k, v);
    s.style.overflow = "hidden";
    im.replaceWith(s);
    s.append(im);
    at();
    im.setAttribute("width", w * 2);
    im.setAttribute("height", h * 2);
    im.setAttribute("preserveAspectRatio", "none");
    im.setAttribute("href", o.u);
    e.bl_ = o;
  }
  // 캔버스에 그리는 행성: 부품 그림마다 지금 차례의 것을 돌려줘요. 행성을 그리는 동안(on)만이에요
  const api = {
    on: false,
    n: 0,
    img,
    bg,
    svg,
    part(i, w) {
      if (!api.on || !i.getAttribute) return null;
      const u = i.getAttribute("src");
      return (u && ask(u, w, "b", true).b?.[api.n % 4]) || null;
    },
    // 행성이 사라지면 자리를 비워요
    free() {
      for (const [k, o] of made)
        if (k[1] === "*") {
          made.delete(k);
          o.b?.forEach((b) => b.close());
        }
    },
  };
  return api;
})();
