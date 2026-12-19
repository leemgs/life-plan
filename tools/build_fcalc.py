"""재무 계산기(finance-calc.html) 생성. 계산은 브라우저에서만 이루어지며 입력값은 localStorage에만 저장됩니다."""
import os, html
from paths import DOCS
from shell import head, FOOT
os.chdir(DOCS)
E=html.escape

def fld(i,label,unit,val,mn,mx,step,tip=""):
    t=f'<small class="ft">{E(tip)}</small>' if tip else ''
    return (f'<label class="ff"><span class="fl">{E(label)}</span><span class="fi"><input type="number" id="{i}" inputmode="decimal" '
            f'value="{val}" min="{mn}" max="{mx}" step="{step}"><em>{E(unit)}</em></span>{t}</label>')
basic=''.join([
 fld("age","현재 나이","세",51,30,80,1,"1975년생 · 2026년 12월 기준 만 51세 예시입니다."),
 fld("retire","희망퇴직 나이","세",56,31,85,1,"1975년생 기준 만 56세(2031년) 희망퇴직 예시입니다. 이 나이부터 근로소득이 끝난다고 봅니다."),
 fld("end","계획 종료 나이","세",90,60,110,1,"자산이 이 나이까지 유지되는지 봅니다."),
 fld("spend","은퇴 후 월 생활비","만원",300,0,5000,10,"오늘 물가 기준. 부부 합산 지출로 입력하세요."),
])
asset=''.join([
 fld("assets","현재 금융자산 합계","만원",20000,0,1000000,100,"예금·펀드·주식·연금 적립금 등. 거주 주택은 제외."),
 fld("save","퇴직까지 월 저축·납입액","만원",100,0,5000,10,"저축·투자·연금 납입 합계"),
 fld("sev","희망퇴직금 예상 수령액","만원",20000,0,500000,100,"퇴직금·희망퇴직 위로금 포함. 퇴직 시점에 자산에 더해집니다. 세금 반영 전 금액이면 감안해서 입력하세요."),
])
inc_rows=[("np","국민연금",120,65,90),("pp","개인·퇴직연금 수령(IRP 포함)",50,56,90),("job","재취업·제2직업 소득",0,56,65),("etc","기타 월수입 (임대·주택연금 등)",0,65,90)]
inc=''.join(
 f'<tr><th scope="row">{n}</th><td><input type="number" id="{k}_m" value="{m}" min="0" max="5000" step="10" aria-label="{n} 월액(만원)"></td>'
 f'<td><input type="number" id="{k}_s" value="{s}" min="30" max="110" step="1" aria-label="{n} 시작 나이"></td>'
 f'<td><input type="number" id="{k}_e" value="{e}" min="30" max="110" step="1" aria-label="{n} 종료 나이"></td></tr>' for k,n,m,s,e in inc_rows)
assume=''.join([
 fld("inf","물가상승률","% / 년",2.5,0,10,0.1),
 fld("rpre","은퇴 전 투자수익률 (명목)","% / 년",3.5,-5,15,0.1,"세후 기준으로 보수적으로 잡는 것이 안전합니다."),
 fld("rpost","은퇴 후 투자수익률 (명목)","% / 년",2.5,-5,15,0.1),
])
body=f'''<p class="note"><a href="finance.html">재무</a> › 재무 계산기</p>
<h1>재무 계산기</h1>
<p class="lead">56세 희망퇴직(2031년) 후 자산이 계획 종료 나이까지 유지되는지 간단히 시뮬레이션하고, 부족하면 얼마를 더 저축하거나 줄여야 하는지 확인합니다.</p>
<div class="callout"><ul><li><b>입력값은 예시</b>입니다. 본인 수치로 바꿔 보세요. 모든 금액은 <b>오늘 가치(물가 반영 전 구매력) 기준</b>이며, 연금 수령액도 오늘 가치로 입력합니다.</li>
<li><b>1975년생 · 56세 희망퇴직 예시값</b>이 들어 있습니다. 국민연금 정상 수급 개시 연령은 65세이므로, 56세 퇴직 후 <b>9년(108개월) 공백</b>을 IRP·개인연금(55세 이상 수령 가능)·재취업 소득으로 메우는지 확인해 보세요.</li>
<li>입력한 내용은 이 브라우저에만 저장되고 서버로 전송되지 않습니다.</li>
<li>세금·건강보험료·부동산 처분·상속·일시 지출은 반영하지 않은 <b>단순 모의 계산</b>입니다. 실제 의사결정 전에는 전문가 상담과 각 기관의 공식 조회(국민연금공단 &quot;내 연금&quot; 등)를 이용하세요.</li></ul></div>
<form id="fcalc" class="fc" onsubmit="return false">
<section class="card"><h2>① 기본 정보</h2><div class="fgrid2">{basic}</div></section>
<section class="card"><h2>② 자산과 저축</h2><div class="fgrid2">{asset}</div></section>
<section class="card"><h2>③ 은퇴 후 월 소득</h2><p class="note" style="margin-top:0">월액은 오늘 가치 기준 만원 단위. 시작 나이 이상 ~ 종료 나이 미만 기간에 받습니다. 1975년생 국민연금은 65세 정상 수급(조기 최초 60세, 감액)이고, 개인·퇴직연금(IRP)은 55세 이상부터 연금으로 받을 수 있습니다.</p>
<div class="tw"><table class="fct"><thead><tr><th>구분</th><th>월액 (만원)</th><th>시작 나이</th><th>종료 나이</th></tr></thead><tbody>{inc}</tbody></table></div></section>
<section class="card"><h2>④ 가정</h2><div class="fgrid2">{assume}</div></section>
<div class="tools"><button type="button" id="fc-print">인쇄 / PDF 저장</button> <button type="button" id="fc-reset" class="ghost">예시값으로 되돌리기</button></div>
</form>
<div id="fc-out" aria-live="polite"></div>
<div class="pager"><a href="finance.html">← 재무</a><a href="checklist.html">퇴직 전 체크리스트 →</a></div>
<script src="assets/fcalc.js"></script>'''
open("finance-calc.html","w").write(head("재무 계산기","finance")+body+FOOT)
