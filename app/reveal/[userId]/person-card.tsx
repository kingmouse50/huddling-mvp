import { stickerOf } from "@/lib/stickers";
import { CommentBox } from "./comment-box";
import { CommentReactionBar } from "./comment-reaction-bar";
import { DeletePhotoButton } from "./delete-photo-button";
import { StickerBar } from "./sticker-bar";

export type CardPhoto = {
  id: string;
  // 사진 주소. 보통은 /photo/사진 id 예요.
  src: string;
  caption: string;
  // 친구 카드: 내가 붙인 스티커와 내가 남긴 댓글
  mySticker: number | null;
  myComment: { body: string; reaction: number | null } | null;
  // 내 카드: 받은 스티커와 받은 댓글
  receivedStickers: { nickname: string; kind: number }[];
  receivedComments: {
    id: string;
    nickname: string;
    body: string;
    reaction: number | null;
  }[];
};

// 한 사람의 카드: 사진(세로 4:5, 여러 장이면 옆으로 넘김) → 한 줄 글 → 반응.
// 모양은 docs/design.md를 따라요.
export function PersonCard({
  userId,
  nickname,
  isMine,
  photos,
}: {
  userId: string;
  nickname: string;
  isMine: boolean;
  photos: CardPhoto[];
}) {
  return (
    <article
      id={`card-${userId}`}
      aria-label={`${nickname} 님의 카드`}
      // 위에 붙어 있는 "공개 화면으로" 버튼에 가리지 않게 띄워요.
      className="card flex scroll-mt-20 flex-col gap-4"
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="truncate font-bold">{nickname}</h2>
        {photos.length > 1 && (
          <p className="shrink-0 text-sm text-sub">
            <b className="font-semibold">{photos.length}</b>장 · 옆으로 넘겨요
          </p>
        )}
      </div>

      <ul className="flex snap-x snap-mandatory gap-4 overflow-x-auto">
        {photos.map((photo) => (
          <li
            key={photo.id}
            className="flex w-full shrink-0 snap-start flex-col gap-4"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.src}
              alt={photo.caption}
              loading="lazy"
              className="aspect-[4/5] w-full rounded-photo object-cover"
            />
            <p>{photo.caption}</p>
            {isMine ? (
              <>
                {/* 받은 스티커: 누가 어떤 것을 붙였는지만. 숫자는 쓰지 않아요(지킬 것 3). */}
                {photo.receivedStickers.length > 0 && (
                  <ul aria-label="받은 스티커" className="flex flex-wrap gap-2">
                    {photo.receivedStickers.map((item, index) => (
                      <li key={index} className="badge">
                        {item.nickname} {stickerOf(item.kind)?.emoji}
                      </li>
                    ))}
                  </ul>
                )}
                {/* 받은 댓글: 누가 무엇을 썼는지만. 숫자는 쓰지 않아요. */}
                {photo.receivedComments.length > 0 && (
                  <ul aria-label="받은 댓글" className="flex flex-col gap-4">
                    {photo.receivedComments.map((item) => (
                      <li key={item.id} className="inset flex flex-col gap-2">
                        <p>
                          <span className="font-semibold">{item.nickname}</span>{" "}
                          {item.body}
                        </p>
                        <CommentReactionBar
                          commentId={item.id}
                          current={item.reaction}
                        />
                      </li>
                    ))}
                  </ul>
                )}
                <DeletePhotoButton id={photo.id} />
              </>
            ) : (
              <>
                <StickerBar photoId={photo.id} current={photo.mySticker} />
                <CommentBox
                  photoId={photo.id}
                  mine={photo.myComment?.body ?? null}
                  reaction={
                    stickerOf(photo.myComment?.reaction ?? 0)?.emoji ?? null
                  }
                />
              </>
            )}
          </li>
        ))}
      </ul>
    </article>
  );
}
