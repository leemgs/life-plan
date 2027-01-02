# life-plan docs

> 이 폴더는 **생애설계 자문 포털의 GitHub Pages 게시 폴더**입니다. 인생 6영역(일 · 건강 · 재무 · 가족 · 관계 · 여가)의 점검·계획 도구와 채용 공고 페이지 31개가 있으며, HTML은 `tools/`의 생성 스크립트가 만듭니다.

> [!IMPORTANT]
> `docs/*.html`은 **생성 결과물**입니다. 직접 고치면 다음 `python3 tools/build.py` 실행 때 덮어써집니다. 직접 편집하는 파일은 `style.css`, `assets/*.js`, `config/access.json`뿐입니다(`tools/build.py` 설명).

## 한눈에 보기

| 항목 | 값 | 근거 |
|---|---|---|
| HTML 페이지 | **31개** (이동용 리다이렉트 2개 포함) | `docs/*.html` |
| 영역 | 6영역 + 공통 도구 | 루트 README "구성" |
| 브라우저 JS | `assets/` 21개 (게이트 `site.js`, 공통 `ui.js`·`viz.js`, 페이지별 모듈) | `docs/assets/*.js` |
| 생성 스크립트 | `tools/build.py`가 `build_*.py` 19단계를 차례로 실행 | `tools/build.py` `STEPS` |
| 채용 공고 원본 | `backup/` 주차 파일 5개 (2026-45 ~ 2026-49) | `backup/*.txt` |
| 워크플로 | 2개 — `build-docs.yml`(자동 재생성) · `linkcheck.yml`(주간 외부 링크 점검) | `.github/workflows/` |
| 저장 위치 | 입력값은 브라우저 `localStorage`에만 저장, 서버 전송 없음 | 루트 README "주요 기능" |
| 접근 | 접속 코드 게이트 — 코드가 아니라 **SHA-256 해시만** 저장 | `config/access.json`, `assets/site.js` |

```mermaid
pie showData
    title "페이지 수 (31)"
    "① 일" : 10
    "공통 도구 (홈·검색·진단·계획 등)" : 7
    "③ 재무" : 4
    "② 건강" : 2
    "④ 가족" : 2
    "⑤ 관계" : 2
    "⑥ 여가" : 2
    "리다이렉트" : 2
```

## 페이지 맵

| 영역 | 페이지 파일 | 무엇을 보여 주나 (`<title>`) | 페이지 JS |
|---|---|---|---|
| 공통 | `index.html` | 홈 — 과정 개요, 핵심 3트랙, 5개년 로드맵, 희망퇴직 D-day, 6영역 카드 | `dday.js`, `dashboard.js` |
| 공통 | `search.html` | 사이트 검색 — 전체 페이지·채용 공고 통합 검색 | `search-index.js`, `search.js` |
| 공통 | `program.html` | 프로그램 — 생애설계 과정 안내 | — |
| 공통 | `check.html` | 자가진단 — 6영역 30문항, 레이더 차트 | `check.js` |
| 공통 | `plan.html` | 나의 생애설계서 — A4 한 장 요약, PDF/PNG 저장 | `plan.js` |
| 공통 | `checklist.html` | 퇴직 전 체크리스트 — 4단계 34항목 | `checklist.js`, `dday.js` |
| 공통 | `backup.html` | 내 데이터 백업·복구 — JSON 내보내기·불러오기 | `backup.js` |
| ① 일 | `work.html` | 일 — 핵심 3트랙, 지원 프로그램, Job 매칭 | — |
| ① 일 | `work-company.html` · `work-public.html` · `work-school.html` | 일 · 기업 / 공공기관 / 학교 — 주차별 채용 공고 | `jobs.js` |
| ① 일 | `work-saved.html` | 일 · 관심 공고 — 북마크, D-day, `.ics` | `jobs.js` |
| ① 일 | `work-board.html` | 일 · 지원 현황 — 관심 → 서류 → 면접 → 결과 | `board.js` |
| ① 일 | `work-future.html` | 일 · 미래직업 · 인생 2막 | — |
| ① 일 | `work-tree.html` | 일 · 나무의사 — 취득 경로, 사전준비 체크리스트 | `treeprep.js` |
| ① 일 | `work-fire.html` | 일 · 소방자격 | — |
| ① 일 | `work-rural.html` | 일 · 귀촌 | — |
| ② 건강 | `health.html` · `health-tracker.html` | 건강 · 건강 검진 기록기 | `health.js` |
| ③ 재무 | `finance.html` | 재무 — 참고 기관, 재무 3대 관문 | — |
| ③ 재무 | `finance-budget.html` · `finance-pension.html` · `finance-calc.html` | 월 지출 예산표 · 연금 수령 시기 비교 · 재무 계산기 | `budget.js`, `pension.js`, `fcalc.js` |
| ④ 가족 | `family.html` · `family-tools.html` | 가족 · 가족 도구 | `family.js` |
| ⑤ 관계 | `relationship.html` · `relationship-map.html` | 관계 · 인간관계 지도 | `network.js` |
| ⑥ 여가 | `leisure.html` · `leisure-test.html` | 여가 · 여가 취향 테스트 | `leisure.js` |
| 이동 | `work-sme.html` · `work-professor.html` | 이전 주소 → 현재 페이지로 리다이렉트 | — |

