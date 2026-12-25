import type { NextRequest } from "next/server";
import { openApp } from "@/lib/so/page";

export function GET(request: NextRequest) {
  return openApp({ failed: request.nextUrl.searchParams.has("e"), land: true });
}
