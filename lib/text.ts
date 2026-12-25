// 글자 수 세기: 이모지도 한 글자로 세요.
// 서버의 public.text_length와 같은 규칙이에요. 한쪽을 고치면 다른 쪽도 고쳐요.
export function textLength(text: string): number {
  return Array.from(
    text
      .trim()
      .normalize("NFC")
      // 앞 글자에 붙기만 하는 것: 모양 바꿈표, 피부색, 키캡, 깃발 꼬리표
      .replace(/[\uFE0E\uFE0F\u20E3\u{1F3FB}-\u{1F3FF}\u{E0020}-\u{E007F}]/gu, "")
      // 이어 붙이는 표와 그 뒤의 한 글자 (가족 이모지)
      .replace(/\u200D[\s\S]?/gu, "")
      // 나라 깃발은 글자 둘이 하나예요
      .replace(/[\u{1F1E6}-\u{1F1FF}]{2}/gu, "F"),
  ).length;
}

export const NICKNAME_MAX = 8;
export const KNOWN_NAME_MAX = 4;
export const CAPTION_MAX = 20;
export const COMMENT_MAX = 40;
