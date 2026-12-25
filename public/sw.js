// 알림을 받아서 보여 주는 파일이에요(서비스 워커).
// 알림에는 사진도, 누가 올렸는지도 넣지 않아요.
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {};
  }
  event.waitUntil(
    self.registration.showNotification(data.title || "소우주", {
      body: data.body || "",
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      tag: data.tag || "weekly",
      data: { url: data.url || "/home" },
    }),
  );
});

// 인터넷이 끊겼을 때만 휴대폰에 담아 둔 것을 꺼내요. 이어져 있을 때는 늘 새로 받아요.
// 담는 것은 화면이 해요(scripts/so/shell.js의 keep).
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate" && !/^\/(so|terms|privacy|auth|api|photo)(\/|$)/.test(url.pathname)) {
    event.respondWith(fetch(request).catch(async () => (await caches.match("/off")) || Response.error()));
  } else if (/^\/(so|font)\//.test(url.pathname)) {
    event.respondWith(fetch(request).catch(async () => (await caches.match(request.url)) || Response.error()));
  }
});

// 새 버전이 올라오면 바로 바꿔 써요.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

// 알림을 누르면 그 화면을 열어요.
// 아이폰은 여기서 정한 주소 대신 앱의 첫 화면(/home)을 여는 때가 있어요.
// 그래서 "가야 할 주소"를 적어 두고, 앱이 열리면서 그 쪽지를 보고 옮겨 가요.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const path = (event.notification.data && event.notification.data.url) || "/home";
  const url = new URL(path, self.location.origin).href;
  event.waitUntil(
    (async () => {
      const cache = await caches.open("pending-nav");
      await cache.put(
        "/__pending-nav",
        new Response(JSON.stringify({ path, at: Date.now() })),
      );
      const list = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      for (const client of list) {
        client.postMessage({ type: "open-path", path });
        if ("focus" in client) {
          try {
            await client.focus();
            return;
          } catch {
            // 앞으로 못 가져오면 아래에서 새로 열어요.
          }
        }
      }
      await self.clients.openWindow(url);
    })(),
  );
});
