import type { Metadata } from "next";
import { PersonCard, type CardPhoto } from "@/app/reveal/[userId]/person-card";

export const metadata: Metadata = { title: "카드 미리 보기 · 시안" };

// 실제 카드 부품(app/reveal/[userId]/person-card.tsx)을 예시 내용으로 그려 봐요.
// 로그인 없이 모양을 확인하는 곳이에요. 버튼을 눌러도 저장되지 않아요.
const id = (n: number) => `00000000-0000-4000-8000-0000000000${n}`;
const photo = (n: number, file: string, caption: string): CardPhoto => ({
  id: id(n),
  src: `/drafts/photos/${file}.jpg`,
  caption,
  mySticker: null,
  myComment: null,
  receivedStickers: [],
  receivedComments: [],
});

const friend: CardPhoto[] = [
  { ...photo(11, "f4-1", "아침 7시"), mySticker: 2 },
  {
    ...photo(12, "f4-2", "낮 12시"),
    myComment: { body: "점심 먹고 졸릴 시간이네요", reaction: 1 },
  },
  photo(13, "f4-3", "밤 11시. 같은 창문이에요"),
];

const mine: CardPhoto[] = [
  {
    ...photo(21, "f1-1", "오랜만에 직접 만든 저녁"),
    receivedStickers: [
      { nickname: "다온", kind: 1 },
      { nickname: "민호", kind: 3 },
      { nickname: "서윤", kind: 4 },
      { nickname: "소이", kind: 1 },
      { nickname: "유나", kind: 5 },
      { nickname: "지은", kind: 2 },
      { nickname: "태오", kind: 3 },
      { nickname: "하람", kind: 1 },
    ],
    receivedComments: [
      { id: id(31), nickname: "다온", body: "와 이거 직접 만든 거예요?", reaction: 1 },
      { id: id(32), nickname: "민호", body: "맛있겠다 나도 한 입만", reaction: 2 },
      { id: id(33), nickname: "서윤", body: "플레이팅 뭐예요 식당인 줄", reaction: null },
      { id: id(34), nickname: "소이", body: "레시피 공유해 주세요", reaction: null },
    ],
  },
];

export default function Page() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-4 p-6 sm:max-w-lg">
      <p className="text-sm text-sub">친구 카드</p>
      <PersonCard userId={id(1)} nickname="소이" isMine={false} photos={friend} />
      <p className="text-sm text-sub">내 카드</p>
      <PersonCard userId={id(2)} nickname="나" isMine photos={mine} />
    </main>
  );
}
