import type { Metadata } from "next";
import { Shell } from "../share-parts";
import { GridThenFeed } from "./grid-then-feed";

export const metadata: Metadata = { title: "시안 A+B · 목록에서 이어 보기" };

// 시안 A+B: 작은 사진 목록을 먼저 보고(A), 누르면 그 친구의 카드부터 아래로 이어서 봐요(B).
// PRD의 공개 화면 설명("누르면 카드가 열리고, 아래로 내리면 다음 친구 카드가 이어져요")과 같아요.
export default function Page() {
  return (
    <Shell>
      <GridThenFeed />
    </Shell>
  );
}
