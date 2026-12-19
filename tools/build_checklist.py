"""퇴직 전 체크리스트(checklist.html) 생성. 항목 체크 상태는 브라우저(localStorage)에만 저장됩니다."""
import os, html
from paths import DOCS
from shell import head, FOOT, ICON
os.chdir(DOCS)
E=html.escape

from checklist_data import PHASES, AREA_NAME

body='''<h1>퇴직 전 체크리스트</h1>
<p class="lead">1975년생 · 2031년 만 56세 희망퇴직을 기준으로 5개년(2027~2031) 준비할 일을 시기별로 점검합니다. 체크 표시는 이 브라우저에만 저장되며 서버로 전송되지 않습니다.</p>
<div class="callout"><ul><li>단계 구분은 1975년생 · 2031년 만 56세 희망퇴직(4~5년 준비) 기준의 대략적인 안내입니다. 본인의 퇴직 시점에 맞춰 단계를 앞당기거나 늦춰 활용하세요.</li><li>국민연금 정상 수급(65세)까지 9년 공백, 희망퇴직금·IRP 이전, 건강보험 임의계속가입·지역가입 전환처럼 시점이 중요한 절차는 퇴직 전에 미리 확인하세요.</li><li>제도 · 요건 · 기한은 변경될 수 있으니 각 기관의 최신 안내를 확인하세요.</li></ul></div>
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
<div class="pager"><a href="check.html">← 자가진단</a><a href="plan.html">나의 생애설계서 →</a></div>
<script src="assets/checklist.js"></script><script src="assets/dday.js"></script>'''
open("checklist.html","w").write(head("퇴직 전 체크리스트","checklist")+body+FOOT)
