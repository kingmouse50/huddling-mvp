// 시안이 같이 쓰는 값이에요. docs/design.md의 토큰만 담아요.
export const T = {
  // 색
  primary: "#FFB05C",
  onPrimary: "#2A231D",
  bg: "#FFF9F0",
  surface: "#FFFFFF",
  soft: "#F3EADC",
  text: "#2A231D",
  sub: "#6B6259",
  // 글자
  font: "'SUIT', sans-serif",
  title: 22,
  body: 16,
  small: 13,
  lineHeight: 1.6,
  // 여백
  pageX: 24,
  cardPad: 20,
  gap: 16,
  // 모서리
  rCard: 20,
  rButton: 14,
  rPhoto: 12,
  // 누르는 것의 높이(목록 한 줄, 스티커 칸)
  rowH: 48,
} as const;

export const SUIT_CSS =
  "https://cdn.jsdelivr.net/gh/sun-typeface/SUIT/fonts/static/woff2/SUIT.css";

// 예시 내용이에요. supabase/demo/demo_seed.sql의 "창밖 풍경" 주와 같아요.
export const WEEK = { title: "창밖 풍경", next: "오늘의 식사" };

export type Friend = {
  name: string;
  photos: { src: string; caption: string }[];
};

const p = (file: string, caption: string) => ({
  src: `/drafts/photos/${file}.jpg`,
  caption,
});

// 닉네임 가나다순(decisions 8)
export const FRIENDS: Friend[] = [
  { name: "다온", photos: [p("f1-1", "퇴근길에 본 창밖이에요.")] },
  {
    name: "민호",
    photos: [
      p("f2-1", "회사 창문으로 보이는 한강"),
      p("f2-2", "비 오는 날 버스 안에서"),
    ],
  },
  { name: "서윤", photos: [p("f3-1", "우리 집 고양이가 맨날 보는 자리")] },
  {
    name: "소이",
    photos: [
      p("f4-1", "아침 7시"),
      p("f4-2", "낮 12시"),
      p("f4-3", "밤 11시. 같은 창문이에요"),
    ],
  },
  { name: "유나", photos: [p("f5-1", "카페 2층 창가 자리 잡았다")] },
  { name: "지은", photos: [p("f6-1", "기차 타고 본가 가는 중")] },
  {
    name: "태오",
    photos: [p("f7-1", "노을이 너무 예뻐서"), p("f7-2", "눈 온다!")],
  },
  { name: "하람", photos: [p("f8-1", "창밖은 공사 중이에요…")] },
];
