"""국민연금 수령 시기 비교(finance-pension.html) 생성."""
import os, html
from paths import DOCS
from shell import head, FOOT
from build_fcalc import fld   # 입력 필드 마크업 재사용 (import 시 finance-calc.html 도 함께 갱신됨)
os.chdir(DOCS)
inputs=''.join([
 fld("by","출생연도","년",1975,1950,1990,1,"정상 수급 개시 연령이 출생연도로 정해집니다. 1975년생은 65세입니다."),
 fld("m","정상 수령 시 예상 월액","만원",120,10,500,5,"오늘 가치 기준. 국민연금공단 &quot;내 연금&quot; 조회 값을 입력하세요.".replace("&quot;",'"')),
 fld("life","기대수명(비교 기준)","세",88,70,110,1,"누적 수령액을 이 나이까지 계산합니다."),
 fld("disc","할인율(선택)","% / 년",0,0,5,0.5,"먼저 받는 돈의 가치를 더 크게 보고 싶을 때. 0이면 단순 합계."),
])
body=f'''<p class="note"><a href="finance.html">재무</a> › 연금 수령 시기 비교</p>
<h1>국민연금 수령 시기 비교</h1>
<p class="lead">56세 희망퇴직(2031년) 이후 노령연금을 빨리(조기) 또는 늦게(연기) 받을 때 월 수령액과 누적 수령액, 손익분기 나이를 비교합니다.</p>
<div class="callout"><ul><li>계산 규칙: 정상 수급 개시 연령보다 <b>1년 앞당길 때마다 6%(월 0.5%) 감액</b>, <b>1년 늦출 때마다 7.2%(월 0.6%) 증액</b>, 최대 5년까지. 정상 수급 개시 연령은 1961~64년생 63세, 65~68년생 64세, 69년생 이후 65세입니다(1953~60년생은 61~62세).</li>
<li><b>1975년생 기준</b>: 정상 수급 개시 연령은 <b>65세</b>, 조기 수령 최초 나이는 <b>60세</b>(감액)입니다. 56세 희망퇴직 시 60세까지 4년, 65세까지 <b>9년</b>의 국민연금 공백이 생기므로 IRP·개인연금·재취업 소득으로 메울 계획을 함께 세우세요.</li>
<li>조기 수령은 소득이 있으면 연금이 추가로 감액·정지될 수 있고, 연기 수령은 그 기간 다른 소득으로 생활할 수 있어야 합니다. 이 계산기는 이를 반영하지 않습니다.</li>
<li>제도는 개정될 수 있습니다. 실제 수령액과 조건은 <b>국민연금공단</b>에서 확인하세요. 금액은 오늘 가치(물가 연동 가정) 기준입니다.</li></ul></div>
<form id="pn" class="fc" onsubmit="return false"><section class="card"><h2>입력</h2><div class="fgrid2">{inputs}</div></section></form>
<div id="pn-out" aria-live="polite"></div>
<div class="pager"><a href="finance-calc.html">← 재무 계산기</a><a href="finance.html">재무 →</a></div>
<script src="assets/pension.js"></script>'''
open("finance-pension.html","w").write(head("연금 수령 시기 비교","finance")+body+FOOT)
