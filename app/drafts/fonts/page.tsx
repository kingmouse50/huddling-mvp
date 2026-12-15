import type { Metadata } from "next";

export const metadata: Metadata = { title: "글꼴 견본 · 시안" };

// 시안 화면이에요. 글꼴 세 가지를 같은 문장과 같은 색(D 망고)으로 견줘요.
const FONTS = [
  {
    label: "1 프리텐다드",
    family: "'Pretendard', sans-serif",
    bold: 700,
    semi: 600,
  },
  { label: "2 수트", family: "'SUIT', sans-serif", bold: 700, semi: 600 },
  {
    label: "3 고운돋움",
    family: "'Gowun Dodum', sans-serif",
    bold: 400,
    semi: 400,
  },
];

export default function Page() {
  return (
    <main
      style={{ background: "#FFF9F0", color: "#2A231D" }}
      className="flex-1 p-6"
    >
      <link
        rel="stylesheet"
        precedence="default"
        href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css"
      />
      <link
        rel="stylesheet"
        precedence="default"
        href="https://cdn.jsdelivr.net/gh/sun-typeface/SUIT/fonts/static/woff2/SUIT.css"
      />
      <link
        rel="stylesheet"
        precedence="default"
        href="https://fonts.googleapis.com/css2?family=Gowun+Dodum&display=swap"
      />
      <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
        {FONTS.map((f) => (
          <section
            key={f.label}
            data-font={f.label}
            style={{ fontFamily: f.family }}
            className="flex flex-col gap-3 rounded-2xl bg-white p-5"
          >
            <p style={{ fontSize: 13 }}>{f.label}</p>
            <h2 style={{ fontSize: 24, fontWeight: f.bold }}>이번 주 주제</h2>
            <p style={{ fontSize: 16, lineHeight: 1.6 }}>
              창밖 풍경을 올려 주세요. 일요일 밤 10시에 같이 봐요.
            </p>
            <p style={{ fontSize: 13 }}>친구 5명 · 12월 20일 · 0123456789</p>
            <p style={{ fontSize: 16, lineHeight: 1.6 }}>
              가나다라마바사 아자차카타파하 ABC abc
            </p>
            <div
              style={{
                background: "#FFB05C",
                fontSize: 16,
                fontWeight: f.semi,
              }}
              className="rounded-xl p-3 text-center"
            >
              사진 올리기
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
