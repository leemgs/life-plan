"""퇴직 전 체크리스트(checklist.html) 생성. 항목 체크 상태는 브라우저(localStorage)에만 저장됩니다."""
import os, html
from paths import DOCS
from shell import head, FOOT, ICON
os.chdir(DOCS)
E=html.escape

# (단계 id, 제목, 설명, [(항목 id, 영역 key, 내용, 도움말)])
PHASES=[
("p1","지금 ~ 56세","현황을 파악하고 방향을 잡는 단계",[
 ("selfcheck","work","6영역 자가진단을 완료하고 영역별 목표를 적는다","자가진단 페이지에서 결과 확인 후 인쇄 · 저장"),
 ("career","work","내 경력·전문성을 한 장으로 정리한다(경력기술서)","후배 전수 자료와 전직 지원서의 기초"),
 ("cost","finance","은퇴 후 월 필요 생활비를 추정한다","현재 지출 내역 기준으로 항목별 산출"),
 ("pension","finance","국민연금·퇴직연금·개인연금 예상 수령액을 조회한다","국민연금공단(내연금)·퇴직연금 사업자 앱에서 확인"),
 ("asset","finance","자산·부채 현황표를 작성한다","부동산·금융자산·대출·보증 포함"),
 ("checkup","health","최근 2년 이내 정기 건강검진을 받았는지 확인한다","국가검진·암검진 대상 여부 확인"),
 ("spouse","family","배우자와 은퇴 후 삶에 대해 대화한다","거주지·일·여가·생활비를 함께 이야기"),
 ("parent","family","부모님 돌봄·부양 계획을 가족과 협의한다","장기요양 등급 신청 요건 미리 파악"),
]),
("p2","57 ~ 58세","실행 준비와 대안 탐색 단계",[
 ("cert","work","정년 이후 일에 필요한 자격·교육을 정하고 시작한다","국민내일배움카드 등 지원 제도 확인"),
 ("jobs","work","전직 · 재취업 공고를 주기적으로 확인한다","이 포털의 채용 정보 메뉴 활용"),
 ("network","relationship","직장 밖 모임(동호회·학회·봉사)에 한 곳 이상 참여한다","퇴직 후에도 이어갈 관계 만들기"),
 ("irp","finance","IRP·연금저축 납입 현황과 세액공제 한도를 점검한다","연금 수령 방식에 따른 세금 차이 확인"),
 ("emerg","finance","6개월~1년치 비상자금을 확보한다","수입 공백기를 대비"),
 ("exercise","health","주 3회 이상 운동 습관을 만든다","배우자와 함께 하면 지속률이 높아짐"),
 ("hobby","leisure","퇴직 전에 새로 시작할 여가활동을 정하고 체험한다","혼자 · 함께 즐기는 활동을 각각 하나씩"),
 ("rural","work","귀농 · 귀촌 · 창업 등 대안이 있다면 교육과 현장 체험을 해 본다","귀촌 페이지의 교육기관 참고"),
]),
("p3","59세 ~ 정년 1년 전","퇴직 시점을 구체화하는 단계",[
 ("retire_plan","finance","퇴직 후 12개월 현금흐름표를 확정한다","수입(연금·재취업·임대) vs 지출"),
 ("pension_when","finance","국민연금 수령 개시 시기와 조기·연기 수령 여부를 결정한다","출생연도별 수령 개시 연령이 다름"),
 ("housing","finance","주거 계획(거주 유지·이전·주택연금 등)을 정한다","주택연금 가입 요건은 공사 안내 확인"),
 ("insure","finance","보험(실손·사망·상해)을 점검하고 정리한다","중복 · 과다 보장 정리"),
 ("resume","work","재취업용 이력서·자기소개서를 완성하고 지인에게 검토받는다","지원 기관별 맞춤 버전 준비"),
 ("handover","work","업무 인수인계 자료와 전수 계획을 정리한다","후배 멘토링 일정 포함"),
 ("support","work","회사의 전직지원 프로그램 신청 방법과 기간을 확인한다","프로그램 페이지 참고"),
 ("family_role","family","퇴직 후 가정 내 역할 분담을 합의한다","가사 · 돌봄 · 생활비"),
]),
("p4","퇴직 직전 ~ 직후","행정 · 제도 절차를 놓치지 않는 단계",[
 ("severance","finance","퇴직금 수령 방식(IRP 이전 · 직접 수령)과 세금을 확인한다","연금 수령 시 퇴직소득세 감면 여부 확인"),
 ("health_ins","health","건강보험 자격 변동(지역가입 · 임의계속가입 · 피부양자)을 확인한다","임의계속가입은 신청 기한이 있으므로 퇴직 전 문의"),
 ("employment_ins","work","실업급여 수급 요건과 신청 시기를 확인한다","가입기간 · 이직 사유에 따라 다름. 고용센터 문의"),
 ("pension_stop","finance","국민연금 · 지역가입 전환과 납부 여부를 확인한다","납부예외 · 임의가입 등 상황별 확인"),
 ("card","finance","신용카드 · 대출 한도와 자동이체를 정리한다","퇴직 후 한도 축소 가능성 대비"),
 ("daily","leisure","퇴직 후 첫 3개월 주간 일과표를 만든다","일 · 운동 · 관계 · 여가 균형"),
 ("farewell","relationship","유지할 관계 목록에 퇴직 후 연락처를 정리해 공유한다","동료 · 거래처 · 멘토"),
 ("review","work","6개월 후 점검일을 정하고 자가진단을 다시 한다","결과 비교로 계획 조정"),
]),
]
AREA_NAME={"work":"일","health":"건강","finance":"재무","family":"가족","relationship":"관계","leisure":"여가"}

