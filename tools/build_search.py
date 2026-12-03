"""사이트 전체 검색(search.html) + 검색 색인(assets/search-index.js) 생성. docs/*.html 을 읽어 만들므로 build.py 의 뒤쪽 단계에서 실행합니다."""
import os, re, json, glob, html
from html.parser import HTMLParser
from paths import DOCS
from shell import head, FOOT
os.chdir(DOCS)
CATS=[("일","work"),("건강","health"),("재무","finance"),("가족","family"),("관계","relationship"),("여가","leisure"),("도구·진단","check|plan|backup|program|index"),("채용 공고","JOB")]
def cat_of(fn):
    b=fn[:-5]
    for name,pat in CATS[:-1]:
        if re.match(r'^(?:'+pat+')',b): return name
    return "도구·진단"
SKIP_TAGS={"script","style","noscript","nav","footer","header","svg","button","select","option","textarea"}
class P(HTMLParser):
    def __init__(s):
        super().__init__(convert_charrefs=True); s.main=False; s.skip=0; s.title=""; s.in_title=False
        s.secs=[]; s.cur=None; s.job=None; s.jobs=[]; s.head_tag=None; s.depth_job=0
    def new(s,h,i=""): s.cur={"h":h,"id":i,"t":[]}; s.secs.append(s.cur)
    def handle_starttag(s,tag,a):
        a=dict(a)
        if tag=="title": s.in_title=True
        if tag=="main": s.main=True; s.new("","")
        if not s.main: return
        if tag in SKIP_TAGS and not (tag=="header" and s.job is not None): s.skip+=1; return
        if tag=="article" and "job" in (a.get("class") or ""):
            s.job={"sect":a.get("data-sect",""),"w":a.get("data-w",""),"name":"","t":[]}; s.depth_job=1; return
        if s.job is not None and tag=="b" and not s.job["name"]: s.head_tag="jobname"; return
        if tag in("h1","h2","h3") and s.job is None: s.head_tag=(tag,a.get("id",""))
    def handle_endtag(s,tag):
        if tag=="title": s.in_title=False
        if tag=="main": s.main=False
        if not s.main: return
        if tag in SKIP_TAGS and not (tag=="header" and s.job is not None): s.skip=max(0,s.skip-1); return
        if tag=="article" and s.job is not None: s.jobs.append(s.job); s.job=None; return
        if tag=="b" and s.head_tag=="jobname": s.head_tag=None
        if tag in("h1","h2","h3") and isinstance(s.head_tag,tuple): s.head_tag=None
    def handle_data(s,d):
        if s.in_title: s.title+=d
        if not s.main or s.skip: return
        d=re.sub(r'\s+',' ',d).strip()
        if not d: return
        if s.job is not None:
            if s.head_tag=="jobname": s.job["name"]+=d
            s.job["t"].append(d); return
        if isinstance(s.head_tag,tuple): s.new(d,s.head_tag[1]); return
        if s.cur is not None: s.cur["t"].append(d)
idx=[]
for f in sorted(glob.glob("*.html")):
    if f in("search.html",): continue
    raw=open(f,encoding="utf-8").read()
    if "http-equiv=\"refresh\"" in raw or "<main" not in raw: continue
    p=P(); p.feed(raw)
    title=re.sub(r'\s*\|\s*생애설계 자문 포털\s*$','',html.unescape(p.title)).strip()
    cat=cat_of(f)
    if f=="work-saved.html": continue          # 모든 공고의 사본이라 제외
    for s in p.secs:
        text=" ".join(s["t"]).strip()
        if not s["h"] and not text: continue
        idx.append([cat,title,s["h"],f+("#"+s["id"] if s["id"] else ""),text[:1500]])
    for j in p.jobs:
        page={"기업":"work-company","공공기관":"work-public","학교":"work-school"}.get(j["sect"],"work-company")
        wk=j["w"].split("-")[-1]
        idx.append(["채용 공고",f'{j["sect"]} · {wk}주차',j["name"],f'{page}.html?q={j["name"]}'.replace(" ","%20"),re.sub(r'\s+',' '," ".join(j["t"]))[:500]])
js="window.LP_INDEX="+json.dumps(idx,ensure_ascii=False,separators=(",",":"))+";window.LP_CATS="+json.dumps([c for c,_ in CATS],ensure_ascii=False)+";"
open("assets/search-index.js","w").write(js)
body='''<h1>사이트 검색</h1>
<p class="lead">포털의 모든 페이지 내용과 채용 공고에서 찾습니다. 영역을 눌러 결과를 좁힐 수 있습니다.</p>
<form id="sf" class="card sf" role="search" onsubmit="return false"><label class="sr" for="sq">검색어</label>
<input type="search" id="sq" placeholder="예: 국민연금, 귀촌, 건강검진, 산학교수 (띄어쓰기로 여러 단어)" autocomplete="off" maxlength="60">
<div class="chips" id="sc" role="group" aria-label="영역 필터"></div></form>
<p id="sn" class="note" aria-live="polite"></p><div id="sr" class="srl"></div><p><button type="button" id="sm" class="btn" hidden>결과 더 보기</button></p>
<div class="pager"><a href="index.html">← 홈</a><a href="check.html">자가진단 →</a></div>
<script src="assets/search-index.js"></script><script src="assets/search.js"></script>'''
open("search.html","w").write(head("사이트 검색","search")+body+FOOT)
print("search index:",len(idx),"entries,",len(js)//1024,"KB")
