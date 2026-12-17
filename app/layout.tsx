import type { Metadata } from "next";
import "./globals.css";
import { NotificationNav } from "./notification-nav";
import { ToastHost } from "./toast";

export const metadata: Metadata = {
  title: "소우주",
  description: "소소한 우리의 한 주. 한 주에 한 주제, 일요일 밤에 같이 보는 일상",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <head>
        {/* 글꼴: 수트(SUIT). docs/design.md */}
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/sun-typeface/SUIT/fonts/variable/woff2/SUIT-Variable.css"
        />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <NotificationNav />
        <ToastHost />
      </body>
    </html>
  );
}
