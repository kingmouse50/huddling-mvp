"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signup } from "@/app/actions/auth";

export function SignupForm({ next }: { next?: string | null }) {
  const [state, action, pending] = useActionState(signup, undefined);

  return (
    <form action={action} className="flex flex-col gap-3">
      {next && <input type="hidden" name="next" value={next} />}
      <label className="flex flex-col gap-1">
        <span className="text-sm">이메일</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={state?.fields?.email}
          className="rounded border px-3 py-2"
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm">비밀번호 (6자 이상)</span>
        <input
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          className="rounded border px-3 py-2"
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm">닉네임 (12자까지)</span>
        <input
          name="nickname"
          type="text"
          required
          maxLength={12}
          defaultValue={state?.fields?.nickname}
          className="rounded border px-3 py-2"
        />
      </label>

      {state?.message && (
        <p role="alert" className="text-sm text-red-600">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded bg-foreground px-3 py-2 text-background disabled:opacity-50"
      >
        {pending ? "가입하는 중…" : "가입하기"}
      </button>
      <Link
        href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
        className="text-sm underline"
      >
        이미 가입했어요 → 로그인
      </Link>
    </form>
  );
}