모든 정상 페이지는 공통으로 `assets/site.js`(게이트) · `assets/viz.js`(시각화) · `assets/ui.js`(모바일 메뉴·목차·맨 위로)를 불러옵니다.

## 데이터 흐름

```mermaid
flowchart LR
    subgraph SRC["📥 원본"]
        BK[("backup/2026-NN.txt<br/>주차별 채용 공고")]
        PYD[("tools/*_data.py<br/>경력센터 · 체크리스트 · 건강")]
    end
    subgraph BUILD["⚙️ tools/build.py"]
        PARSE["parse.py · jobs.py<br/>공고 파싱 · 카드 렌더링"]
        STEPS["build_home · build_work · ... · build_search · build_pwa"]
        SHELL["shell.py<br/>헤더 · 푸터 · 메뉴"]
    end
    subgraph OUT["🌐 docs/"]
        HTML["*.html 31개"]
        IDX["assets/search-index.js"]
        PWA["manifest.webmanifest · sw.js"]
    end
    subgraph BROWSER["🖥️ 브라우저"]
        JS["assets/*.js 모듈"]
        LS[("localStorage<br/>입력·체크 상태")]
        GATE["site.js ↔ config/access.json<br/>해시 비교"]
    end
    BK --> PARSE --> STEPS
    PYD --> STEPS
    SHELL --> STEPS
    STEPS --> HTML
    STEPS --> IDX
    STEPS --> PWA
    HTML --> JS <--> LS
    HTML --> GATE
    subgraph CI["🤖 GitHub Actions"]
        BD["build-docs.yml<br/>backup/** · tools/** 푸시 시"]
        LC["linkcheck.yml<br/>매주 월 09:00 KST"]
    end
    BD -->|"다시 생성 후 자동 커밋"| OUT
    LC -.->|"외부 링크 점검"| HTML
```

## 5개년 로드맵 (홈 페이지가 보여 주는 흐름)

```mermaid
timeline
    title 준비 기간 2027 ~ 2031 (루트 README "56세 희망퇴직 기준")
    2027 : 기초 점검 · 연금 조회
    2028 : 자격 · 교육 · IRP
    2029 : 현금흐름 · 수령 시기
    2030 : 희망퇴직 조건 · 전직지원
    2031 : 퇴직 실행 · IRP · 건강보험 전환
```

## 기능 카드

