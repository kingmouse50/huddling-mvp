import type { CardPhoto } from "@/app/reveal/[userId]/person-card";
import { FRIENDS } from "../tokens";

// 예시 친구 8명을 실제 카드 부품이 받는 모양으로 바꿔요.
export const PEOPLE = FRIENDS.map((friend, i) => ({
  id: `00000000-0000-4000-8000-00000000d00${i + 1}`,
  nickname: friend.name,
  photos: friend.photos.map(
    (photo, j): CardPhoto => ({
      id: `00000000-0000-4000-8000-0000000${i + 1}${j + 1}000`,
      src: photo.src,
      caption: photo.caption,
      mySticker: null,
      myComment: null,
      receivedStickers: [],
      receivedComments: [],
    }),
  ),
}));
