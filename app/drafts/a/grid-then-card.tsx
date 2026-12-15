"use client";

import { useState } from "react";
import { FRIENDS, T } from "../tokens";
import {
  FriendCard,
  Heading,
  NextTopic,
  secondaryButton,
} from "../share-parts";

export function GridThenCard() {
  const [open, setOpen] = useState<number | null>(null);

  if (open !== null) {
    return (
      <div
        style={{ gap: T.gap }}
        className="mx-auto flex w-full max-w-sm flex-col sm:max-w-lg"
      >
        <button
          type="button"
          onClick={() => setOpen(null)}
          style={secondaryButton}
          className="self-start"
        >
          ← 목록으로
        </button>
        <FriendCard friend={FRIENDS[open]} />
      </div>
    );
  }

  return (
    <div
      style={{ gap: T.pageX }}
      className="mx-auto flex w-full max-w-sm flex-col sm:max-w-2xl"
    >
      <Heading count={FRIENDS.length} />
      {/* 공개 목록은 카드에 넣지 않고 배경에 바로 놓아요(design.md 3). */}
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
