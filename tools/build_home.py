"""홈(index.html)과 6개 영역 기본 페이지 생성."""
import html, os
from paths import DOCS
from shell import M, ICON, head, FOOT
from jobs import load
from checklist_data import PHASES
from health_data import ITEMS as HITEMS
import json
os.chdir(DOCS)

_D=load(); _w=sorted(_D)[-1]
_cnt={s:sum(1 for e in _D[_w] if e["sect"]==s) for s in ("기업","공공기관","학교")}
areas=''.join(f'<a class="acard" href="{k}.html"><span class="ic" aria-hidden="true">{ICON[k]}</span><span class="an">{no}</span><h3>{n}</h3><p>{sub}</p><span class="go">자세히 보기 →</span></a>' for k,n,no,sub,_ in M)
open("index.html","w").write(head("홈","index")+f"""<section class="hero">
<p class="eyebrow">55세 생애설계과정</p>
<h1>정년 이후의 삶, 지금부터 준비하는<br>생애설계 자문 포털</h1>
<p class="hero-lead">일 · 건강 · 재무 · 가족 · 관계 · 여가, 인생 6영역의 준비 상태를 점검하고 정년퇴직 전까지의 목표와 실천 계획을 세웁니다.</p>
<div class="hero-cta"><a class="btn primary" href="check.html">📝 자가진단 시작하기</a><a class="btn" href="checklist.html">✅ 퇴직 전 체크리스트</a><a class="btn" href="program.html">🎓 프로그램 안내</a><a class="btn" href="work.html">💼 전직 · 채용 정보</a></div>
</section>
<section class="facts" aria-label="과정 개요"><div><span>대상</span><b>55세 재직자</b><small>당해년 기준</small></div><div><span>목표</span><b>6영역 준비 점검 · 계획 수립</b><small>정년퇴직 전까지</small></div></section>
<section class="dday-card card" id="dday" aria-label="퇴직 D-day"><div class="dd-main"><span class="dd-l">퇴직 D-day</span><b class="dd-n" id="dd-n">—</b><span class="dd-s" id="dd-s"></span></div>
<div class="dd-side"><label class="pn">퇴직 예정일 <input type="date" id="dd-date"></label><p class="note" id="dd-p"></p></div></section>
<script type="application/json" id="dd-phases">{json.dumps([{'id':a,'title':b,'n':len(d),'items':[{'id':a+'-'+i[0],'text':i[2]} for i in d]} for a,b,c,d in PHASES],ensure_ascii=False)}</script>
<section id="dash" aria-label="나의 현황"></section>
<script type="application/json" id="dash-health">{json.dumps([{"id":i[0],"months":i[2]} for i in HITEMS])}</script>
<h2 class="sec">인생 6영역</h2><p class="sec-sub">영역별로 핵심 내용과 참고 기관·정보 채널을 확인하세요.</p>
<div class="agrid">{areas}</div>
<h2 class="sec">자주 쓰는 도구</h2><p class="sec-sub">준비 점검부터 계산·기록까지, 바로 열어 쓸 수 있는 도구입니다.</p>
<div class="ql">
<a href="check.html"><span aria-hidden="true">📝</span><b>6영역 자가진단</b><small>30문항으로 준비 상태 점검</small></a>
<a href="plan.html"><span aria-hidden="true">📄</span><b>나의 생애설계서</b><small>진단·목표·계획을 A4 한 장으로</small></a>
<a href="checklist.html"><span aria-hidden="true">✅</span><b>퇴직 전 체크리스트</b><small>연차별 할 일과 진행률</small></a>
<a href="finance-calc.html"><span aria-hidden="true">🧮</span><b>은퇴 자산 계산기</b><small>자산 유지 시뮬레이션</small></a>
<a href="finance-pension.html"><span aria-hidden="true">💰</span><b>연금 수령 비교</b><small>조기·정상·연기 수령 비교</small></a>
<a href="finance-budget.html"><span aria-hidden="true">📊</span><b>월 지출 예산표</b><small>은퇴 후 생활비 계획</small></a>
<a href="health-tracker.html"><span aria-hidden="true">🩺</span><b>건강 검진 기록기</b><small>검진·접종 주기와 다음 예정일</small></a>
<a href="family-tools.html"><span aria-hidden="true">👪</span><b>가족 도구</b><small>배우자 대화 질문지·돌봄 계획</small></a>
<a href="relationship-map.html"><span aria-hidden="true">🤝</span><b>인간관계 지도</b><small>퇴직 후 이어갈 관계 정리</small></a>
<a href="leisure-test.html"><span aria-hidden="true">🌿</span><b>여가 취향 테스트</b><small>10문항 성향 프로필과 추천</small></a>
<a href="work-board.html"><span aria-hidden="true">📋</span><b>지원 현황 보드</b><small>지원한 공고 진행 상태 관리</small></a>
<a href="work-saved.html"><span aria-hidden="true">⭐</span><b>관심 공고</b><small>북마크한 공고 마감순 보기</small></a>
<a href="work-future.html"><span aria-hidden="true">🧭</span><b>미래직업 · 인생 2막</b><small>8종 팩트체크 분석과 3트랙 로드맵</small></a>
</div>
<h2 class="sec">전직 · 재취업 정보</h2><p class="sec-sub">최신 {_w.split('-')[1]}주차 공고 기준 · 주차별로 지난 공고도 볼 수 있습니다.</p>
<div class="agrid three">
<a class="acard flat" href="work-company.html"><h3>기업 채용</h3><p class="big">{_cnt['기업']}<small>건</small></p><span class="go">공고 보기 →</span></a>
<a class="acard flat" href="work-public.html"><h3>공공기관 채용</h3><p class="big">{_cnt['공공기관']}<small>건</small></p><span class="go">공고 보기 →</span></a>
<a class="acard flat" href="work-school.html"><h3>학교 · 산학교수</h3><p class="big">{_cnt['학교']}<small>건</small></p><span class="go">공고 보기 →</span></a>
</div>
<h2 class="sec">이용 안내</h2>
<div class="callout"><ul><li>이 포털은 초대받은 분들을 위한 정보 공간입니다. 접속 코드는 안내받은 분께만 공유해 주세요.</li><li>정보는 참고용이며, 공고·지원 요건·연락처는 변경될 수 있으니 반드시 각 기관의 최신 공고를 확인하세요.</li><li>자가진단 입력 내용은 사용 중인 브라우저에만 저장되고 서버로 전송되지 않습니다.</li></ul></div>
<script src="assets/dday.js"></script><script src="assets/dashboard.js"></script>"""+FOOT)
for i,(k,n,no,sub,items) in enumerate(M):
    li=''.join(f'<li>{html.escape(x)}</li>' for x in items)
    p=f'<a href="{M[i-1][0]}.html">← {M[i-1][1]}</a>' if i>0 else '<a href="index.html">← 홈</a>'
    nx=f'<a href="{M[i+1][0]}.html">{M[i+1][1]} →</a>' if i<5 else '<a href="index.html">홈 →</a>'
    open(k+".html","w").write(head(n,k)+f"""<h1>{no} {n}</h1><p class="lead">{sub}</p>
<div class="card"><h2 style="margin-top:0">주요 컨텐츠</h2><ul>{li}</ul></div>
<div class="pager">{p}{nx}</div>"""+FOOT)
