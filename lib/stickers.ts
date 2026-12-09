// 스티커 5종(decisions 14). 그림은 화면 쪽에 둬요.
// 지금은 기본 이모지예요 [가정]. 나중에 직접 그린 그림으로 바꿀 수 있어요.
export const STICKERS = [
  { kind: 1, emoji: "❤️", label: "좋아요" },
  { kind: 2, emoji: "😂", label: "웃겨요" },
  { kind: 3, emoji: "👍", label: "최고예요" },
  { kind: 4, emoji: "😮", label: "놀라워요" },
  { kind: 5, emoji: "🥹", label: "뭉클해요" },
] as const;

export function stickerOf(kind: number) {
  return STICKERS.find((sticker) => sticker.kind === kind);
}
