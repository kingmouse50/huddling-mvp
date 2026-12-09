"use client";

import { useState, useTransition } from "react";
import { removeFriend } from "@/app/actions/friends";

export function UnfriendButton({ id, nickname }: { id: string; nickname: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function unfriend() {
    const sure = window.confirm(
      `${nickname} 님과 친구를 끊을까요?\n서로의 사진과 스티커를 볼 수 없게 돼요. 상대에게 알리지 않아요.`,
    );
    if (!sure) return;
    setMessage(null);
    startTransition(async () => {
      try {
        const result = await removeFriend(id);
        if (!result.ok) setMessage(result.message ?? "끊지 못했어요.");
      } catch {
        setMessage("끊지 못했어요. 잠시 뒤에 다시 해 주세요.");
      }
    });
  }

  return (
    <span className="flex shrink-0 flex-col items-end gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={unfriend}
        className="rounded border px-3 py-1 text-sm disabled:opacity-50"
      >
        {pending ? "끊는 중…" : "끊기"}
      </button>
      {message && (
        <span role="alert" className="text-sm text-red-600">
          {message}
        </span>
      )}
    </span>
  );
}
