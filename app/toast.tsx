"use client";

import { useEffect, useState } from "react";

const EVENT = "app:toast";

// 결과 알림을 띄워요. 예: showToast("올려 뒀어요.")
export function showToast(text: string) {
  window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: text }));
}

// 화면 아래에 3초 동안 보였다 사라지는 알림(docs/design.md). layout.tsx에 한 번만 둬요.
export function ToastHost() {
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    function onToast(event: Event) {
      setText((event as CustomEvent<string>).detail);
      clearTimeout(timer);
      timer = setTimeout(() => setText(null), 3000);
    }
    window.addEventListener(EVENT, onToast);
    return () => {
      window.removeEventListener(EVENT, onToast);
      clearTimeout(timer);
    };
  }, []);

  return (
    <div role="status" aria-live="polite">
      {text && <p className="toast">{text}</p>}
    </div>
  );
}
