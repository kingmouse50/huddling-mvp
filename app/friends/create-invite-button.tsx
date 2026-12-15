"use client";

import { useFormStatus } from "react-dom";

export function CreateInviteButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="btn btn-primary"
    >
      {pending ? "만드는 중…" : "초대 링크 만들기"}
    </button>
  );
}
