"""공통 틀: 메뉴 데이터(M), 헤더(head), 푸터(FOOT)."""
import html
M=[
("work","일","① 일","조직 내 역할과 책임, 업무의 가치를 높이는 방법",
 ["조직 내 나의 역할과 책임 재정립","희망퇴직을 앞둔 50대 재직자에게 요구되는 업무 태도","경험과 전문성을 후배에게 전수하는 방법","업무의 가치를 높이는 실천 아이디어","56세 희망퇴직 이후를 고려한 직무 역량 점검"]),
("health","건강","② 건강","중장년의 건강관리법, 배우자와 함께 하는 건강관리",
 ["중장년기 주요 건강 이슈와 정기검진 체크리스트","운동·식습관·수면 관리법","마음 건강(스트레스·우울 예방) 돌보기","배우자와 함께 실천하는 건강 루틴 만들기","나의 건강 상태 자가 점검과 목표 설정"]),
("finance","재무","③ 재무","56세 희망퇴직을 대비하는 안정적 재무관리, 연금·건강보험 전환",
 ["은퇴 후 필요 생활자금 추정","국민연금·퇴직연금·개인연금 3층 연금 구조 이해","56세→65세 국민연금 공백과 희망퇴직금·IRP 이전","건강보험 피부양자·지역가입·임의계속가입 전환","재무 목표와 실행 계획 수립"]),
("family","가족","④ 가족","가족의 의미 재조명, 구성원 간의 관계 회복과 유지",
 ["나에게 가족이란 무엇인가 되돌아보기","배우자와의 관계 점검과 대화법","성장한 자녀·부모님과의 관계 회복과 유지","가족 구성원별 역할 변화 이해","가족과 함께하는 실천 계획 세우기"]),
("relationship","관계","⑤ 관계","중장년의 관계 맺기, 다양한 세대와의 관계 형성",
 ["나의 인간관계 지도 그려보기","퇴직 후에도 이어갈 관계와 새로 만들 관계","세대 차이 이해와 소통 방법","지역사회·동호회 등 새로운 관계 맺기","관계 확장을 위한 실천 계획"]),
("leisure","여가","⑥ 여가","나에게 있어 여가란?, 내게 맞는 여가생활의 선택",
 ["나에게 여가란 무엇인가","나의 성향과 취향에 맞는 여가 탐색","혼자서도 함께도 즐기는 여가 활동","여가와 학습·봉사·사회참여의 연결","퇴직 전 시작할 여가 실천 계획"]),
]
ICON={"work":"💼","health":"🩺","finance":"💰","family":"👪","relationship":"🤝","leisure":"🌿"}
SUBS=[("work-company","기업"),("work-public","공공기관"),("work-school","학교"),("work-saved","★ 관심공고"),("work-board","📋 지원현황"),("work-future","🧭 미래직업"),("work-tree","🌳 나무의사"),("work-fire","🚒 소방자격"),("work-rural","귀촌")]
def subnav(cur):
    return '<div class="sub">'+''.join(f'<a href="{k}.html"{" class=on" if k==cur else ""}>{n}</a>' for k,n in SUBS)+'</div>'
def head(title,cur):
    def a(href,label,key,cls=""):
        cur_attr=' aria-current="page"' if key==cur else ''
        return f'<a{(" class="+chr(34)+cls+chr(34)) if cls else ""} href="{href}"{cur_attr}>{label}</a>'
    nav=a("index.html","홈","index")
    for k,n,*_ in M: nav+=a(k+".html",f'<span aria-hidden="true">{ICON[k]}</span> {n}',k if not k=="work" else ("work" if not cur.startswith("work") else cur))
    nav+='<span class="sep" aria-hidden="true"></span>'+a("program.html","프로그램","program","extra")+a("check.html","자가진단","check","extra")+a("checklist.html","체크리스트","checklist","extra")
    return f"""<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="56세 희망퇴직(2031년)을 준비하는 재직자를 위한 생애설계 자문 포털: 일·건강·재무·가족·관계·여가 정보와 5개년 준비 로드맵·전직·재취업 지원">
<meta name="theme-color" content="#1b4f8a"><meta name="robots" content="noindex">
<title>{title} | 생애설계 자문 포털</title>
<link rel="icon" type="image/svg+xml" href="assets/icon.svg"><link rel="icon" type="image/png" sizes="32x32" href="assets/icon-32.png"><link rel="apple-touch-icon" href="assets/icon-180.png">
<link rel="manifest" href="manifest.webmanifest"><link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"><link rel="stylesheet" href="style.css"><link rel="stylesheet" href="assets/viz.css"><script src="assets/site.js"></script><script src="assets/viz.js" defer></script><script src="assets/ui.js" defer></script></head><body>
<a class="skip" href="#main">본문 바로가기</a>
<header class="site-header"><div class="wrap bar"><a class="brand" href="index.html"><img class="logo" src="assets/icon.svg" alt="" width="42" height="42"><span class="bt"><b>생애설계 자문 포털</b><small>56세 희망퇴직 생애설계</small></span></a>
<a class="hsearch" href="search.html" aria-label="사이트 검색" title="사이트 검색">🔍</a>
<button class="navtoggle" type="button" aria-expanded="false" aria-controls="nav">메뉴</button>
<nav id="nav" aria-label="주 메뉴">{nav}</nav></div></header>
<main id="main" class="wrap">
"""
def _foot():
    area=''.join(f'<a href="{k}.html">{n}</a>' for k,n,*_ in M)
    return f"""</main>
<footer class="site-footer"><div class="wrap fgrid">
<div><b>생애설계 자문 포털</b><p>56세 희망퇴직(2031년)을 준비하는 재직자를 위한 생애설계 · 전직 · 재취업 정보 공간입니다. 초대받은 분들을 위한 안내 자료이며 일반 공개용이 아닙니다.</p></div>
<div><b>인생 6영역</b><div class="flinks">{area}</div></div>
<div><b>바로가기</b><div class="flinks"><a href="program.html">프로그램 안내</a><a href="check.html">자가진단</a><a href="checklist.html">퇴직 전 체크리스트</a><a href="search.html">사이트 검색</a><a href="finance-calc.html">재무 계산기</a><a href="finance-pension.html">연금 수령 시기 비교</a><a href="finance-budget.html">월 지출 예산표</a><a href="health-tracker.html">건강 검진 기록기</a><a href="family-tools.html">가족 도구</a><a href="relationship-map.html">인간관계 지도</a><a href="leisure-test.html">여가 취향 테스트</a><a href="plan.html">나의 생애설계서</a><a href="backup.html">데이터 백업·복구</a><a href="work-future.html">미래직업 · 인생 2막</a><a href="work-tree.html">🌳 나무의사</a><a href="work-fire.html">소방자격</a><a href="work-company.html">기업 채용</a><a href="work-public.html">공공기관 채용</a><a href="work-school.html">학교 채용</a></div></div>
</div><div class="wrap fine">본 포털의 정보는 참고용입니다. 공고·제도·연락처는 변경될 수 있으니 각 기관의 최신 공고와 공식 안내를 확인하시기 바랍니다.</div></footer>
</body></html>
"""
FOOT=_foot()
