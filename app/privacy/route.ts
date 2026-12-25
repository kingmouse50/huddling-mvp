import type { NextRequest } from "next/server";
import { docPage } from "@/lib/so/doc-page";

// 예전 글은 /privacy?v=2026-12-25
export function GET(request: NextRequest) {
  return docPage("privacy", request.nextUrl.searchParams.get("v") ?? "");
}
