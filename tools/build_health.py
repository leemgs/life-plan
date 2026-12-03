"""건강 검진 기록기(health-tracker.html) 생성."""
import os, json, html
from paths import DOCS
from shell import head, FOOT
os.chdir(DOCS)
from health_data import ITEMS
data=json.dumps([{"id":i,"name":n,"months":m,"tip":t} for i,n,m,t in ITEMS],ensure_ascii=False).replace("</","<\\/")
body=f'''<p class="note"><a href="health.html">건강</a> › 건강 검진 기록기</p>
<h1>건강 검진 기록기</h1>
<p class="lead">검진·접종을 마지막으로 받은 날을 기록하면 다음 예정일과 상태를 알려 주고, 캘린더(.ics)로 내려받을 수 있습니다. BMI와 운동량도 간단히 점검합니다.</p>
<div class="callout"><ul><li>권장 주기는 일반적인 국가검진·권장 기준을 단순화한 <b>참고용</b>입니다. 나이·성별·가족력·건강 상태에 따라 달라질 수 있으니 <b>의료진과 상담</b>해 주기를 정하세요. 주기 칸은 직접 수정할 수 있습니다.</li>
<li>해당되지 않는 항목(성별·연령 등)은 &quot;해당 없음&quot;을 체크하면 목록에서 제외됩니다. 국가검진 대상 여부는 <a href="https://www.nhis.or.kr/" target="_blank" rel="noopener">국민건강보험공단</a>에서 조회하세요.</li>
<li>기록은 이 브라우저에만 저장됩니다. 진단·치료를 대신하지 않습니다.</li></ul></div>
<div id="hl-sum" class="fc-cards" aria-live="polite"></div>
<section class="card"><h2>검진 · 접종 기록</h2><div class="tw"><table class="fct ht"><thead><tr><th>항목</th><th>주기(개월)</th><th>마지막 받은 날</th><th>다음 예정일</th><th>상태</th><th>해당 없음</th></tr></thead><tbody id="hl-body"></tbody></table></div>
<form id="hl-add" class="frow" onsubmit="return false"><label>직접 추가 <input type="text" id="hl-cn" maxlength="30" placeholder="항목 이름 (예: 갑상선 검사)"></label><label>주기 <input type="number" id="hl-cm" value="12" min="1" max="120" style="width:80px"> 개월</label><button type="submit" id="hl-addbtn" class="btn">추가</button></form>
<div class="tools"><button type="button" id="hl-ics">📅 다음 예정일 .ics 받기</button></div></section>
<section class="card"><h2>BMI · 허리둘레 · 운동량 점검</h2><div class="fgrid2">
<label class="ff"><span class="fl">키</span><span class="fi"><input type="number" id="b-h" min="100" max="220" step="0.1" placeholder="170"><em>cm</em></span></label>
<label class="ff"><span class="fl">몸무게</span><span class="fi"><input type="number" id="b-w" min="30" max="200" step="0.1" placeholder="68"><em>kg</em></span></label>
<label class="ff"><span class="fl">허리둘레 (선택)</span><span class="fi"><input type="number" id="b-waist" min="40" max="200" step="0.5" placeholder="84"><em>cm</em></span></label>
<label class="ff"><span class="fl">성별 (허리둘레 기준용)</span><span class="fi"><select id="b-sex"><option value="m">남성</option><option value="f">여성</option></select></span></label>
<label class="ff"><span class="fl">주당 중강도 이상 운동 시간</span><span class="fi"><input type="number" id="b-ex" min="0" max="3000" step="10" placeholder="150"><em>분/주</em></span><small class="ft">빠르게 걷기 등 숨이 약간 차는 정도의 활동 합계</small></label></div>
<div id="b-out" aria-live="polite"></div><p class="note">비만 구분은 대한비만학회 아시아-태평양 기준(BMI 23 이상 비만 전 단계, 25 이상 비만), 복부비만은 허리둘레 남 90cm·여 85cm 이상, 운동은 중강도 주 150분 이상 권고를 참고했습니다. 근육량·체성분은 반영되지 않습니다.</p></section>
<script type="application/json" id="hl-items">{data}</script>
<div class="pager"><a href="health.html">← 건강</a><a href="family.html">가족 →</a></div>
<script src="assets/health.js"></script>'''
open("health-tracker.html","w").write(head("건강 검진 기록기","health")+body+FOOT)
