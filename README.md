<p align="center">
  <img src="docs/assets/icon-512.png" alt="생애설계 자문 포털 아이콘" width="128" height="128">
</p>

<h1 align="center">생애설계 자문 포털</h1>

<p align="center">
  55세 재직자를 위한 생애설계 · 전직 · 재취업 정보 포털<br>
  <sub>55세 생애설계과정 · 정적 웹사이트 (GitHub Pages)</sub>
</p>

---

## 소개

**55세 생애설계과정**(대상: 55세 재직자)의 참가자와 초대받은 분들을 위한 정보 공간입니다.
인생 6영역(일 · 건강 · 재무 · 가족 · 관계 · 여가)의 준비 상태를 점검하고, 정년퇴직 전까지의 영역별 목표와 실천 계획을 세우도록 돕습니다.

> 이 사이트의 정보는 **참고용**입니다. 공고 · 제도 · 지원 요건 · 연락처는 변경될 수 있으므로 각 기관의 최신 공고와 공식 안내를 확인하세요.

## 구성

모든 페이지는 `docs/` 아래의 정적 HTML이며, 각 주소로 바로 접속할 수 있습니다.

| 메뉴 | 페이지 | 내용 |
| --- | --- | --- |
| 검색 | `search.html` | 전체 페이지 · 채용 공고 통합 검색, 영역별 필터(결과 수 표시), 검색어가 주소에 반영 |
| 홈 | `index.html` | 과정 개요, **퇴직 D-day**(예정일 입력 → 지금 권장 체크리스트 단계), 6영역 카드, 채용 공고 현황 |
| ① 일 | `work.html` | 영역 소개, **Job 매칭**(전직 네트워크·전직대안) |
| └ 기업 | `work-company.html` | 기업 경력 채용 공고(주차별) + 재취업 정보 채널 |
| └ 공공기관 | `work-public.html` | 공공기관 채용 공고(주차별) |
| └ 학교 | `work-school.html` | 대학 산학교수 등 학교 채용 공고(주차별) |
| └ 관심공고 | `work-saved.html` | 북마크(☆)한 공고를 D-day · 마감 임박순으로 모아 보기, 마감일 `.ics` 내려받기 |
| └ 미래직업 | `work-future.html` | 「10년 후에도 생존·성장 가능한 직종」 팩트체크 인포그래픽 8종 교차 분석, AI·데이터·거버넌스 / 산업안전·재난관리 / 수목관리(나무의사) 3트랙 인생 2막 로드맵 |
| └ 귀촌 | `work-rural.html` | 귀농 · 귀촌 · 귀어 정책, 교육기관, 준비 안내 |
| ② 건강 | `health.html` | 건강 주제 14선, 참고 기관 |
| └ 검진 기록기 | `health-tracker.html` | 검진·접종 기록, 다음 예정일·상태, `.ics`, BMI·허리둘레·운동량 점검 |
| ③ 재무 | `finance.html` | 연금 · 재무 관련 참고 기관 |
| └ 지출 예산표 | `finance-budget.html` | 은퇴 후 월 지출을 항목별로 짜고 필수·선택 비중, 연금 소득 충당률 확인, 재무 계산기 연동 |
| └ 연금 비교 | `finance-pension.html` | 국민연금 조기 · 정상 · 연기 수령 비교(월액 · 누적 · 손익분기), 재무 계산기 연동 |
| └ 계산기 | `finance-calc.html` | 은퇴 후 자산 유지 시뮬레이션(오늘 가치 기준), 부족분 해소 방법 제안 |
| ④ 가족 | `family.html` | 가족 관계 · 상담 · 법률 참고 기관 |
| └ 가족 도구 | `family-tools.html` | 배우자와 은퇴 후 삶 대화 질문지(비교·조율 질문 정리), 부모님 돌봄 계획표 |
| ⑤ 관계 | `relationship.html` | 관계 맺기 · 봉사 · 학습 참고 기관 |
| └ 인간관계 지도 | `relationship-map.html` | 가까운 사람을 동심원에 배치, 퇴직 후 이어갈·새로 만들 관계 요약 |
| ⑥ 여가 | `leisure.html` | 여행 · 문화 · 체력 참고 기관 |
| └ 취향 테스트 | `leisure-test.html` | 10문항 여가 성향 프로필과 활동 추천, 관심 활동 저장, 지역 검색 링크 |
| 프로그램 | `program.html` | 퇴직(확정)자 / 재직자 대상 생애설계 과정 안내 |
| 자가진단 | `check.html` | 6영역 30문항 자가진단, 목표 · 실천 계획 작성 |
| 생애설계서 | `plan.html` | 자가진단 · 목표 · 체크리스트 · 재무 결과를 A4 한 장으로 요약, PDF 저장/인쇄 · PNG 이미지 저장 |
| 백업 · 복구 | `backup.html` | 저장된 입력값을 JSON 파일로 내보내기 · 불러오기 · 삭제 |
| 체크리스트 | `checklist.html` | 퇴직 전 시기별(4단계 · 32항목) 준비 체크리스트, 영역 필터 · 진행률 · 인쇄 |

