import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { STICKERS } from "@/lib/stickers";

export const metadata: Metadata = { title: "디자인 시안 · lab" };

// 시안 화면이에요. 값은 docs/design.md를 따라요.
const T = {
  primary: "#FFB05C",
  onPrimary: "#2A231D",
  bg: "#FFF9F0",
  surface: "#FFFFFF",
  soft: "#F3EADC",
  text: "#2A231D",
  sub: "#6B6259",
  font: "'SUIT', sans-serif",
  pageX: 24,
  cardPad: 20,
  gap: 16,
  rCard: 20,
  rButton: 14,
  rPhoto: 12,
  rBadge: 8,
  title: 22,
  body: 16,
  small: 13,
};

const card: CSSProperties = {
  background: T.surface,
  borderRadius: T.rCard,
  padding: T.cardPad,
  display: "flex",
  flexDirection: "column",
  gap: T.gap,
};
const label: CSSProperties = { fontSize: T.small, color: T.sub };
const button: CSSProperties = {
  borderRadius: T.rButton,
  padding: "14px 20px",
  fontSize: T.body,
  fontWeight: 600,
  color: T.onPrimary,
};
const badge: CSSProperties = {
  background: T.soft,
  borderRadius: T.rBadge,
  padding: "4px 10px",
  fontSize: T.small,
  fontWeight: 600,
};

// 사진 자리예요. 실제 사진 대신 색 면으로 그려요.
const PEOPLE = [
  { name: "다온", tone: "#E9C9A6" },
  { name: "민호", tone: "#C9D6C3" },
  { name: "서윤", tone: "#D9C3CF" },
  { name: "지은", tone: "#BFD0DC" },
  { name: "하람", tone: "#E6D3A3" },
];

export default function Page() {
  return (
    <main
      style={{
        background: T.bg,
        color: T.text,
        fontFamily: T.font,
        padding: `32px ${T.pageX}px`,
      }}
      className="flex-1"
    >
      <link
        rel="stylesheet"
        precedence="default"
        href="https://cdn.jsdelivr.net/gh/sun-typeface/SUIT/fonts/static/woff2/SUIT.css"
      />
      <div
        style={{ gap: T.gap }}
        className="mx-auto flex max-w-4xl flex-col"
      >
        <p style={label}>화면 · 일요일 밤 공개</p>

        {/* 공개 목록은 카드에 넣지 않고 배경에 바로 놓아요. 사진이 커져요. */}
        <section
          style={{ display: "flex", flexDirection: "column", gap: T.gap }}
          aria-label="공개된 사진"
        >
          <div style={{ display: "flex", gap: 8 }}>
            <span style={badge}>공개 중</span>
          </div>
          <h1 style={{ fontSize: T.title, fontWeight: 700 }}>창밖 풍경</h1>
          <p style={{ fontSize: T.body, lineHeight: 1.6 }}>
            친구 <b style={{ fontWeight: 600 }}>5</b>명이 올렸어요.
          </p>
          <ul
            style={{ gap: T.gap }}
            className="grid grid-cols-3 md:grid-cols-5"
          >
            {PEOPLE.map((p) => (
              <li
                key={p.name}
                style={{ display: "flex", flexDirection: "column", gap: 8 }}
              >
                <div
                  style={{
                    background: p.tone,
                    borderRadius: T.rPhoto,
                    aspectRatio: "1 / 1",
                  }}
                  aria-label={`${p.name} 님의 사진 자리`}
                />
                <span
                  style={{ fontSize: T.small, textAlign: "center" }}
                  className="truncate"
                >
                  {p.name}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section style={card} aria-label="다음 주 주제">
          <p style={label}>다음 주 주제</p>
          <h2 style={{ fontSize: T.title, fontWeight: 700 }}>오늘의 식사</h2>
          <button type="button" style={{ ...button, background: T.primary }}>
            사진 올리기
          </button>
        </section>

        <p style={{ ...label, marginTop: 24 }}>부품</p>

        <div style={{ gap: T.gap }} className="grid md:grid-cols-2">
          <section style={card}>
            <p style={label}>버튼</p>
            <button type="button" style={{ ...button, background: T.primary }}>
              사진 올리기
            </button>
            <button type="button" style={{ ...button, background: T.soft }}>
              고치기
            </button>
          </section>

          <section style={card}>
            <p style={label}>배지 · 선택된 것</p>
            <div style={{ display: "flex", gap: 8 }}>
              <span style={badge}>이번 주</span>
              <span style={badge}>올려 둠</span>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {["월", "화", "수", "목", "금", "토", "일"].map((d) => (
                <span
                  key={d}
                  style={{
                    background: d === "금" ? T.primary : T.soft,
                    borderRadius: T.rButton,
                    flex: 1,
                    height: 40,
                    display: "grid",
                    placeItems: "center",
                    fontSize: T.body,
                    fontWeight: d === "금" ? 700 : 400,
                  }}
                >
                  {d}
                </span>
              ))}
            </div>
          </section>

          <section style={card}>
            <p style={label}>친구 카드 · 사진 4:5</p>
            <div
              style={{
                borderRadius: T.rPhoto,
                background: "#BFD0DC",
                aspectRatio: "4 / 5",
              }}
              aria-label="사진 자리"
            />
            <div>
              <p style={{ fontSize: T.body, fontWeight: 700 }}>지은</p>
              <p style={{ fontSize: T.body, lineHeight: 1.6 }}>
                퇴근길에 본 창밖이에요.
              </p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {STICKERS.map(({ kind, emoji, label: name }) => (
                <span
                  key={kind}
                  aria-label={name}
                  style={{
                    background: kind === 2 ? T.primary : T.soft,
                    borderRadius: T.rButton,
                    flex: 1,
                    height: 48,
                    display: "grid",
                    placeItems: "center",
                    fontSize: 22,
                  }}
                >
                  {emoji}
                </span>
              ))}
            </div>
          </section>

          <div style={{ display: "flex", flexDirection: "column", gap: T.gap }}>
            <section style={card}>
              <p style={label}>표 한 줄</p>
              {["지은", "민호"].map((name) => (
                <div
                  key={name}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    minHeight: 48,
                  }}
                >
                  <p style={{ fontSize: T.body, flex: 1 }}>{name}</p>
                  <p style={{ fontSize: T.small, color: T.sub }}>
                    12월 8일부터 친구
                  </p>
                </div>
              ))}
            </section>

            <section style={card}>
              <p style={label}>숫자</p>
              <p style={{ fontSize: T.body }}>
                <b style={{ fontWeight: 600 }}>3</b>장 중{" "}
                <b style={{ fontWeight: 600 }}>1</b>장 올려 둠
              </p>
            </section>

            <section style={card}>
              <p style={label}>결과 알림 · 아래 토스트</p>
              <div
                role="status"
                style={{
                  background: T.text,
                  color: T.bg,
                  borderRadius: T.rButton,
                  padding: "14px 20px",
                  fontSize: T.body,
                  textAlign: "center",
                }}
              >
                올려 뒀어요. 일요일 밤 10시에 공개돼요.
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
