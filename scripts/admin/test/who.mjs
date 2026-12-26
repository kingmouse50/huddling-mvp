// 시험용 로그인 쿠키. 흉내 낸 Supabase(fake.mjs)에서만 통해요
export const APP = process.env.AD_APP || "http://localhost:3417", FAKE = `http://127.0.0.1:${process.env.FAKE_PORT || 54399}`;
export const U = (n) => `00000000-0000-0000-0000-0000000001${String(n).padStart(2, "0")}`, P = (n) => `aaaaaaaa-0000-0000-0000-0000000001${String(n).padStart(2, "0")}`, C = (n) => `cccccccc-0000-0000-0000-0000000001${String(n).padStart(2, "0")}`;
const b = (o) => Buffer.from(typeof o === "string" ? o : JSON.stringify(o)).toString("base64url");
export const cookie = (n) => {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const access_token = `${b({ alg: "HS256", typ: "JWT" })}.${b({ sub: U(n), role: "authenticated", aud: "authenticated", exp, iat: exp - 3600 })}.${b("x")}`;
  return ["sb-127-auth-token", "base64-" + b({ access_token, refresh_token: "r", token_type: "bearer", expires_in: 3600, expires_at: exp, user: { id: U(n) } })];
};
export const peek = (sql) => fetch(FAKE + "/peek", { method: "POST", body: sql }).then((r) => r.json());
export const call = (n, path, { method = "GET", k, v, head = {} } = {}) => fetch(APP + path, { method, redirect: "manual", headers: { ...(n == null ? {} : { cookie: cookie(n).join("=") }), ...(k ? { "content-type": "application/json", "sec-fetch-site": "same-origin" } : {}), ...head }, body: k ? JSON.stringify({ k, v }) : undefined });
