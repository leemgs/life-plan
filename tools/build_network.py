"""인간관계 지도(relationship-map.html)."""
import os
from paths import DOCS
from shell import head, FOOT
os.chdir(DOCS)
body='''<p class="note"><a href="relationship.html">관계</a> › 인간관계 지도</p>
<h1>인간관계 지도</h1>
<p class="lead">나를 중심으로 가까운 사람들을 원 위에 놓고, 퇴직 후에도 이어갈 관계와 새로 만들고 싶은 관계를 한눈에 봅니다.</p>
<div class="callout"><ul><li><b>거리</b>는 마음의 거리입니다: 핵심(어려울 때 연락할 사람) · 가까움(자주 만나는 사람) · 지인(안부를 나누는 사람). <b>퇴직 후 계획</b>은 &quot;계속 이어감 / 소원해질 듯 / 새로 만들고 싶음&quot;으로 표시합니다.</li>
<li>이름은 별명·이니셜로 적어도 됩니다. 입력은 이 브라우저에만 저장되지만, <a href="backup.html">백업 파일</a>에는 그대로 들어갑니다. 최대 60명.</li></ul></div>
<form id="nw-form" class="card fc" onsubmit="return false"><h2 style="margin-top:0">사람 추가</h2><div class="fgrid2">
<label class="ff"><span class="fl">이름 (별명 가능)</span><input type="text" id="nw-name" maxlength="12" required></label>
<label class="ff"><span class="fl">구분</span><select id="nw-cat"></select></label>
<label class="ff"><span class="fl">거리</span><select id="nw-ring"><option value="1">핵심 (가장 가까움)</option><option value="2" selected>가까움</option><option value="3">지인</option></select></label>
<label class="ff"><span class="fl">퇴직 후 계획</span><select id="nw-st"><option value="keep" selected>계속 이어감</option><option value="fade">소원해질 듯</option><option value="new">새로 만들고 싶음</option></select></label>
<label class="ff"><span class="fl">메모 (선택)</span><input type="text" id="nw-memo" maxlength="40" placeholder="예: 매달 등산"></label></div>
<p><button type="submit" class="btn primary" id="nw-add">추가</button> <span class="note" id="nw-msg"></span></p></form>
<div class="card"><h2 style="margin-top:0">관계 지도</h2><div id="nw-map"></div><div id="nw-leg" class="pleg"></div></div>
<div id="nw-sum" class="card" aria-live="polite"></div>
<div class="card"><h2 style="margin-top:0">목록</h2><div class="tw"><table class="fct" id="nw-tbl"><thead><tr><th>이름</th><th>구분</th><th>거리</th><th>퇴직 후</th><th>메모</th><th></th></tr></thead><tbody></tbody></table></div></div>
<div class="tools"><button type="button" id="nw-print">인쇄 / PDF 저장</button> <button type="button" id="nw-reset" class="ghost">모두 지우기</button></div>
<div class="pager"><a href="relationship.html">← 관계</a><a href="leisure.html">여가 →</a></div>
<script src="assets/network.js"></script>'''
open("relationship-map.html","w").write(head("인간관계 지도","relationship")+body+FOOT)
