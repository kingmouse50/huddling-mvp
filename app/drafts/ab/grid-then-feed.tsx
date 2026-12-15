"use client";

import { useEffect, useState } from "react";
import { FRIENDS, T } from "../tokens";
import {
  FriendCard,
  Heading,
  NextTopic,
  secondaryButton,
} from "../share-parts";

export function GridThenFeed() {
  const [open, setOpen] = useState<number | null>(null);

  // 카드를 열면 누른 친구의 카드가 맨 위에 오게 해요. 목록으로 돌아오면 맨 위로 가요.
  useEffect(() => {
    if (open === null) {
      window.scrollTo({ top: 0 });
      return;
    }
    document.getElementById(`card-${open}`)?.scrollIntoView({ block: "start" });
  }, [open]);

  if (open !== null) {
    return (
      <div
        style={{ gap: T.gap }}
        className="mx-auto flex w-full max-w-lg flex-col"
      >
        <div
          style={{ background: T.bg, padding: `${T.gap}px 0` }}
          className="sticky top-0 z-10"
        >
          <button
            type="button"
            onClick={() => setOpen(null)}
            style={secondaryButton}
          >
            ← 목록으로
          </button>
        </div>
        {FRIENDS.map((friend, index) => (
          <div
            key={friend.name}
            id={`card-${index}`}
            // 붙어 있는 "목록으로" 버튼에 가리지 않게 그만큼 띄워요.
            style={{ scrollMarginTop: T.rowH + T.gap * 2 }}
          >
            <FriendCard friend={friend} />
          </div>
        ))}
        <NextTopic />
      </div>
    );
  }

  return (
    <div
      style={{ gap: T.pageX }}
      className="mx-auto flex w-full max-w-sm flex-col sm:max-w-2xl"
    >
      <Heading count={FRIENDS.length} />
      <ul style={{ gap: T.gap }} className="grid grid-cols-3 sm:grid-cols-5">
        {FRIENDS.map((friend, index) => (
          <li key={friend.name}>
            <button
              type="button"
              onClick={() => setOpen(index)}
              style={{ gap: T.gap }}
              className="flex w-full flex-col"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={friend.photos[0].src}
                alt={`${friend.name} 님의 카드 열기`}
                style={{ borderRadius: T.rPhoto }}
                className="aspect-square w-full object-cover"
              />
              <span
                style={{ fontSize: T.small }}
                className="w-full truncate text-center"
              >
                {friend.name}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <NextTopic />
    </div>
  );
}
