"""은퇴 후 월 지출 예산표(finance-budget.html) 생성."""
import os
from paths import DOCS
from shell import head, FOOT
os.chdir(DOCS)
# (id, 항목, 필수 여부, 은퇴 후 예시값(만원/월, 부부 합산), 도움말)
ROWS=[("house","주거 (관리비 · 공과금 · 세금)",1,40,"월세·대출이자가 있으면 포함"),("food","식비",1,80,"외식 포함"),("move","교통 · 차량",1,30,"유류비·보험료·세금 포함"),
 ("tel","통신 · 구독",1,12,""),("med","의료 · 건강 (건강보험료 포함)",1,40,"퇴직 후 피부양자·지역가입·임의계속가입(최대 36개월)에 따라 보험료 변동"),("ins","보험료",1,20,"실손·기타"),
 ("social","경조사 · 모임",0,25,""),("leisure","여가 · 문화 · 여행",0,40,""),("life","의류 · 미용 · 생활용품",0,20,""),
 ("family","자녀 · 부모 지원",0,30,"결혼자금·용돈·부양비"),("etc","기타 · 예비비",0,15,"")]
tr=''.join(f'<tr data-ess="{e}"><th scope="row">{n}{" <span class=ess>필수</span>" if e else ""}<small class="ft">{t}</small></th>'
  f'<td><input type="number" id="a_{i}" value="{v}" min="0" max="5000" step="5" aria-label="{n} 은퇴 후 월 지출(만원)"></td>'
  f'<td><input type="number" id="c_{i}" value="" placeholder="선택" min="0" max="5000" step="5" aria-label="{n} 현재 월 지출(만원)"></td>'
  f'<td class="bshare" id="s_{i}"></td></tr>' for i,n,e,v,t in ROWS)
body=f'''<p class="note"><a href="finance.html">재무</a> › 월 지출 예산표</p>
<h1>은퇴 후 월 지출 예산표</h1>
<p class="lead">56세 희망퇴직(2031년) 후 한 달 생활비를 항목별로 짜 보고, 필수·선택 지출 비중과 연금 등 확정 소득으로 충당되는 정도를 확인합니다. 합계는 재무 계산기의 월 생활비로 보낼 수 있습니다.</p>
<div class="callout"><ul><li>금액은 <b>부부 합산, 만원 단위, 오늘 가치</b> 기준입니다. 입력값은 예시이니 본인 수치로 바꿔 보세요.</li><li>&quot;현재&quot; 칸은 선택입니다. 지금 지출을 적어 두면 은퇴 후와의 차이를 보여 줍니다. (카드 명세서·가계부 앱 참고)</li><li>1975년생 · 56세 희망퇴직 기준입니다. 퇴직 후 국민연금 정상 수급(65세)까지 9년 공백이 있으므로, 연금 소득만으로 부족한 부분은 IRP·개인연금·재취업 소득으로 메우는지 함께 확인하세요.</li>
<li>건강보험료는 퇴직 후 피부양자·지역가입·임의계속가입(퇴직 전 보험료 기준, 최대 36개월)에 따라 달라지므로 국민건강보험공단에 미리 문의하세요.</li>
<li>입력값은 이 브라우저에만 저장됩니다.</li></ul></div>
<form id="bd" class="fc" onsubmit="return false"><section class="card"><h2>항목별 월 지출</h2>
<div class="tw"><table class="fct bt"><thead><tr><th>항목</th><th>은퇴 후 (만원)</th><th>현재 (만원, 선택)</th><th>비중</th></tr></thead><tbody>{tr}</tbody>
<tfoot><tr><th>합계</th><td id="t_a"></td><td id="t_c"></td><td></td></tr></tfoot></table></div>
<div class="fgrid2" style="margin-top:14px"><label class="ff"><span class="fl">확정 월 소득 (연금 등)</span><span class="fi"><input type="number" id="inc" value="170" min="0" max="5000" step="10"><em>만원</em></span><small class="ft">국민연금·퇴직연금 등 꾸준히 들어오는 소득. 재무 계산기 값이 있으면 자동으로 채워집니다.</small></label></div></section></form>
<div id="bd-out" aria-live="polite"></div>
<div class="tools"><button type="button" id="bd-reset" class="ghost">예시값으로 되돌리기</button> <button type="button" id="bd-print">인쇄 / PDF 저장</button></div>
<div class="card"><h2 style="margin-top:0">💡 56세 희망퇴직 재무 체크</h2><ul><li><b>국민연금 공백</b>: 1975년생 정상 65세(조기 최초 60세) → 56세 퇴직 시 9년 공백</li><li><b>희망퇴직금·IRP</b>: 직접 수령 vs IRP 이전(과세이연·55세 이후 연금 수령 시 퇴직소득세 감면) 비교</li><li><b>건강보험</b>: 피부양자 가능 여부 확인 → 지역가입 전환 또는 임의계속가입(퇴직 후 2개월 내 신청, 최대 36개월)</li></ul><p class="note">자세한 절차는 <a href="checklist.html#p4">퇴직 전 체크리스트(2031 · 퇴직 직전~직후)</a>와 <a href="finance.html#retire56-fin">재무 페이지의 3대 관문</a>을 참고하세요.</p></div>
<div class="pager"><a href="finance-pension.html">← 연금 수령 시기 비교</a><a href="finance-calc.html">재무 계산기 →</a></div>
<script src="assets/budget.js"></script>'''
open("finance-budget.html","w").write(head("월 지출 예산표","finance")+body+FOOT)