body='''<h1>퇴직 전 체크리스트</h1>
<p class="lead">정년퇴직까지 시기별로 준비할 일을 점검합니다. 체크 표시는 이 브라우저에만 저장되며 서버로 전송되지 않습니다.</p>
<div class="callout"><ul><li>연령 구분은 정년 60세 기준의 대략적인 안내입니다. 본인의 퇴직 시점에 맞춰 단계를 앞당기거나 늦춰 활용하세요.</li><li>제도 · 요건 · 기한은 변경될 수 있으니 각 기관의 최신 안내를 확인하세요.</li></ul></div>
<div class="card ck-total" id="ck-total" aria-live="polite"><h2>전체 진행률</h2><div class="track"><div class="fill" id="ck-total-fill" style="width:0"></div></div><p class="bv" id="ck-total-txt">0 / 0 완료</p>
<div class="ck-filter" role="group" aria-label="영역 필터"><button type="button" class="chip on" data-area="all">전체</button>'''
for k,n in AREA_NAME.items():
    body+=f'<button type="button" class="chip" data-area="{k}">{ICON[k]} {n}</button>'
body+='</div></div><div id="checklist">'
for pid,title,desc,items in PHASES:
    body+=f'<section class="card ck-phase" data-phase="{pid}"><h2 id="{pid}">{E(title)}</h2><p class="sub">{E(desc)}</p><p class="bv ck-count"></p><ul class="ck-list">'
    for iid,area,text,tip in items:
        body+=(f'<li data-area="{area}"><label><input type="checkbox" data-id="{pid}-{iid}"><span class="ck-body"><span class="ck-text">{E(text)}</span>'
               f'<span class="ck-tip">{E(tip)}</span></span><span class="ck-tag">{ICON[area]} {AREA_NAME[area]}</span></label></li>')
    body+='</ul></section>'
body+='''</div>
<div class="tools"><button type="button" id="ck-print">인쇄 / PDF 저장</button> <button type="button" id="ck-reset" class="ghost">체크 모두 지우기</button></div>
<div class="pager"><a href="check.html">← 자가진단</a><a href="program.html">프로그램 →</a></div>
<script src="assets/checklist.js"></script>'''
open("checklist.html","w").write(head("퇴직 전 체크리스트","checklist")+body+FOOT)
