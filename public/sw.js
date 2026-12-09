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
    self.registration.showNotification(data.title || "한 주에 한 주제", {
      body: data.body || "",
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      tag: data.tag || "weekly",
      data: { url: data.url || "/home" },
    }),
  );
});

// 알림을 누르면 그 화면을 열어요.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(
    (event.notification.data && event.notification.data.url) || "/home",
    self.location.origin,
  ).href;
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((list) => {
        for (const client of list) {
          if ("navigate" in client && "focus" in client) {
            return client.navigate(url).then((c) => (c || client).focus());
          }
        }
        return self.clients.openWindow(url);
      }),
  );
});
