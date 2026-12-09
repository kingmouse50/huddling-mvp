"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/next-path";

export type AuthFormState = {
  message?: string;
  fields?: { email?: string; nickname?: string };
} | undefined;

const NICKNAME_MAX = 12;
const PASSWORD_MIN = 6;

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

// 가입: 계정을 만들고, 같은 때에 닉네임을 저장해요(DB 트리거가 profiles 줄을 만들어요).
export async function signup(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = text(formData, "email");
  const password = typeof formData.get("password") === "string"
    ? (formData.get("password") as string)
    : "";
  const nickname = text(formData, "nickname");
  const fields = { email, nickname };

  if (!email || !password || !nickname) {
    return { message: "빈 칸을 모두 채워 주세요.", fields };
  }
  if (nickname.length > NICKNAME_MAX) {
    return { message: `닉네임은 ${NICKNAME_MAX}자까지예요.`, fields };
  }
  if (password.length < PASSWORD_MIN) {
    return { message: `비밀번호는 ${PASSWORD_MIN}자 이상이어야 해요.`, fields };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { nickname } },
  });

  if (error) {
    switch (error.code) {
      case "user_already_exists":
      case "email_exists":
        return { message: "이미 가입한 이메일이에요. 로그인해 주세요.", fields };
      case "weak_password":
        return { message: `비밀번호는 ${PASSWORD_MIN}자 이상이어야 해요.`, fields };
      case "email_address_invalid":
      case "validation_failed":
        return { message: "이메일 주소를 다시 확인해 주세요.", fields };
      default:
        return { message: "가입하지 못했어요. 잠시 뒤에 다시 해 주세요.", fields };
    }
  }

  // 메일 확인을 꺼 두지 않으면 가입 직후 로그인 상태가 되지 않아요(decisions 1-1).
  if (!data.session) {
    return {
      message:
        "가입은 됐지만 바로 로그인되지 않았어요. Supabase의 메일 확인(Confirm email)이 꺼져 있는지 확인해 주세요.",
      fields,
    };
  }

  // 초대 링크로 왔으면 그 화면으로, 아니면 홈으로 가요.
  redirect(safeNext(formData.get("next")) ?? "/home");
}

export async function login(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = text(formData, "email");
  const password = typeof formData.get("password") === "string"
    ? (formData.get("password") as string)
    : "";
  const fields = { email };

  if (!email || !password) {
    return { message: "이메일과 비밀번호를 넣어 주세요.", fields };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    if (error.code === "invalid_credentials") {
      return { message: "이메일이나 비밀번호가 맞지 않아요.", fields };
    }
    return { message: "로그인하지 못했어요. 잠시 뒤에 다시 해 주세요.", fields };
  }

  // 초대 링크로 왔으면 그 화면으로, 아니면 홈으로 가요.
  redirect(safeNext(formData.get("next")) ?? "/home");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
