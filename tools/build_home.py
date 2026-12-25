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
# 홈 최상단 배너: ChatGPT 공개 경과일 + AI 가속 인사이트(정적 값은 2026-12-20 기준, 아래 스크립트가 매일 재계산)
AI_BANNER = """<section class="aihero" id="ai-accel" aria-labelledby="ai-accel-title">
<p class="ai-tag"><span aria-hidden="true">⏳</span> AI 가속 · ChatGPT 출시 경과</p>
<h2 class="ai-title" id="ai-accel-title">앞으로의 4년은 과거 40년만큼의 변화</h2>
<p class="ai-lead">ChatGPT가 세상에 공개된 지 불과 <b id="ai-lead-span">4년 20일</b> 만에 수많은 영역에서 AI가 사람을 압도하고 있습니다. 이 속도는 <strong>앞으로의 4년이 과거 40년만큼의 변화</strong>가 될 수 있음을 뜻합니다.</p>
<div class="ai-stats">
<div class="ai-stat"><span>ChatGPT 최초 공개일</span><b>2022.11.30</b><small>미국 기준</small></div>
<div class="ai-stat"><span>출시 후 경과 일수</span><b><span id="ai-days">1,481</span>일</b><small>출시일을 1일째로 계산하면 <span id="ai-dayno">1,482</span>일째</small></div>
<div class="ai-stat"><span>출시 후 기간</span><b id="ai-span">4년 20일</b><small>연수 환산 <span id="ai-years">약 4.06년</span></small></div>
</div>
<p class="ai-cta"><a class="btn primary" href="work-future.html">🧭 미래직업 · 인생 2막 보기</a></p>
<script>
(function(){
  var R=Date.UTC(2022,10,30),DAY=864e5,now=new Date(),ymd;
  try{
    var o={};new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Seoul",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now).forEach(function(x){o[x.type]=x.value});
    ymd=Date.UTC(+o.year,+o.month-1,+o.day);
  }catch(e){ymd=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())}
  var days=Math.floor((ymd-R)/DAY);
  if(!(days>=0))return;
  var yrs=new Date(ymd).getUTCFullYear()-2022,anniv=Date.UTC(2022+yrs,10,30);
  if(anniv>ymd){yrs--;anniv=Date.UTC(2022+yrs,10,30)}
  var rem=Math.round((ymd-anniv)/DAY),span=yrs?(yrs+"년"+(rem?" "+rem+"일":"")):(rem+"일");
  var set=function(id,v){var el=document.getElementById(id);if(el)el.textContent=v};
  set("ai-days",days.toLocaleString("en-US"));
  set("ai-dayno",(days+1).toLocaleString("en-US"));
  set("ai-span",span);set("ai-lead-span",span);
  set("ai-years","약 "+(days/365).toFixed(2)+"년");
})();
</script>
</section>
"""
ROADMAP56 = """<section class="card" id="roadmap56" aria-labelledby="roadmap56-h"><h2 id="roadmap56-h" style="margin-top:0">🗓 56세 희망퇴직 5개년 준비 로드맵 (2027–2031)</h2>
<p class="note">1975년생 · 2031년 만 56세 희망퇴직 목표 · 4~5년 준비 기간 기준입니다.</p>
<div class="tw"><table><thead><tr><th>연도 (나이)</th><th>핵심 과제</th><th>재무 · 제도 체크</th></tr></thead><tbody>
<tr><td><b>2027</b> (만 52세)</td><td>6영역 자가진단·경력 정리, 자격·훈련 탐색(제2직업 후보 포함), 배우자와 은퇴 후 삶 대화</td><td>국민연금·퇴직연금·개인연금 예상액 조회, 은퇴 후 생활비 추정, 비상자금 목표</td></tr>
<tr><td><b>2028</b> (만 53세)</td><td>자격·교육 본격 진행, 전직·재취업 공고 점검, 직장 밖 네트워크 형성</td><td>IRP·연금저축 납입과 세액공제 한도 점검</td></tr>
<tr><td><b>2029</b> (만 54세)</td><td>퇴직 후 12개월 현금흐름표, 재취업·제2직업 준비, 주거·보험 정리</td><td>국민연금 수령 시기 결정(1975년생 정상 65세, 조기 최초 60세)</td></tr>
<tr><td><b>2030</b> (만 55세)</td><td>희망퇴직 조건·시점 확인, 업무 인수인계, 전직지원 프로그램 확인</td><td>희망퇴직금 수령 방식(IRP 이전·직접 수령) 세금 검토, 건강보험 전환 사전 상담</td></tr>
<tr><td><b>2031</b> (만 56세)</td><td>희망퇴직 실행, 제2직업·하이브리드 착수, 첫 3개월 일과표</td><td>퇴직금 IRP 이전·건강보험 임의계속가입(퇴직 후 2개월 내 신청, 최대 36개월)·실업급여 요건 확인</td></tr>
</tbody></table></div>
<div class="callout"><ul>
<li><b>국민연금 공백</b> — 1975년생 정상 수급 개시 연령은 65세입니다. 56세 희망퇴직 시 정상 수급까지 <b>9년(108개월)</b>, 조기 수령(최초 60세, 감액)해도 4년의 공백이 생깁니다.</li>
<li><b>희망퇴직금·IRP</b> — 직접 수령과 IRP 이전(과세이연, 55세 이후 연금 수령 시 퇴직소득세 감면)을 세금·현금흐름을 놓고 비교합니다. 개인·퇴직연금은 55세 이상부터 연금으로 받을 수 있습니다.</li>
<li><b>건강보험</b> — 퇴직 후 피부양자 가능 여부를 먼저 확인하고, 안 되면 지역가입 전환 또는 <b>임의계속가입</b>(퇴직 전 보험료 기준, 최대 36개월)을 검토합니다. 요건·기한은 국민건강보험공단 최신 안내를 확인하세요.</li>
</ul></div>
<p class="note">자세한 실행표는 <a href="checklist.html">퇴직 전 체크리스트</a> · <a href="finance-calc.html">재무 계산기</a> · <a href="finance-pension.html">연금 수령 비교</a> · <a href="work-future.html#masterplan">56세 AI × 나무의사 마스터플랜</a> · <a href="work-future.html#prep">나무의사 현장직·주곡리 사전준비 체크리스트</a> · <a href="work-fire.html">소방자격 · 56세 병행 로드맵</a>에서 이어서 확인할 수 있습니다.</p></section>"""