`work-sme.html`, `work-professor.html`은 이전 주소를 위한 이동(redirect) 페이지입니다.

## 폴더 구조

```text
.
├── README.md
├── backup/                 # 주차별 채용 공고 원본 텍스트 (2026-45 ~ 2026-49)
├── .github/workflows/      # linkcheck.yml(주간 외부 링크 점검) · build-docs.yml(backup/tools 변경 시 docs 자동 재생성)
├── tools/                  # docs/ 의 HTML을 만드는 생성 스크립트 (Python 3, 표준 라이브러리만 사용)
│   ├── build.py            #   전체 다시 생성 (진입점)
│   ├── shell.py            #   공통 헤더/푸터, 메뉴 데이터
│   ├── build_home.py · build_work.py · build_future.py · build_areas.py · build_program.py · build_checklist.py · build_fcalc.py · build_plan.py · build_backup.py · build_pension.py · build_budget.py · build_health.py · build_family.py · build_network.py · build_leisure.py · build_search.py · build_pwa.py · check_links.py(링크 점검)
│   ├── parse.py · jobs.py  #   backup/*.txt 파싱 · 채용 공고 카드 렌더링
│   └── make_icon.py · render_icon.js   # 아이콘 SVG/PNG 생성
└── docs/                   # GitHub Pages 게시 폴더
    ├── *.html              # 각 메뉴 페이지
    ├── style.css           # 공통 스타일 (라이트/다크, 반응형, 인쇄)
    ├── config/
    │   └── access.json     # 접속 코드의 SHA-256 해시 (평문 없음)
    └── assets/
        ├── site.js         # 접속 코드 게이트: initAuth() / unlock()
        ├── ui.js           # 모바일 메뉴, 페이지 목차, 표 라벨, 맨 위로
        ├── jobs.js         # 채용 공고 주차 탭 · 검색 · 마감 숨기기
        ├── check.js        # 자가진단 (결과는 브라우저 localStorage에만 저장)
        ├── plan.js         # 나의 생애설계서 (다른 메뉴의 저장값을 모아 A4 한 장으로)
        ├── dday.js         # 퇴직 D-day 카운터 · 체크리스트 권장 단계 (예정일은 localStorage에만 저장)
        ├── search.js · search-index.js   # 사이트 검색 (색인은 빌드 시 자동 생성)
        ├── fcalc.js        # 재무 계산기 (입력값은 localStorage에만 저장)
        ├── checklist.js    # 퇴직 전 체크리스트 (체크 상태는 localStorage에만 저장)
        ├── icon.svg        # 대표 아이콘 (원본)
        └── icon-{32,180,512}.png
```

## 주요 기능

- **접속 코드 게이트**: 모든 페이지에서 `assets/site.js`가 코드를 입력받아 브라우저에서 SHA-256으로 해시한 뒤 `config/access.json`의 `digests`와 비교합니다. 일치하면 `sessionStorage`에 허용 상태를 기록합니다(탭을 닫으면 해제).
- **채용 공고**: 주차별 탭, 키워드 검색, **상세 필터**(지역 · 직급 · 내 나이 · 마감 임박), 마감된 공고 자동 표시 · 숨기기, **D-day 배지**(D-3 이내 강조), **마감 임박순 정렬**, **관심 공고 북마크**(☆, 브라우저 localStorage에만 저장), **새 주차 NEW 배지**, **마감일 `.ics` 내려받기**(공고별 📅 · 관심 공고 일괄, 3일 전·하루 전 알림).
- **자가진단**: 영역별 5문항(1~5점) 합산, **6영역 레이더 차트**(양호 기준선 · 이전 기록 겹쳐 비교), 영역별 목표 · 실천 계획 작성, 인쇄/PDF 저장. 입력값은 서버로 전송되지 않습니다.
- **오프라인 · 설치(PWA)**: `manifest.webmanifest` + `sw.js`(빌드 시 자동 생성). 방문 후에는 인터넷이 없어도 열리고, 홈 화면에 설치할 수 있습니다(https 필요). 온라인에서는 항상 최신 내용을 받습니다.
- **화면 설정**: 헤더의 "가" 버튼에서 글자 크기(보통·크게·아주 크게)와 고대비 모드를 고르고, 설정은 이 브라우저에 기억합니다.
- **반응형 · 접근성**: 모바일 메뉴, 표의 카드형 전환, 다크 모드, 키보드 포커스 표시, 본문 바로가기.

