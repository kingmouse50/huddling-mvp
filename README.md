# 한 주에 한 주제, 일요일 밤에 같이 보는 일상

친구에게 일상을 보여 주고 싶지만 올릴 때를 놓쳐서 안 올리게 되는 사람을 위한 서비스예요.
한 주에 주제 하나가 나오고, 그 주 안에 아무 때나 사진을 올려 두면 일요일 밤 10시에 친구들 것과 한꺼번에 공개돼요.

허들링 클럽 6회차 사이클 "나만의 MVP 만들고 홍보하기"에서 만들고 있어요. 서비스 이름은 아직 정하지 않았어요.

## 지금 상태 (12/5 토)

- 1주차 기획 문서 4개를 썼어요.
- 화면은 첫 화면 하나뿐이에요. 기능은 2주차부터 만들어요.

## 문서

| 파일 | 내용 |
| --- | --- |
| [docs/01_market.md](docs/01_market.md) | 시장조사, 비슷한 서비스 |
| [docs/02_interview.md](docs/02_interview.md) | 설문 36명과 인터뷰 3명 정리 |
| [docs/03_domain-story.md](docs/03_domain-story.md) | 도메인 스토리 (지금 방식과 바뀐 방식) |
| [docs/04_prd.md](docs/04_prd.md) | PRD 1페이지 |

- `docs/02_interview-guide.md`와 `docs/02_interview-flow.html`은 인터뷰할 때 쓴 질문지와 진행 화면이에요.

## 실행하기

1. 처음 한 번만 필요한 프로그램을 설치해요.
   ```bash
   npm install
   ```
2. 개발 서버를 켜요.
   ```bash
   npm run dev
   ```
3. 브라우저에서 http://localhost:3000 을 열어요.

Next.js(App Router, TypeScript)와 Tailwind CSS로 만들었고, 강의 스타터 템플릿에서 시작했어요.

## 주의

비밀 키(`.env`, API 키, 비밀번호)는 코드나 GitHub에 올리지 않아요.
