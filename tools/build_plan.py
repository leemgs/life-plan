"""나의 생애설계서(plan.html) 생성: 자가진단·체크리스트·재무 계산기·관심 공고의 저장값을 A4 한 장으로 요약합니다.
데이터는 모두 이 브라우저의 localStorage에서 읽으며 서버로 전송되지 않습니다."""
import os, json, html
from paths import DOCS
from shell import head, FOOT
from checklist_data import PHASES
os.chdir(DOCS)
ck=[{"id":pid,"title":t,"items":[{"id":f"{pid}-{i}","text":x} for i,a,x,tip in items]} for pid,t,d,items in PHASES]
data=json.dumps(ck,ensure_ascii=False).replace("</","<\\/")
body=f'''<p class="note"><a href="check.html">자가진단</a> › 나의 생애설계서</p>
<h1>나의 생애설계서</h1>
<p class="lead">자가진단 · 목표와 실천 계획 · 퇴직 전 체크리스트 · 재무 계산 결과를 A4 한 장으로 모아 PDF로 저장하거나 인쇄합니다.</p>
<div class="callout"><ul><li>이 브라우저에 저장된 입력값을 모아 보여 줍니다. 비어 있는 부분은 해당 메뉴에서 작성하면 자동으로 채워집니다. (<a href="check.html">자가진단</a> · <a href="checklist.html">체크리스트</a> · <a href="finance-calc.html">재무 계산기</a>)</li>
<li>PDF 저장: <b>PDF 저장 / 인쇄</b> 버튼 → 인쇄 창의 대상을 &quot;PDF로 저장&quot;, 용지 A4, <b>머리글·바닥글 해제</b>로 설정하세요.</li>
<li>내용은 기기에 저장된 것만 사용되며 서버로 전송되지 않습니다. 공용 PC에서는 출력 후 각 메뉴에서 입력값을 지워 주세요.</li></ul></div>
<div class="plan-bar tools"><label class="pn">이름(선택) <input type="text" id="pl-name" maxlength="20" autocomplete="off"></label>
<button type="button" id="pl-print">PDF 저장 / 인쇄</button> <button type="button" id="pl-png" class="ghost">이미지(PNG)로 저장</button> <span class="note" id="pl-png-msg"></span></div>
<div class="sheet-wrap"><article class="sheet" id="sheet" aria-label="나의 생애설계서 미리보기"><noscript>이 페이지는 JavaScript가 필요합니다.</noscript></article></div>
<script type="application/json" id="plan-ck">{data}</script>
<div class="pager"><a href="finance-calc.html">← 재무 계산기</a><a href="backup.html">데이터 백업·복구 →</a></div>
<script src="assets/plan.js"></script>'''
open("plan.html","w").write(head("나의 생애설계서","check")+body+FOOT)
