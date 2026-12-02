"""프로그램 안내(program.html) 생성."""
import os, html
from paths import DOCS
from shell import head, FOOT
os.chdir(DOCS)
E=html.escape
def prog(title,items,sub=""):
    li=''.join(f'<li>{E(x)}</li>' for x in items)
    return f'<div class="card"><h3 style="margin-top:0">{title}</h3>{sub}<ul>{li}</ul></div>'
body='''<h1>생애설계 프로그램</h1><p class="lead">대상과 단계에 따라 구성된 생애설계 · 전직 지원 과정 안내입니다.</p>
<h2>퇴직(확정)자 대상</h2><h3>생애설계</h3><div class="grid">'''
body+=prog("임원",["임원 프로그램","전직 및 생애설계 전반 이해"])
body+=prog("직원",["생애경력설계과정","생애설계 및 경력대안 발굴","전직 경로탐색, 계획 수립"])
body+='</div><h3>대안탐색</h3><div class="grid">'
body+=prog("재취업과정",["재취업 준비 기본기 다지기"])
body+=prog("창업준비과정",["창업준비 기본역량 강화"])
body+=prog("산학협력교수 양성과정",["산학교수 기본역량 배양"])
body+=prog("사회적경제과정",["사회적 기업 이해와 진입 모델"])
body+='</div><h2>재직자 대상</h2><h3>생애설계</h3><div class="grid">'
body+=prog("정년준비과정",["57세 이상 재직자","은퇴 이후 삶 준비","생애설계, 재취업 준비"])
body+=prog('55세 생애설계과정',["50대 후반의 생애설계, 미래 준비의 시작"],'')
body=body.replace('<h3 style="margin-top:0">55세 생애설계과정</h3>','<h3 style="margin-top:0"><a href="index.html">55세 생애설계과정</a></h3>')
body+=prog("런치세션",["55세 이상 재직자","생애설계 관련 지식과 노하우 습득(온라인)"])
body+='</div><div class="pager"><a href="index.html">← 홈</a><a href="check.html">자가진단 →</a></div>'
open("program.html","w").write(head("프로그램","program")+body+FOOT)
