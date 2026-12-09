"use client";

import { useRef, useState, useTransition } from "react";
import { uploadPhoto } from "@/app/actions/photos";

const CAPTION_MAX = 40;
const LONG_SIDE = 1600;
const FILE_MAX_BYTES = 3 * 1024 * 1024;

// 올리기 전에 브라우저에서 긴 쪽 1600px JPEG로 줄여요(decisions 9).
// 이때 사진 속 위치 정보 같은 덧붙은 정보도 빠져요.
async function toSmallJpeg(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const scale = Math.min(1, LONG_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("canvas");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    for (const quality of [0.82, 0.7, 0.55]) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality),
      );
      if (blob && blob.size <= FILE_MAX_BYTES) return blob;
    }
    throw new Error("too-large");
  } finally {
    bitmap.close();
  }
}

type Item = { key: string; file: File; preview: string; caption: string };

// remaining: 이번 주에 더 올릴 수 있는 장수(3장 - 이미 올린 장수)
export function UploadForm({ remaining }: { remaining: number }) {
  const [items, setItems] = useState<Item[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);

  const canSubmit =
    items.length > 0 &&
    items.every((item) => item.caption.trim().length > 0) &&
    !pending;

  function choose(event: React.ChangeEvent<HTMLInputElement>) {
    const chosen = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (chosen.length === 0) return;

    const room = Math.max(0, remaining - items.length);
    setMessage(
      chosen.length > room
        ? `이번 주에 ${remaining}장 더 올릴 수 있어요. 앞에서부터 ${room}장만 담았어요.`
        : null,
    );
    const added = chosen.slice(0, room).map((file) => ({
      key: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
      caption: "",
    }));
    setItems((current) => [...current, ...added]);
  }

  function setCaption(key: string, caption: string) {
    setItems((current) =>
      current.map((item) => (item.key === key ? { ...item, caption } : item)),
    );
  }

  function drop(key: string) {
    setItems((current) => {
      const target = current.find((item) => item.key === key);
      if (target) URL.revokeObjectURL(target.preview);
      return current.filter((item) => item.key !== key);
    });
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    setMessage(null);
    const queue = items;

    startTransition(async () => {
      // 한 장씩 차례로 올려요. 올라간 사진은 고른 목록에서 빠져요.
      for (const item of queue) {
        let jpeg: Blob;
        try {
          jpeg = await toSmallJpeg(item.file);
        } catch {
          setMessage(
            "열 수 없는 사진이 있어요. 그 사진을 빼고 다시 해 주세요. (아이폰 사진은 아이폰에서 올려 주세요.)",
          );
          return;
        }

        const formData = new FormData();
        formData.set(
          "photo",
          new File([jpeg], "photo.jpg", { type: "image/jpeg" }),
        );
        formData.set("caption", item.caption.trim());

        try {
          const result = await uploadPhoto(formData);
          if (!result.ok) {
            setMessage(
              result.message ?? "올리지 못했어요. 잠시 뒤에 다시 해 주세요.",
            );
            return;
          }
        } catch {
          setMessage("올리지 못했어요. 잠시 뒤에 다시 해 주세요.");
          return;
        }
        drop(item.key);
      }
    });
  }

  const room = remaining - items.length;

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      {room > 0 && (
        <label className="flex flex-col gap-1">
          <span className="text-sm">
            사진 고르기 (한 번에 여러 장 고를 수 있어요)
          </span>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            multiple
            disabled={pending}
            onChange={choose}
            className="rounded border px-3 py-2 text-sm"
          />
        </label>
      )}

      {items.length > 0 && (
        <ul className="flex flex-col gap-3">
          {items.map((item, index) => (
            <li key={item.key} className="flex flex-col gap-2 rounded border p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.preview}
                alt={`고른 사진 ${index + 1}`}
                className="max-h-48 w-full rounded object-contain"
              />
              <label className="flex flex-col gap-1">
                <span className="flex justify-between text-sm">
                  <span>한 줄 글 (꼭 써요)</span>
                  <span className="opacity-60">
                    {item.caption.length}/{CAPTION_MAX}
                  </span>
                </span>
                <input
                  type="text"
                  value={item.caption}
                  maxLength={CAPTION_MAX}
                  disabled={pending}
                  onChange={(event) => setCaption(item.key, event.target.value)}
                  className="rounded border px-3 py-2"
                />
              </label>
              <button
                type="button"
                disabled={pending}
                onClick={() => drop(item.key)}
                className="self-start text-sm underline disabled:opacity-50"
              >
                이 사진 빼기
              </button>
            </li>
          ))}
        </ul>
      )}

      {message && (
        <p role="alert" className="text-sm text-red-600">
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={!canSubmit}
        className="rounded bg-foreground px-3 py-2 text-background disabled:opacity-50"
      >
        {pending
          ? "올리는 중…"
          : items.length > 1
            ? `${items.length}장 올려 두기`
            : "올려 두기"}
      </button>
    </form>
  );
}
