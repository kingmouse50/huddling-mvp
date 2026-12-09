"use client";

import { useEffect, useState } from "react";
import {
  deletePushSubscription,
  savePushSubscription,
} from "@/app/actions/notifications";

// 구분할 상태
// checking: 확인 중 / unsupported: 이 브라우저는 안 돼요 / need-install: 아이폰은 홈 화면에 추가부터
// denied: 알림 허락 안 됨 / off: 꺼짐 / on: 켜짐
type Status = "checking" | "unsupported" | "need-install" | "denied" | "off" | "on";

function toKey(base64: string) {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4))
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const raw = atob(padded);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

async function detect(): Promise<Status> {
  const isIos =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const installed =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as { standalone?: boolean }).standalone === true;
  if (isIos && !installed) return "need-install";
  if (
    !("serviceWorker" in navigator) ||
    !("PushManager" in window) ||
    !("Notification" in window)
  ) {
    return "unsupported";
  }
  if (Notification.permission === "denied") return "denied";
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  return subscription ? "on" : "off";
}

export function PushToggle() {
  const [status, setStatus] = useState<Status>("checking");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    detect()
      .then((next) => alive && setStatus(next))
      .catch(() => alive && setStatus("unsupported"));
    return () => {
      alive = false;
    };
  }, []);

  async function turnOn() {
    setBusy(true);
    setMessage(null);
    try {
      const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!publicKey) {
        setMessage("알림 준비가 아직 안 됐어요.");
        return;
      }
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus(permission === "denied" ? "denied" : "off");
        return;
      }
      const registration = await navigator.serviceWorker.register("/sw.js", {
        scope: "/",
        updateViaCache: "none",
      });
      await navigator.serviceWorker.ready;
      const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: toKey(publicKey),
        }));
      const result = await savePushSubscription(
        JSON.parse(JSON.stringify(subscription)),
      );
      if (!result.ok) {
        await subscription.unsubscribe();
        setMessage(result.message ?? "알림을 켜지 못했어요.");
        return;
      }
      setStatus("on");
    } catch {
      setMessage("알림을 켜지 못했어요. 잠시 뒤에 다시 해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  async function turnOff() {
    setBusy(true);
    setMessage(null);
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      const subscription = await registration?.pushManager.getSubscription();
      if (subscription) {
        await deletePushSubscription(subscription.endpoint);
        await subscription.unsubscribe();
      }
      setStatus("off");
    } catch {
      setMessage("알림을 끄지 못했어요. 잠시 뒤에 다시 해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {status === "checking" && <p className="text-sm opacity-60">확인하는 중…</p>}

      {status === "need-install" && (
        <div className="flex flex-col gap-1 rounded border p-3 text-sm">
          <p className="font-semibold">아이폰은 홈 화면에 추가해야 알림을 받아요.</p>
          <ol className="list-decimal pl-5 opacity-80">
            <li>Safari 아래의 공유 버튼(네모에 화살표)을 눌러요.</li>
            <li>&ldquo;홈 화면에 추가&rdquo;를 눌러요.</li>
            <li>홈 화면에 생긴 아이콘으로 열고, 이 화면에 다시 와요.</li>
          </ol>
        </div>
      )}

      {status === "unsupported" && (
        <p className="text-sm opacity-70">
          이 브라우저에서는 알림을 받을 수 없어요.
        </p>
      )}

      {status === "denied" && (
        <p className="text-sm opacity-70">
          알림이 막혀 있어요. 휴대폰이나 브라우저의 설정에서 이 사이트의 알림을
          허용한 뒤 다시 와 주세요.
        </p>
      )}

      {status === "off" && (
        <>
          <p className="text-sm opacity-70">이 기기는 알림이 꺼져 있어요.</p>
          <button
            type="button"
            disabled={busy}
            onClick={turnOn}
            className="self-start rounded bg-foreground px-3 py-2 text-background disabled:opacity-50"
          >
            {busy ? "켜는 중…" : "이 기기에서 알림 켜기"}
          </button>
        </>
      )}

      {status === "on" && (
        <>
          <p className="text-sm">이 기기는 알림이 켜져 있어요.</p>
          <button
            type="button"
            disabled={busy}
            onClick={turnOff}
            className="self-start text-sm underline disabled:opacity-50"
          >
            {busy ? "끄는 중…" : "이 기기에서 알림 끄기"}
          </button>
        </>
      )}

      {message && (
        <p role="alert" className="text-sm text-red-600">
          {message}
        </p>
      )}
    </div>
  );
}
