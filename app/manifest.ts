import type { MetadataRoute } from "next";

// 휴대폰 바탕화면에 넣었을 때 앱처럼 열리게 하는 정보예요.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/home",
    name: "소우주",
    short_name: "소우주",
    description: "소소한 우리의 한 주. 한 주에 한 주제, 일요일 밤에 같이 보는 일상",
    lang: "ko",
    start_url: "/home",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#EAF5FD",
    theme_color: "#EAF5FD",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-round-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
