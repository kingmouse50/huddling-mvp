"use client";

import { useState } from "react";
import { showToast } from "@/app/toast";

export function CopyLinkButton({ link }: { link: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setState("copied");
      showToast("복사했어요. 친구에게 보내 주세요.");
    } catch {
      // 복사가 막힌 브라우저에서는 위 칸의 주소를 직접 복사하면 돼요.
      setState("failed");
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        onClick={copy}
        className="btn btn-secondary"
      >
        링크 복사
      </button>
      <p role="status" className="min-h-5 text-sm text-sub">
        {state === "failed" && "복사하지 못했어요. 위 주소를 직접 복사해 주세요."}
      </p>
    </div>
  );
}
