"use client";

import { useEffect } from "react";

// 목록에서 누른 사람의 카드가 맨 위에 오게 해요. 화면에는 아무것도 그리지 않아요.
export function ScrollToCard({ userId }: { userId: string }) {
  useEffect(() => {
    document
      .getElementById(`card-${userId}`)
      ?.scrollIntoView({ block: "start" });
  }, [userId]);
  return null;
}
