import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // 사진 올리기: 줄인 JPEG 한 장(3MB까지)을 서버 액션으로 받아요. 기본값은 1MB예요.
    serverActions: { bodySizeLimit: "4mb" },
  },
  async headers() {
    return [
      // 다른 사이트가 우리 화면을 끼워 넣지 못하게 해요
      { source: "/:path*", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'self'" }, { key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }] },
      // 그림과 글꼴은 이름이 내용마다 달라요. 한 번 받으면 다시 받지 않아요
      { source: "/so/i/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/heic/:file(.*\\.js)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/land/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/font/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      // 화면은 주소에 버전이 붙어 있어요(?v=)
      { source: "/so/:file(.*\\.(?:html|js))", has: [{ type: "query", key: "v" }], headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