open("index.html","w").write(head("홈","index")+AI_BANNER+f"""<section class="hero">
<p class="eyebrow">56세 희망퇴직 생애설계 · 2031</p>
<h1>56세 희망퇴직, 지금부터 준비하는<br>생애설계 자문 포털</h1>
<p class="hero-lead">1975년생 · 2031년 만 56세 희망퇴직을 목표로, 4~5년 준비 기간(2027~2031) 동안 일 · 건강 · 재무 · 가족 · 관계 · 여가 인생 6영역의 준비 상태를 점검하고 목표와 실천 계획을 세웁니다.</p>
<div class="hero-cta"><a class="btn primary" href="check.html">📝 자가진단 시작하기</a><a class="btn" href="checklist.html">✅ 퇴직 전 체크리스트</a><a class="btn" href="program.html">🎓 프로그램 안내</a><a class="btn" href="work.html">💼 전직 · 채용 정보</a></div>
</section>
<section class="facts" aria-label="과정 개요"><div><span>대상</span><b>56세 희망퇴직 예정 재직자</b><small>1975년생 · 2031년 목표</small></div><div><span>목표</span><b>6영역 준비 점검 · 5개년 계획</b><small>2027~2031 · 4~5년 준비</small></div></section>
<section class="dday-card card" id="dday" aria-label="희망퇴직 D-day"><div class="dd-main"><span class="dd-l">희망퇴직 D-day</span><b class="dd-n" id="dd-n">—</b><span class="dd-s" id="dd-s"></span></div>
<div class="dd-side"><label class="pn">희망퇴직 예정일 <input type="date" id="dd-date"></label><p class="note" id="dd-p"></p></div></section>
{ROADMAP56}
<script type="application/json" id="dd-phases">{json.dumps([{'id':a,'title':b,'n':len(d),'items':[{'id':a+'-'+i[0],'text':i[2]} for i in d]} for a,b,c,d in PHASES],ensure_ascii=False)}</script>
<section id="dash" aria-label="나의 현황"></section>
<script type="application/json" id="dash-health">{json.dumps([{"id":i[0],"months":i[2]} for i in HITEMS])}</script>
<h2 class="sec">인생 6영역</h2><p class="sec-sub">영역별로 핵심 내용과 참고 기관·정보 채널을 확인하세요.</p>
<div class="agrid">{areas}</div>
<h2 class="sec">자주 쓰는 도구</h2><p class="sec-sub">준비 점검부터 계산·기록까지, 바로 열어 쓸 수 있는 도구입니다.</p>
<div class="ql">
<a href="check.html"><span aria-hidden="true">📝</span><b>6영역 자가진단</b><small>30문항으로 준비 상태 점검</small></a>
<a href="plan.html"><span aria-hidden="true">📄</span><b>나의 생애설계서</b><small>진단·목표·계획을 A4 한 장으로</small></a>
<a href="checklist.html"><span aria-hidden="true">✅</span><b>퇴직 전 체크리스트</b><small>2027~2031 연차별 할 일과 진행률</small></a>
<a href="finance-calc.html"><span aria-hidden="true">🧮</span><b>은퇴 자산 계산기</b><small>자산 유지 시뮬레이션</small></a>
<a href="finance-pension.html"><span aria-hidden="true">💰</span><b>연금 수령 비교</b><small>조기·정상·연기 수령 비교</small></a>
<a href="finance-budget.html"><span aria-hidden="true">📊</span><b>월 지출 예산표</b><small>은퇴 후 생활비 계획</small></a>
<a href="health-tracker.html"><span aria-hidden="true">🩺</span><b>건강 검진 기록기</b><small>검진·접종 주기와 다음 예정일</small></a>
<a href="family-tools.html"><span aria-hidden="true">👪</span><b>가족 도구</b><small>배우자 대화 질문지·돌봄 계획</small></a>
<a href="relationship-map.html"><span aria-hidden="true">🤝</span><b>인간관계 지도</b><small>퇴직 후 이어갈 관계 정리</small></a>
<a href="leisure-test.html"><span aria-hidden="true">🌿</span><b>여가 취향 테스트</b><small>10문항 성향 프로필과 추천</small></a>
<a href="work-board.html"><span aria-hidden="true">📋</span><b>지원 현황 보드</b><small>지원한 공고 진행 상태 관리</small></a>
<a href="work-saved.html"><span aria-hidden="true">⭐</span><b>관심 공고</b><small>북마크한 공고 마감순 보기</small></a>
<a href="work-future.html"><span aria-hidden="true">🧭</span><b>미래직업 · 인생 2막</b><small>3트랙 로드맵 · 나무의사 IT학·석·박사 최단경로</small></a>
<a href="work-fire.html"><span aria-hidden="true">🚒</span><b>소방자격</b><small>소방안전관리자 1급 · 소방설비기사 비교</small></a>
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
