// 아이폰에서 켤 때 보이는 그림(public/splash, scripts/so/splash.mjs가 만들어요).
// 아이폰 화면의 크기: [가로, 세로, 배율, 위쪽 시계 줄의 높이]. 새 크기가 나오면 한 줄 더해요.
export const SIZES: [number, number, number, number][] = [
  [440, 956, 3, 62],
  [430, 932, 3, 59],
  [428, 926, 3, 47],
  [420, 912, 3, 68],
  [414, 896, 3, 44],
  [414, 896, 2, 48],
  [414, 736, 3, 20],
  [402, 874, 3, 62],
  [393, 852, 3, 59],
  [390, 844, 3, 47],
  [375, 812, 3, 44],
  [375, 667, 2, 20],
];

export const splashLinks = SIZES.map(
  ([w, h, r]) =>
    `<link rel="apple-touch-startup-image" media="(device-width:${w}px) and (device-height:${h}px) and (-webkit-device-pixel-ratio:${r}) and (orientation:portrait)" href="/splash/${w}x${h}@${r}.png">`,
).join("");
