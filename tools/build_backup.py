"""내 데이터 백업·복구(backup.html) 생성. 모든 처리는 브라우저에서만 이루어집니다."""
import os
from paths import DOCS
from shell import head, FOOT
os.chdir(DOCS)
body='''<h1>내 데이터 백업 · 복구</h1>
<p class="lead">자가진단, 체크리스트, 재무 계산기, 관심 공고 등 이 포털에 입력한 내용은 <b>이 브라우저에만</b> 저장됩니다. 브라우저를 바꾸거나 사이트 데이터를 지우면 사라지므로, 파일로 백업해 두세요.</p>
<div class="callout"><ul><li>백업 파일(.json)에는 입력한 모든 내용(목표·재무 수치 포함)이 들어 있습니다. <b>비밀번호를 지정하면 암호화</b>되고, 지정하지 않으면 <b>평문</b>입니다. 보관과 공유에 주의하세요.</li><li>비밀번호를 잊으면 복구할 방법이 없습니다. 비밀번호는 어디에도 저장·전송되지 않습니다.</li><li>복구하면 같은 항목의 현재 내용은 <b>덮어씌워집니다</b>. 필요하면 먼저 현재 상태를 백업하세요.</li></ul></div>
<section class="card"><h2>현재 저장된 항목</h2><div id="bk-list" aria-live="polite"></div></section>
<section class="card"><h2>백업하기</h2><p>저장된 모든 항목을 파일 하나로 내려받습니다.</p><p><label for="bk-pw">비밀번호 (선택 · 8자 이상이면 암호화)</label><br><input type="password" id="bk-pw" autocomplete="new-password" class="bkin"> <input type="password" id="bk-pw2" autocomplete="new-password" class="bkin" placeholder="비밀번호 확인" aria-label="비밀번호 확인"></p><p id="bk-msg" class="note" aria-live="polite"></p><p><button type="button" id="bk-export" class="btn primary">💾 백업 파일 내려받기</button></p></section>
<section class="card"><h2>복구하기</h2><p>이전에 내려받은 백업 파일을 선택하세요. 선택 즉시 적용되지 않고, 내용을 확인한 뒤 적용합니다.</p>
<p><input type="file" id="bk-file" accept=".json,application/json" aria-label="백업 파일 선택"></p><div id="bk-preview" aria-live="polite"></div></section>
<section class="card"><h2>모두 지우기</h2><p>이 브라우저에 저장된 포털 데이터를 모두 삭제합니다. 공용 PC 사용 후에 권장합니다.</p><p><button type="button" id="bk-clear" class="btn">🗑 저장된 데이터 모두 삭제</button></p></section>
<div class="pager"><a href="plan.html">← 나의 생애설계서</a><a href="index.html">홈 →</a></div>
<script src="assets/backup.js"></script>'''
open("backup.html","w").write(head("내 데이터 백업·복구","check")+body+FOOT)
