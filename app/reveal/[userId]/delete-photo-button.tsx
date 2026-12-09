"use client";

import { useState, useTransition } from "react";
import { deletePhoto } from "@/app/actions/photos";

// 내 카드에서만 보여요. 지우기는 공개 뒤에도 돼요(decisions 10).
export function DeletePhotoButton({ id }: { id: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function remove() {
    if (!window.confirm("이 사진을 지울까요? 친구 화면에서도 사라지고, 되돌릴 수 없어요.")) {
      return;
    }
    setMessage(null);
    startTransition(async () => {
      try {
        const result = await deletePhoto(id);
        if (!result.ok) {
          setMessage(result.message ?? "지우지 못했어요. 잠시 뒤에 다시 해 주세요.");
        }
      } catch {
        setMessage("지우지 못했어요. 잠시 뒤에 다시 해 주세요.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={remove}
        className="self-start rounded border px-3 py-2 text-sm text-red-600 disabled:opacity-50"
      >
        {pending ? "지우는 중…" : "지우기"}
      </button>
      {message && (
        <p role="alert" className="text-sm text-red-600">
          {message}
        </p>
      )}
    </div>
  );
}
