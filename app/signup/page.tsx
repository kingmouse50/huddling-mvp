import type { Metadata } from "next";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "가입 · 한 주에 한 주제" };

export default function SignupPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">가입</h1>
      <SignupForm />
    </main>
  );
}
