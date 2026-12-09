// 로그인·가입 뒤에 돌아갈 주소. 초대 화면(/invite/코드)만 받아요.
// 바깥 사이트 주소가 끼어들지 못하게 모양을 정해 둬요.
const INVITE_PATH = /^\/invite\/[A-Za-z0-9]{1,40}$/;

export function safeNext(value: unknown): string | null {
  const text = Array.isArray(value) ? value[0] : value;
  return typeof text === "string" && INVITE_PATH.test(text) ? text : null;
}

export function isInviteCode(value: string) {
  return /^[A-Za-z0-9]{1,40}$/.test(value);
}
