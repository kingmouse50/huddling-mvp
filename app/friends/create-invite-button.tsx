"use client";

import { useFormStatus } from "react-dom";

export function CreateInviteButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded bg-foreground px-3 py-2 text-background disabled:opacity-50"
    >
      {pending ? "만드는 중…" : "초대 링크 만들기"}
    </button>
  );
}
