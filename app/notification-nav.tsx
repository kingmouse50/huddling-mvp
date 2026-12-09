"use client";

import { useEffect } from "react";

// 알림을 눌러서 앱이 열렸을 때, 알림이 가리킨 화면(예: /reveal)으로 옮겨 가요.
// 서비스 워커(sw.js)가 남긴 "가야 할 주소" 쪽지를 읽어요. 30초가 지난 쪽지는 버려요.
const ALLOWED = ["/reveal", "/home"];

function go(path: unknown) {
  if (typeof path !== "string" || !ALLOWED.includes(path)) return;
  if (window.location.pathname !== path) window.location.assign(path);
}

async function check() {
  if (!("caches" in window)) return;
  try {
    const cache = await caches.open("pending-nav");
    const hit = await cache.match("/__pending-nav");
    if (!hit) return;
    await cache.delete("/__pending-nav");
    const note = (await hit.json()) as { path?: string; at?: number };
    if (Date.now() - (note.at ?? 0) < 30_000) go(note.path);
  } catch {
    // 쪽지를 못 읽으면 지금 화면에 그대로 있어요.
  }
}

export function NotificationNav() {
  useEffect(() => {
    void check();
    const onVisible = () => {
      if (document.visibilityState === "visible") void check();
    };
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === "open-path") void check();
    };
    document.addEventListener("visibilitychange", onVisible);
    navigator.serviceWorker?.addEventListener("message", onMessage);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      navigator.serviceWorker?.removeEventListener("message", onMessage);
    };
  }, []);
  return null;
}
