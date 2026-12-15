"use client";

import { useState, useTransition } from "react";
import { addComment, deleteComment } from "@/app/actions/comments";
import { showToast } from "@/app/toast";

const BODY_MAX = 40;

// 친구 사진 아래의 한 줄 댓글. 올린 사람만 봐요.
// 사진 한 장에 하나만 남길 수 있고, 고치기는 없어요(지우고 다시 써요).
export function CommentBox({
  photoId,
  mine,
  reaction,
}: {
  photoId: string;
  mine: string | null;
  // 올린 사람이 내 댓글에 붙인 이모티콘(없으면 null)
  reaction: string | null;
}) {
  const [draft, setDraft] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function run(work: () => Promise<{ ok: boolean; message?: string }>, done?: () => void) {
    setMessage(null);
    startTransition(async () => {
      try {
        const result = await work();
        if (!result.ok) {
          setMessage(result.message ?? "하지 못했어요. 잠시 뒤에 다시 해 주세요.");
          return;
        }
        done?.();
      } catch {
        setMessage("하지 못했어요. 잠시 뒤에 다시 해 주세요.");
      }
    });
  }

  if (mine !== null) {
    return (
      <div className="inset flex flex-col gap-1">
        <p className="text-sm text-sub">내가 남긴 댓글 (올린 사람만 봐요)</p>
        <p>{mine}</p>
        {reaction && (
          <p className="text-sm">
            <span className="text-sub">올린 사람의 반응</span>{" "}
            <span className="text-lg">{reaction}</span>
          </p>
        )}
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => deleteComment(photoId), () => showToast("댓글을 지웠어요."))}
          className="btn btn-secondary btn-sm self-start"
        >
          {pending ? "지우는 중…" : "댓글 지우기"}
        </button>
        {message && (
          <p role="alert" className="text-sm text-danger">
            {message}
          </p>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!draft.trim()) return;
        run(() => addComment(photoId, draft), () => {
          setDraft("");
          showToast("댓글을 남겼어요.");
        });
      }}
      className="flex flex-col gap-1"
    >
      <label className="flex flex-col gap-1">
        <span className="flex justify-between text-sm">
          <span>한 줄 댓글 (올린 사람만 봐요)</span>
          <span className="text-sub">
            {draft.length}/{BODY_MAX}
          </span>
        </span>
        <span className="flex gap-2">
          <input
            type="text"
            value={draft}
            maxLength={BODY_MAX}
            disabled={pending}
            onChange={(event) => setDraft(event.target.value)}
            className="field min-w-0 flex-1"
          />
          <button
            type="submit"
            disabled={pending || !draft.trim()}
            className="btn btn-secondary shrink-0"
          >
            {pending ? "남기는 중…" : "남기기"}
          </button>
        </span>
      </label>
      {message && (
        <p role="alert" className="text-sm text-danger">
          {message}
        </p>
      )}
    </form>
  );
}
