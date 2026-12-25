import { NextResponse, type NextRequest } from "next/server";

export const no = (e: string, status = 200) =>
  NextResponse.json({ ok: false, e }, { status, headers: { "cache-control": "no-store" } });
export const yes = (more: Record<string, unknown> = {}) =>
  NextResponse.json({ ok: true, ...more }, { headers: { "cache-control": "no-store" } });

// 우리 화면에서 보낸 것만 받아요. 다른 사이트가 로그인한 사람 몰래 보내는 것을 막아요
export function sameSite(request: NextRequest) {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === (request.headers.get("x-forwarded-host") ?? request.headers.get("host"));
  } catch {
    return false;
  }
}

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
