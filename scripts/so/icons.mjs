// 앱 아이콘과 링크 미리보기 그림을 만들어요.
// 쓰는 법: node scripts/so/icons.mjs <assets/screen-drafts 폴더의 자리>
import sharp from "sharp";
const D = process.argv[2] + "/", A = D + "앱아이콘-비교-8_1024.png", R = D + "앱아이콘-비교-8_둥근칸용_1024.png";
const png = { compressionLevel: 9, palette: true, quality: 95 };
await Promise.all([
  sharp(A).resize(192).png(png).toFile("public/icon-192.png"),
  sharp(A).resize(512).png(png).toFile("public/icon-512.png"),
  sharp(R).resize(512).png(png).toFile("public/icon-round-512.png"),
  sharp(A).resize(180).flatten({ background: "#EAF5FD" }).png(png).toFile("app/apple-icon.png"),
  sharp(D + "초대링크-미리보기-1_낱장/첫화면_1200x600.png").png(png).toFile("public/og.png"),
  sharp(D + "초대링크-미리보기-1_낱장/초대장_1200x600.png").png(png).toFile("public/og-invite.png"),
]);
