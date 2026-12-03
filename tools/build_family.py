"""가족 도구(family-tools.html): 배우자와의 은퇴 후 삶 대화 질문지 + 부모 돌봄 계획표."""
import os, json
from paths import DOCS
from shell import head, FOOT
os.chdir(DOCS)
TOPICS=[
("home","살 곳","어디에서 어떻게 살 것인가",["은퇴 후 어디에서 살고 싶은가? (현재 집 유지 · 이사 · 귀촌 등)","집을 줄이거나 옮긴다면 어떤 조건이 중요한가?"]),
("work","일","은퇴 후 일에 대한 생각",["은퇴 후에도 일하고 싶은가? 어떤 형태·강도로?","수입이 줄어도 하고 싶은 일이 있는가?"]),
("money","생활비·돈","돈에 대한 가치와 계획",["은퇴 후 한 달 생활비는 어느 정도가 적당하다고 생각하는가?","절대 줄이고 싶지 않은 지출과 줄일 수 있는 지출은 무엇인가?"]),
("health","건강·돌봄","서로의 건강과 돌봄",["한 사람이 아프면 어떻게 돌볼 것인가? 비용·시설에 대한 생각은?","건강을 위해 함께 시작할 습관은 무엇인가?"]),
("leisure","여가·여행","함께 · 따로 보내는 시간",["함께 하고 싶은 활동과 각자 따로 하고 싶은 활동은?","1년에 여행·여가에 쓸 시간과 비용은 어느 정도인가?"]),
("child","자녀","자녀와의 관계와 지원",["자녀의 결혼·독립·손주 돌봄에 어디까지 도울 것인가?","상속·증여에 대한 생각은?"]),
("role","역할·관계","하루를 어떻게 나눌 것인가",["집안일과 돌봄은 어떻게 나눌 것인가?","서로에게 혼자만의 시간과 공간이 얼마나 필요한가?"]),
("parent","부모님","양가 부모님에 대한 계획",["양가 부모님 돌봄은 누가·어떻게 분담할 것인가?","비용 지원의 범위는 어디까지인가?"]),
]
CARE=[("ltc","장기요양 등급 신청 방법과 대상 요건 알아보기"),("dementia","가까운 치매안심센터 위치·검진 안내 확인하기"),("meet","형제·가족 회의로 역할과 비용 분담 정하기"),
("medical","부모님 복용약·병력·주치의 정보 한곳에 정리하기"),("emergency","응급 연락망과 가까운 병원·약국 정리하기"),("legal","성년후견·유언·재산관리에 대해 전문가 상담 받기"),("facility","요양시설·주야간보호센터 정보 미리 알아두기")]
data=json.dumps({"topics":[{"id":i,"title":t,"sub":s,"qs":q} for i,t,s,q in TOPICS],"care":[{"id":i,"text":t} for i,t in CARE]},ensure_ascii=False).replace("</","<\\/")
body=f'''<p class="note"><a href="family.html">가족</a> › 가족 도구</p>
<h1>가족 도구</h1>
<p class="lead">은퇴 후 삶을 배우자와 함께 이야기해 보고, 부모님 돌봄 계획을 미리 정리합니다.</p>
<div class="callout"><ul><li>정답은 없습니다. 서로의 생각이 다른 지점을 <b>확인</b>하는 것이 목적이며, 입력은 이 브라우저에만 저장됩니다. 두 사람이 같은 화면에서 나란히 작성하거나, 각자 따로 작성한 뒤 맞춰 보세요.</li><li>법률·의료·복지 제도는 전문 기관의 안내를 우선하세요. 이 도구는 대화를 돕는 참고용입니다.</li></ul></div>
<nav class="toc" aria-label="이 페이지에서"><b>이 페이지에서</b><a href="#talk">① 배우자와 대화 질문지</a><a href="#care">② 부모님 돌봄 계획표</a></nav>
<h2 id="talk">① 배우자와 은퇴 후 삶 대화 질문지</h2>
<div id="fm-sum" class="card" aria-live="polite"></div><div id="fm-topics"></div>
<h2 id="care">② 부모님 돌봄 계획표</h2>
<div id="fm-parents" class="grid"></div><div id="fm-care" class="card"></div>
<p class="note">참고: <a href="https://www.longtermcare.or.kr/" target="_blank" rel="noopener">노인장기요양보험(국민건강보험공단)</a> · <a href="https://www.nid.or.kr/" target="_blank" rel="noopener">중앙치매센터</a> · 지원비 합계는 <a href="finance-budget.html">월 지출 예산표</a>의 &quot;자녀·부모 지원&quot;에 참고하세요.</p>
<div class="tools"><button type="button" id="fm-print">인쇄 / PDF 저장</button> <button type="button" id="fm-reset" class="ghost">가족 도구 입력값 모두 지우기</button></div>
<script type="application/json" id="fm-data">{data}</script>
<div class="pager"><a href="family.html">← 가족</a><a href="relationship.html">관계 →</a></div>
<script src="assets/family.js"></script>'''
open("family-tools.html","w").write(head("가족 도구","family")+body+FOOT)
