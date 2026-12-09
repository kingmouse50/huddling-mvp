"use client";

import { useState, useTransition } from "react";
import { setCommentReaction } from "@/app/actions/comments";
import { STICKERS } from "@/lib/stickers";

// 내 카드에서, 받은 댓글마다 이모티콘 하나를 붙여요.
// 같은 것을 다시 누르면 떼고, 다른 것을 누르면 바꿔요.
export function CommentReactionBar({
  commentId,
  current,
}: {
  commentId: string;
  current: number | null;
}) {
  const [selected, setSelected] = useState<number | null>(current);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function choose(kind: number) {
    const next = selected === kind ? null : kind;
    const before = selected;
    setMessage(null);
    setSelected(next);
    startTransition(async () => {
      try {
        const result = await setCommentReaction(commentId, next);
        if (!result.ok) {
          setSelected(before);
          setMessage(result.message ?? "이모티콘을 붙이지 못했어요.");
        }
      } catch {
        setSelected(before);
        setMessage("이모티콘을 붙이지 못했어요. 잠시 뒤에 다시 해 주세요.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-1">
      <div role="group" aria-label="댓글에 이모티콘 붙이기" className="flex gap-2">
        {STICKERS.map((sticker) => {
          const on = selected === sticker.kind;
          return (
            <button
              key={sticker.kind}
              type="button"
              aria-label={sticker.label}
              aria-pressed={on}
              disabled={pending}
              onClick={() => choose(sticker.kind)}
              className={`h-9 w-9 rounded-full border disabled:opacity-60 ${
                on ? "border-2 border-foreground bg-foreground/10" : "opacity-60"
              }`}
            >
              {sticker.emoji}
            </button>
          );
        })}
      </div>
      {message && (
        <p role="alert" className="text-sm text-red-600">
          {message}
        </p>
      )}
    </div>
  );
}
