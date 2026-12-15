"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { STICKERS } from "@/lib/stickers";
import { SUIT_CSS, T, WEEK, type Friend } from "./tokens";

// 시안 A·B가 같이 쓰는 부품이에요. 값은 모두 tokens.ts(docs/design.md)에서 와요.

export const card: CSSProperties = {
  background: T.surface,
  borderRadius: T.rCard,
  padding: T.cardPad,
  display: "flex",
  flexDirection: "column",
  gap: T.gap,
};
export const small: CSSProperties = { fontSize: T.small, color: T.sub };
export const title: CSSProperties = { fontSize: T.title, fontWeight: 700 };
export const secondaryButton: CSSProperties = {
  background: T.soft,
  color: T.text,
  borderRadius: T.rButton,
  minHeight: T.rowH,
  padding: `0 ${T.cardPad}px`,
  fontSize: T.body,
  fontWeight: 600,
};

export function Shell({ children }: { children: ReactNode }) {
  return (
    <main
      style={{
        background: T.bg,
        color: T.text,
        fontFamily: T.font,
        fontSize: T.body,
        lineHeight: T.lineHeight,
        padding: T.pageX,
      }}
      className="flex-1"
    >
      <link rel="stylesheet" precedence="default" href={SUIT_CSS} />
      {children}
    </main>
  );
}

export function Heading({ count }: { count: number }) {
  return (
    <header>
      <p style={small}>공개된 주제</p>
      <h1 style={title}>{WEEK.title}</h1>
      <p>
        친구 <b style={{ fontWeight: 600 }}>{count}</b>명이 올렸어요.
      </p>
    </header>
  );
}

export function NextTopic() {
  return (
    <section style={card} aria-label="다음 주 주제">
      <p style={small}>다음 주 주제</p>
      <h2 style={title}>{WEEK.next}</h2>
    </section>
  );
}

// 친구 한 명의 카드: 사진(4:5, 옆으로 넘김) → 한 줄 글 → 스티커 → 한 줄 댓글
export function FriendCard({ friend }: { friend: Friend }) {
  const [sticker, setSticker] = useState<number | null>(null);
  const many = friend.photos.length > 1;

  return (
    <article style={card} aria-label={`${friend.name} 님의 카드`}>
      <div className="flex items-baseline justify-between">
        <h2 style={{ fontWeight: 700 }}>{friend.name}</h2>
        {many && (
          <p style={small}>
            <b style={{ fontWeight: 600 }}>{friend.photos.length}</b>장 · 옆으로
            넘겨요
          </p>
        )}
      </div>

      <ul
        style={{ gap: T.gap, scrollSnapType: "x mandatory" }}
        className="flex overflow-x-auto"
      >
        {friend.photos.map((photo) => (
          <li
            key={photo.src}
            style={{
              scrollSnapAlign: "start",
              display: "flex",
              flexDirection: "column",
              gap: T.gap,
            }}
            className="w-full shrink-0"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.src}
              alt={photo.caption}
              style={{ borderRadius: T.rPhoto, aspectRatio: "4 / 5" }}
              className="w-full object-cover"
            />
            <p>{photo.caption}</p>
          </li>
        ))}
      </ul>

      <div
        role="group"
        aria-label="스티커 붙이기"
        style={{ gap: T.gap }}
        className="flex"
      >
        {STICKERS.map((s) => {
          const on = sticker === s.kind;
          return (
            <button
              key={s.kind}
              type="button"
              aria-label={s.label}
              aria-pressed={on}
              onClick={() => setSticker(on ? null : s.kind)}
              style={{
                background: on ? T.primary : T.soft,
                borderRadius: T.rButton,
                height: T.rowH,
                fontSize: T.title,
              }}
              className="flex-1"
            >
              {s.emoji}
            </button>
          );
        })}
      </div>

      <label style={{ gap: T.gap }} className="flex">
        <span className="sr-only">한 줄 댓글 (올린 사람만 봐요)</span>
        <input
          type="text"
          maxLength={40}
          placeholder="한 줄 댓글 (올린 사람만 봐요)"
          style={{
            background: T.soft,
            borderRadius: T.rButton,
            height: T.rowH,
            padding: `0 ${T.gap}px`,
            fontSize: T.body,
          }}
          className="min-w-0 flex-1"
        />
        <button type="button" style={secondaryButton} className="shrink-0">
          남기기
        </button>
      </label>
    </article>
  );
}
