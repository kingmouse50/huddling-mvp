"use client";

import { useFormStatus } from "react-dom";

export function AcceptButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="btn btn-primary"
    >
      {pending ? "친구 맺는 중…" : "친구 맺기"}
    </button>
  );
}
