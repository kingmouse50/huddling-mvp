"use client";

import { useFormStatus } from "react-dom";

export function AcceptButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded bg-foreground px-3 py-2 text-background disabled:opacity-50"
    >
      {pending ? "친구 맺는 중…" : "친구 맺기"}
    </button>
  );
}
