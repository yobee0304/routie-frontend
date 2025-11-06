# Routie — 여행 챗봇 데모 (React + Vite + TypeScript)

여행 테마의 ChatGPT 스타일 UI를 가진 데모입니다. 좌측 사이드바에 여행 일정, 우측에는 챗 영역을 배치했으며, 한국어 UX에 맞춘 입력/스크롤/타이핑 애니메이션/옵션 버튼 등이 구현되어 있습니다.

## 빠른 시작(Quick Start)

- 요구 사항: Node.js 18+ (권장 20+), pnpm 혹은 npm

```bash
# 설치
pnpm i        # 또는: npm i

# 개발 서버 실행 (Vite)
pnpm dev      # 또는: npm run dev
# 실행 후 터미널에 표시되는 로컬 주소로 접속 (기본 http://localhost:5173)

# 프로덕션 빌드
pnpm build    # 또는: npm run build

# 빌드 미리보기(정적 서빙)
pnpm preview  # 또는: npm run preview
```

## 폴더 구조

```
Routie/
├─ public/                    # 정적 리소스(SVG 아이콘 등)
├─ src/
│  ├─ components/
│  │  ├─ ChatPage.tsx        # 메인 레이아웃/상태/흐름 제어
│  │  ├─ ChatMessage.tsx     # 메시지 버블(타이핑/옵션 버튼/하이라이트)
│  │  └─ ChatInput.tsx       # 입력창(IME/Shift+Enter/자동높이)
│  ├─ chat.css               # 전체 스타일(테마/반응형/애니메이션)
│  ├─ App.tsx, main.tsx      # 엔트리
│  └─ index.css              # 글로벌 변수/리셋
├─ index.html                 # Nunito 폰트 로드, mount 포인트
├─ vite.config.ts
└─ tsconfig*.json
```

## 구현 기능(요약)

- 사이드바
  - 여행 목록(국기 이모지), 접힘/펼침, 모바일 오버레이, 부드러운 너비 전환
- 헤더/레이아웃
  - 헤더 고정, 우측 "새 여행" 버튼, 전체 반응형(320~960+, max 1200px)
- 챗 메시지
  - 좌/우 정렬(assistant 좌, user 우), 아바타 제거, 말풍선 폭 자동, 줄바꿈 유지
  - 어시스턴트 타이핑 애니메이션(글자 단위, 커서 깜빡임)
  - `**텍스트**` 강조를 굵게+브랜드 컬러로 렌더링
  - 옵션 버튼(예: 일본 입력 시 도쿄/오사카/삿포로, 순차 표시 및 클릭 전송)
- 입력창(ChatInput)
  - textarea 자동 높이, Shift+Enter 줄바꿈, Enter 전송
  - 한국어 IME 조합 중 중복 전송 방지(onCompositionStart/End)
  - 플러스/마이크/원형 전송 버튼 UI
- 흐름(Flow)
  1) 나라 → 2) 도시 → 3) 일수 → 4) 비행편(3개 샘플 선택) → 5) 참고사항 → 6) 최종 일정 출력
  - "도쿄" 입력 시 4일 추천 문구(하이라이트 포함)
  - 비행편 카드형 버튼(항공사/출발/귀국/가격) 선택 → 참고사항 요청 → 일정 출력
- 스크롤/가시성
  - 새 메시지/타이핑 동안 하단 고정(사용자 수동 스크롤 시 자동 스크롤 중단)
  - "최하단 이동" 버튼: 채팅 입력영역 바로 위 가운데 고정, 수동/자동으로 최하단 도달 시 즉시 숨김
  - 가로 스크롤 방지, 긴 문장 강제 개행/오버플로우 처리

## 브랜드 & 디자인

- 메인 컬러: sky `#3BA8FF` (보조: `#1E90FF` 계열), 그라데이션 토큰 사용
- 폰트: Google Fonts Nunito
- 둥근 모서리, 은은한 그림자, 밝은 톤 유지
- CSS 변수 토큰(`:root`) 기반 테마: `--brand-sky`, `--brand-gradient`, `--surface`, `--text`, `--border` 등

## 개발 가이드

- 언어/도구: React 18, TypeScript, Vite
- 코드 스타일
  - 가독성 우선, 의미 있는 변수명, 가드 클로즈 사용, 불필요한 try/catch 지양
  - 컴포넌트 최소 상태 유지, 명확한 prop 타입, `any` 지양
- 접근성/UX
  - 버튼 `aria-label` 제공, 포커스/호버 상태 명확
  - 모바일 우선, `clamp()`로 패딩/간격 대응

## 자주 겪는 이슈(Troubleshooting)

- 포트 충돌(5173 사용 중)
  - 실행 시 다른 포트로 자동 할당됨. 또는 `vite --port 5174` 실행
- SVG/캐시 이슈
  - 브라우저 캐시로 아이콘이 안 바뀌면 강력 새로고침(Shift+Reload) 또는 쿼리스트링(`?v=2`) 추가
- 한글 IME 전송 이슈
  - 조합 중 전송 방지 로직이 적용되어 있음. 이상 동작 시 브라우저 IME 설정 확인

## 향후 개선 아이디어

- 실제 API 연동(여정 생성/검색/저장)
- 국제화(i18n), 다크 모드 토글
- PWA 설치 및 오프라인 캐시
- 유닛/스냅샷 테스트 추가(Vitest/RTL)

## 라이선스

데모/학습 목적의 샘플 프로젝트입니다.


