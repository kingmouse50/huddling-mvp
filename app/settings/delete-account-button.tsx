"use client";

import { useState, useTransition } from "react";
import { deleteAccount } from "@/app/actions/account";

export function DeleteAccountButton() {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function leave() {
    const sure = window.confirm(
      "정말 탈퇴할까요?\n내 사진과 글, 친구 관계, 남긴 스티커와 댓글이 모두 지워져요. 되돌릴 수 없어요.",
    );
    if (!sure) return;
    setMessage(null);
    startTransition(async () => {
      const result = await deleteAccount();
      // 성공하면 첫 화면으로 넘어가서 여기까지 오지 않아요.
      if (result && !result.ok) {
        setMessage(result.message ?? "탈퇴하지 못했어요.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={leave}
        className="self-start rounded border px-3 py-2 text-red-600 disabled:opacity-50"
      >
        {pending ? "지우는 중…" : "탈퇴하기"}
      </button>
      {message && (
        <p role="alert" className="text-sm text-red-600">
          {message}
        </p>
      )}
    </div>
  );
}
