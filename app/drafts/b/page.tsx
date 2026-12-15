import type { Metadata } from "next";
import { FRIENDS, T } from "../tokens";
import { FriendCard, Heading, NextTopic, Shell } from "../share-parts";

export const metadata: Metadata = { title: "시안 B · 카드를 이어서" };

// 시안 B: 목록 없이 친구들의 카드를 한 화면에 이어서 보여요. 누르지 않고 내려 가며 봐요.
export default function Page() {
  return (
    <Shell>
      <div
        style={{ gap: T.pageX }}
        className="mx-auto flex w-full max-w-4xl flex-col"
      >
        <Heading count={FRIENDS.length} />
        <div style={{ gap: T.gap }} className="grid items-start md:grid-cols-2">
          {FRIENDS.map((friend) => (
            <FriendCard key={friend.name} friend={friend} />
          ))}
        </div>
        <NextTopic />
      </div>
    </Shell>
  );
}
