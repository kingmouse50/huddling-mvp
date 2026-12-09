"use client";

import { useRef, useState, useTransition } from "react";
import { deletePhoto, replacePhoto, updateCaption } from "@/app/actions/photos";
import { toSmallJpeg } from "@/lib/client/resize";

const CAPTION_MAX = 40;

// "이번 주 내 사진"의 한 장. 이번 주는 아직 공개 전이라 다 고칠 수 있어요.
export function MyPhoto({ id, caption }: { id: string; caption: string }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(caption);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);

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

  function saveCaption(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.trim()) return;
    run(() => updateCaption(id, draft), () => setEditing(false));
  }

  function chooseNewPhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    run(async () => {
      let jpeg: Blob;
      try {
        jpeg = await toSmallJpeg(file);
      } catch {
        return { ok: false, message: "이 사진은 열 수 없어요. 다른 사진으로 해 주세요." };
      }
      const formData = new FormData();
      formData.set("photo", new File([jpeg], "photo.jpg", { type: "image/jpeg" }));
      return replacePhoto(id, formData);
    });
  }

  function remove() {
    if (!window.confirm("이 사진을 지울까요? 지우면 되돌릴 수 없어요.")) return;
    run(() => deletePhoto(id));
  }

  return (
    <li className="flex flex-col gap-2 rounded border p-3">
      {/* 사진 주소는 볼 수 있는 사람에게만 열려요(app/photo/[id]). */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/photo/${id}`} alt={caption} className="w-full rounded" />

      {editing ? (
        <form onSubmit={saveCaption} className="flex flex-col gap-2">
          <label className="flex flex-col gap-1">
            <span className="flex justify-between text-sm">
              <span>한 줄 글</span>
              <span className="opacity-60">
                {draft.length}/{CAPTION_MAX}
              </span>
            </span>
            <input
              type="text"
              value={draft}
              maxLength={CAPTION_MAX}
              disabled={pending}
              onChange={(event) => setDraft(event.target.value)}
              className="rounded border px-3 py-2"
            />
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={pending || !draft.trim()}
              className="rounded bg-foreground px-3 py-2 text-sm text-background disabled:opacity-50"
            >
              {pending ? "저장하는 중…" : "저장"}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                setDraft(caption);
                setEditing(false);
                setMessage(null);
              }}
              className="rounded border px-3 py-2 text-sm disabled:opacity-50"
            >
              그만두기
            </button>
          </div>
        </form>
      ) : (
        <>
          <p>{caption}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                setDraft(caption);
                setEditing(true);
              }}
              className="rounded border px-3 py-2 text-sm disabled:opacity-50"
            >
              글 고치기
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => fileInput.current?.click()}
              className="rounded border px-3 py-2 text-sm disabled:opacity-50"
            >
              사진 바꾸기
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={remove}
              className="rounded border px-3 py-2 text-sm text-red-600 disabled:opacity-50"
            >
              지우기
            </button>
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              onChange={chooseNewPhoto}
              className="hidden"
              aria-label="바꿀 사진 고르기"
            />
          </div>
          {pending && <p className="text-sm opacity-70">하는 중…</p>}
        </>
      )}

      {message && (
        <p role="alert" className="text-sm text-red-600">
          {message}
        </p>
      )}
    </li>
  );
}