| | 기능 | 하는 일 | 근거 |
|---|---|---|---|
| 🔎 | 채용 공고 | 주차 탭, 검색, 상세 필터(지역·직급·나이·마감 임박), D-day 배지, 북마크, 새 주차 NEW, `.ics` 내려받기 | 루트 README "주요 기능", `jobs.js` |
| 📋 | 지원 현황 보드 | 관심 공고를 단계별로 관리, 지원일·메모 기록 | `board.js` |
| 🧭 | 자가진단 | 영역별 5문항 합산, 6영역 레이더 차트, 이전 기록 겹쳐 비교 | `check.js` |
| 📝 | 생애설계서 | 다른 메뉴의 저장값을 모아 A4 한 장으로 요약 | `plan.js` |
| 💰 | 재무 도구 | 지출 예산표, 국민연금 수령 시기 비교, 자산 유지 계산기 | `budget.js`, `pension.js`, `fcalc.js` |
| 💾 | 백업·복구 | 저장값 JSON 내보내기·불러오기(선택 시 브라우저 안 암호화) | `backup.js` |
| 📴 | 오프라인·설치 | PWA — 방문 후 오프라인 열람, 홈 화면 설치 | `manifest.webmanifest`, `sw.js` |
| 🔠 | 화면 설정 | 글자 크기 3단계, 고대비 모드, 다크 모드 | 루트 README "주요 기능" |

> [!NOTE]
> 사이트 정보는 참고용이며 공고·제도·지원 요건·연락처는 바뀔 수 있습니다. 각 기관의 최신 공고를 확인하세요(루트 README).

## 어떻게 갱신하나

1. **새 주차 채용 공고**: `backup/`에 새 파일(예: `2026-50.txt`)을 넣습니다.
2. **내용·메뉴 변경**: 해당 `tools/build_*.py`(헤더·메뉴는 `tools/shell.py`)를 고칩니다.
3. 로컬에서 `python3 tools/build.py`로 `docs/`를 다시 만들고 확인합니다(`cd docs && python3 -m http.server 8000`).
4. `main`에 푸시하면 `build-docs.yml`이 같은 명령으로 다시 생성하고, 바뀐 것이 있으면 자동 커밋합니다.
5. 외부 링크는 `linkcheck.yml`이 매주 점검합니다. 로컬: `python3 tools/check_links.py --timeout 20 --workers 8`(실제로 외부 사이트에 접속).
6. **접속 코드 변경**: 새 코드의 SHA-256 해시를 `config/access.json`의 `digests` 배열에 넣습니다. 평문 코드는 올리지 마세요.

> [!TIP]
> 접속 코드 해시 계산에 `crypto.subtle`이 필요하므로 `file://`이 아니라 localhost 웹 서버로 여세요.

## 어디서부터 읽을까

1. **처음 방문** → `index.html` → `check.html`(자가진단) → `plan.html`(생애설계서).
2. **구직 중** → `work.html` → 기업/공공기관/학교 공고 → `work-saved.html` → `work-board.html`.
3. **퇴직 준비 일정** → `checklist.html` → `finance-pension.html` → `finance-calc.html`.
4. **사이트를 고치려면** → 루트 README의 "바꾸고 싶은 것 → 수정할 파일" 표 → `tools/build.py`.

## 폴더 구조

```text
docs/                         ← GitHub Pages 게시 폴더 (main /docs)
├── README.md                 ← 이 허브 문서
├── *.html                    ← 31개 페이지 (tools/ 가 생성)
├── style.css                 ← 공통 스타일 (라이트/다크 · 반응형 · 인쇄)
├── manifest.webmanifest · sw.js   ← PWA (build_pwa.py 생성)
├── config/access.json        ← 접속 코드 SHA-256 해시
└── assets/
    ├── site.js · ui.js · viz.js · viz.css
    ├── jobs.js · board.js · check.js · plan.js · dday.js · dashboard.js
    ├── search.js · search-index.js (빌드 생성)
    ├── fcalc.js · budget.js · pension.js · checklist.js · treeprep.js
    ├── health.js · family.js · network.js · leisure.js · backup.js
    └── icon.svg · icon-{32,180,512}.png
```
