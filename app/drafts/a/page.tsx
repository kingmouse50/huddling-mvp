import type { Metadata } from "next";
import { Shell } from "../share-parts";
import { GridThenCard } from "./grid-then-card";

export const metadata: Metadata = { title: "시안 A · 목록 먼저" };

// 시안 A: 작은 사진 목록을 먼저 보고, 누르면 그 친구의 카드가 열려요(지금 화면과 같은 흐름).
export default function Page() {
  return (
    <Shell>
      <GridThenCard />
    </Shell>
  );
}