## 로컬에서 실행

접속 코드 해시 계산에 `crypto.subtle`이 필요하므로 `file://`이 아니라 **로컬 웹 서버(localhost)** 로 여세요.

```bash
cd docs
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000/ 접속
```

## 배포 (GitHub Pages)

1. 저장소 **Settings → Pages**로 이동합니다.
2. **Source**를 `Deploy from a branch`로, **Branch**를 `main`, 폴더를 `/docs`로 지정하고 **Save**합니다.
3. 잠시 후 `https://<사용자명>.github.io/<저장소명>/`에서 접속할 수 있습니다.

## 접속 코드 변경

코드를 바꾸려면 새 코드의 SHA-256 해시를 만들어 `docs/config/access.json`의 `digests` 배열에 넣습니다. 평문 코드는 저장소에 올리지 마세요.

```bash
printf %s '새로운코드' | sha256sum
```

## 페이지 다시 만들기

`docs/*.html`은 `tools/`의 스크립트로 생성됩니다. 내용이나 메뉴를 바꿀 때는 스크립트를 수정한 뒤 다시 생성하세요. (HTML을 직접 고치면 다음 생성 때 덮어써집니다.)

```bash
python3 tools/build.py
```

| 바꾸고 싶은 것 | 수정할 파일 |
| --- | --- |
| 헤더 · 푸터 · 메뉴 이름/소개 | `tools/shell.py` |
| 홈 화면 | `tools/build_home.py` |
| 일 메뉴(기업 · 공공기관 · 학교 · 귀촌 · Job 매칭) | `tools/build_work.py` |
| 미래직업 · 인생 2막(8종 팩트체크 분석 · 3트랙 로드맵) | `tools/build_future.py` |
| 건강 주제, 재무 · 가족 · 관계 · 여가 참고 기관, 자가진단 페이지 | `tools/build_areas.py` |
| 프로그램 안내 | `tools/build_program.py` |
| 스타일 · 동작 | `docs/style.css`, `docs/assets/*.js` (직접 편집) |

## 채용 공고 데이터

`backup/`의 주차별 텍스트 파일(`2026-45.txt` 등)이 공고의 원본이며, 현재 `work-company.html` · `work-public.html` · `work-school.html`에 반영되어 있습니다.
새 주차 파일(예: `2026-50.txt`)을 `backup/`에 넣고 `python3 tools/build.py`를 실행하면 주차 탭에 자동으로 추가됩니다.
원본은 표를 텍스트로 옮긴 형식이라 구인처가 여러 포지션을 가진 경우 근무지 · 연령 등이 일부 어긋나 보일 수 있습니다. 공고의 `[접속]` 링크는 원본에 주소가 없어 연결되어 있지 않습니다.

## 알려둘 점

- 접속 코드 게이트는 **정적 사이트의 간단한 접근 제한**입니다. 해시가 클라이언트에 공개되고 검사도 브라우저에서 이루어지므로 **진짜 보안 경계로 사용하지 마세요.** 민감한 정보는 올리지 않는 것을 전제로 합니다.
- 모든 페이지에 `noindex`가 설정되어 검색엔진 색인을 요청하지 않습니다.
- 건강 · 재무 등 일반 정보는 진단 · 상담 · 투자 권유를 대신하지 않습니다.


## 홈 대시보드 · 첫 방문 온보딩
- 홈에서 퇴직 예정일·가족·관심 영역 3가지를 선택 입력(`life-plan-profile-v1`)하면, 자가진단·체크리스트·재무·검진·관심 공고 현황과 '오늘 해 볼 일'을 보여 줍니다. 모든 값은 브라우저에만 저장됩니다.

## 암호화 백업 · 백업 알림
- 백업 시 비밀번호(8자 이상)를 지정하면 Web Crypto(PBKDF2-SHA256 25만 회 + AES-GCM-256)로 브라우저 안에서 암호화합니다. 비밀번호는 저장·전송되지 않으며 분실 시 복구할 수 없습니다.
- 데이터가 있는데 백업한 적이 없거나 마지막 백업이 30일 지났으면 홈에 알림이 표시됩니다.

## 지원 현황 보드
- `work-board.html`: 관심 공고(☆)가 자동으로 '관심' 칸에 담기고, ◀ ▶로 서류→면접→결과 단계 이동, 지원일·결과·메모 기록(`life-plan-board-v1`, 백업 대상). 직접 입력 추가·삭제 가능.

## 재무 시나리오 비교
- 재무 계산기 결과에 낙관·기준·비관(수익률 ±1.5%p, 물가 −0.5/+1.0%p, 생활비 95/110%) 비교 차트·표와 자산 소진 나이를 표시합니다. 단순 모의 계산이며 투자 권유가 아닙니다.
