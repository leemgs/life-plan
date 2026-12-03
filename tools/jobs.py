"""채용 공고 데이터 로드 및 카드/주차 탭 HTML 렌더링."""
import re, glob, os, html, datetime
from parse import parse, AGE, RANK
from paths import BACKUP
E=html.escape
BASE=str(BACKUP)+"/"
AGEP=lambda p: bool(re.search(r'세\s*↓',p) or p in("연령 무관","연령","무관"))
def groups(e):
    """split employer 'rest' (raw paragraphs incl. meta) into groups"""
    # re-derive from raw: parse() already removed first loc/age/dl; so re-parse from lines
    return None
def full_parse(path):
    lines=open(path,encoding="utf-8").read().split("\n")
    i=next(k for k,l in enumerate(lines) if l.strip()=="기타")+1
    lines=lines[i:]
    from parse import paras, SECT
    blocks=[];cur=None
    for l in lines:
        s=l.strip()
        if s in SECT: cur={"sect":s,"lines":[]};blocks.append(cur)
        elif cur is not None: cur["lines"].append(l)
    out=[]
    for b in blocks:
        P=paras(b["lines"])
        if len(P)<2: continue
        name,info=P[0],P[1]; T=P[2:]
        dl=[p for p in T if re.search(r'마감|^\[접속\]$|^\d{2,3}-\d{3,4}-\d{4}$|문의처',p)]
        T=[p for p in T if p not in dl]
        gs=[];cur=[]
        for p in T:
            cur.append(p)
            if AGEP(p):
                age=p.replace(" ","")
                if p=="연령": age="연령무관"
                loc=cur[-2] if len(cur)>=2 else ""
                gs.append({"c":cur[:-2] if len(cur)>=2 else [],"loc":loc,"age":age}); cur=[]
        if cur:
            if gs and not gs[-1].get("tail"): gs[-1]["c"]+=cur   # continuation rows share last group's loc/age
            else: gs.append({"c":cur,"loc":"","age":""})
        out.append({"sect":b["sect"],"name":name,"info":info,"groups":gs,"dl":dl})
    return out
def positions(c):
    idx=[k for k,p in enumerate(c) if len(p)<=24 and RANK.match(p)]
    # a rank must be preceded by a position paragraph
    idx=[k for k in idx if k>=1]
    # drop rank idx that directly follow another rank idx (it'd be the position of next)
    ps=[];last=0;res=[]
    if not idx:
        return [{"t":c[0],"r":"","d":c[1:]}] if c else []
    starts=[]
    for k in idx:
        s=k-1
        if starts and s<=starts[-1][1]: continue
        starts.append((s,k))
    if starts[0][0]>0:
        res.append({"t":"","r":"","d":c[:starts[0][0]]})
    for n,(s,k) in enumerate(starts):
        end=starts[n+1][0] if n+1<len(starts) else len(c)
        res.append({"t":c[s],"r":c[k],"d":c[k+1:end]})
    return res
def due(dl,week):
    """마감 문구(dl)에서 마감일을 ISO(YYYY-MM-DD)로 추출. 없으면 빈 문자열(예: '채용시 마감')."""
    y,wk=(int(x) for x in week.split("-"))
    for t in dl:
        t=t.replace("1276(","12.7(")   # 2026-48 한성대 원문 오타('1276' = 12.7)
        m=re.search(r'(\d{1,2})\s*[.월]\s*(\d{1,2})',t)
        if not m: continue
        mo,d=int(m.group(1)),int(m.group(2))
        yy=y+1 if mo<=2 and wk>=40 else y     # 연말 주차의 1~2월 마감은 다음 해
        try: return datetime.date(yy,mo,d).isoformat()
        except ValueError: continue
    return ""

# ---- 검색 필터용 분류 (지역 · 직급 · 연령) ----
REGIONS=[("서울","서울 강남 송파 마포 강서 마곡 여의도 구로 가산 종로 성수 용산 잠실"),
 ("경기","경기 수원 화성 판교 성남 용인 동탄 안양 안산 안성 파주 여주 고양 포천 남양주 평택 이천 광명 시흥 부천 의왕 과천 하남 구리 김포 오산 군포 양평 의정부 일산 영통"),
 ("인천","인천 송도"),("충청·세종·대전","대전 세종 천안 청주 당진 청양 충남 충북 아산 공주 보령 서산 음성 진천 오송 충주"),
 ("강원","강릉 원주 춘천 강원 속초"),("영남","울산 부산 대구 김해 창원 구미 포항 경북 경남 거제 진주 경산 김천"),
 ("호남·제주","광주 군산 전북 전남 전주 목포 여수 제주 나주 순천"),("해외","베트남 호치민 해외 중국 미국 일본 태국 인도 싱가포르 하노이"),("전국","전국 무관 재택")]
RANKS=[("임원급","임원 상무 전무 이사 부사장 대표 CEO 본부장 고문 단장 원장"),("부장급","부장 수석"),("차장·과장급","차장 과장"),
 ("팀장급","팀장"),("교수","교수"),("계약·정규직","계약직 정규직"),]
def regions(e):
    out=[]
    for g in e["groups"]:
        loc=g["loc"].replace("경기 광주","경기")          # '광주'가 호남으로 오분류되지 않도록
        hit=[n for n,ks in REGIONS if any(k in loc for k in ks.split())]
        for n in (hit or ["기타"]):
            if n not in out: out.append(n)
    return out or ["기타"]
def ranks(e):
    out=[]
    for g in e["groups"]:
        for p in positions(g["c"]):
            r=p["r"]
            hit=[n for n,ks in RANKS if any(k in r for k in ks.split())]
            if re.search(r'\d급|서기관|전문직|원급',r): hit.append("공공 직급")
            if not r: hit=["직급 미표기"]
            for n in (hit or ["직급 미표기"]):
                if n not in out: out.append(n)
    return out or ["직급 미표기"]
def agecap(e):
    """카드의 연령 상한(세). 무관/미표기는 999. 여러 포지션이면 가장 큰 값."""
    caps=[]
    for g in e["groups"]:
        n=[int(x) for x in re.findall(r'(\d+)\s*세',g["age"])]
        caps.append(max(n) if n and "무관" not in g["age"] else 999)
    return max(caps) if caps else 999
def card(e,week,jid=None,sect=""):
    h=f'<article class="job" data-id="{E(jid or "")}" data-sect="{E(sect or e["sect"])}" data-w="{week}" data-due="{due(e["dl"],week)}" data-reg="{"|".join(regions(e))}" data-rk="{"|".join(ranks(e))}" data-age="{agecap(e)}" data-dl="{E(" ".join(e["dl"]))}">'
    h+=f'<header><div class="jtop"><b>{E(e["name"])}</b></div><span class="jinfo">{E(e["info"])}</span></header>'
    for g in e["groups"]:
        for p in positions(g["c"]):
            t=f'<b>{E(p["t"])}</b>' if p["t"] else ''
            r=f' <span class="rank">{E(p["r"])}</span>' if p["r"] else ''
            d=''.join(f'<p>{E(x)}</p>' for x in p["d"])
            h+=f'<div class="pos">{t}{r}{d}</div>'
        meta=[x for x in (g["loc"],g["age"]) if x]
        if meta: h+='<div class="meta">'+' · '.join(E(m) for m in meta)+'</div>'
    if e["dl"]:
        h+='<div class="dl"><span class="dlt">'+E(" / ".join(x.replace("[접속]","").strip() for x in e["dl"] if x.strip()!="[접속]"))+'</span>'
        if any("[접속]" in x for x in e["dl"]): h+=' <span class="note">· 공고 링크는 제공되지 않았습니다</span>'
        h+='</div>'
    return h+'</article>'
def load():
    D={}
    for f in sorted(glob.glob(BASE+"*.txt")):
        w=os.path.basename(f)[:-4]; D[w]=full_parse(f)
    # 2026-49 용인대 row: details supplied by the user earlier in the conversation
    for e in D.get("2026-49",[]):
        if e["name"]=="용인대학교" and not e["dl"]:
            e["groups"][0]["c"]+=["사회복지 관련자격증"]; e["groups"][0]["loc"]="용인"; e["groups"][0]["age"]="65세↓"
            e["dl"]=["12.10(목) 마감","문의처: 031-8020-3412"]
    return D
def _ids(es,w):
    """주차+기관명으로 공고 ID 부여(같은 주차 중복 기관은 #2, #3 …). 북마크 키로 쓰이므로 백업 원문이 같으면 항상 같은 값."""
    seen={};out=[]
    for e in es:
        k=f'{w}:{e["name"]}';seen[k]=seen.get(k,0)+1
        out.append(k if seen[k]==1 else f'{k}#{seen[k]}')
    return out
def _filters():
    ages=''.join(f'<option value="{a}">{a}세</option>' for a in range(50,66))
    return ('<details class="jfilter" id="jfilter"><summary>🔎 상세 필터 <span id="jfn" class="jfn"></span></summary><div class="fbody">'
      '<fieldset><legend>지역</legend><div class="chips" id="f-reg"></div></fieldset>'
      '<fieldset><legend>직급</legend><div class="chips" id="f-rk"></div></fieldset>'
      '<div class="frow"><label>내 나이 <select id="f-age"><option value="">전체</option>'+ages+'</select></label>'
      '<label>마감 <select id="f-due"><option value="">전체</option><option value="3">3일 이내</option><option value="7">7일 이내</option><option value="14">14일 이내</option></select></label>'
      '<button type="button" id="f-reset" class="ghost">필터 초기화</button></div>'
      '<p class="note">지역·직급은 여러 개 고르면 하나라도 해당되는 공고를 보여 줍니다. 내 나이를 고르면 연령 제한이 그 나이 이상이거나 제한이 없는(미표기 포함) 공고만 보입니다. 분류는 공고 원문 표기를 단순 규칙으로 나눈 것이라 참고용입니다.</p>'
      '</div></details>')
def _tools(extra=""):
    return ('<div class="jtools"><input type="search" id="jsearch" placeholder="직무 · 지역 · 키워드로 검색" aria-label="공고 검색">'
      '<label class="hide"><input type="checkbox" id="hideexp"'+(' ' if extra else ' checked')+'> 마감된 공고 숨기기</label>'
      +extra+'<label class="hide">정렬 <select id="jsort" aria-label="정렬"><option value="">게시 순</option><option value="due">마감 임박순</option></select></label></div>')
def render(sect):
    D=load();weeks=sorted(D,reverse=True)
    tabs=''.join(f'<button type="button" data-w="{w}"{" class=on" if i==0 else ""}>{w.split("-")[1]}주차 <small>({sum(1 for e in D[w] if e["sect"]==sect)})</small></button>' for i,w in enumerate(weeks))
    body=''
    for i,w in enumerate(weeks):
        ids=dict(zip((id(e) for e in D[w]),_ids(D[w],w)))
        cards=''.join(card(e,w,ids[id(e)]) for e in D[w] if e["sect"]==sect)
        body+=f'<section class="week" data-w="{w}"{"" if i==0 else " hidden"}><h3>2026년 {w.split("-")[1]}주차 공고</h3><div class="jobs">{cards or "<p>해당 주차 공고가 없습니다.</p>"}</div></section>'
    only='<label class="hide"><input type="checkbox" id="onlysaved"> ★ 관심 공고만 보기</label>'
    return (f'<div id="jobs"><div class="wtabs" role="tablist" aria-label="주차 선택">{tabs}</div>'+_tools(only)+_filters()+
      '<p class="jsaved"><a href="work-saved.html">★ 관심 공고 모아보기 <span id="savedn">0</span>건 →</a></p>'
      f'<p id="jcount" aria-live="polite"></p>{body}</div><script src="assets/jobs.js"></script>')
def render_saved():
    """관심 공고 모아보기: 모든 주차·분류의 공고를 담아 두고 JS가 북마크한 것만 보여 줍니다."""
    D=load();cards=''
    for w in sorted(D,reverse=True):
        ids=dict(zip((id(e) for e in D[w]),_ids(D[w],w)))
        cards+=''.join(card(e,w,ids[id(e)]) for e in D[w])
    return (f'<div id="jobs" data-mode="saved">'+_tools()+_filters()+
      '<p class="icsrow"><button type="button" id="icsall" class="btn" disabled>📅 관심 공고 마감일 .ics 받기</button> <span class="note">구글·애플·아웃룩 캘린더에서 열 수 있습니다. 마감 3일 전 · 하루 전 오전 9시 알림이 포함됩니다. 마감이 지난 공고와 마감일이 없는 공고는 제외됩니다.</span></p><p id="jcount" aria-live="polite"></p><p class="note" id="jnone" hidden>아직 관심 공고가 없습니다. 기업 · 공공기관 · 학교 공고 카드의 ☆ 버튼을 눌러 담아 보세요.</p>'
      f'<section class="week" data-w="saved"><div class="jobs">{cards}</div></section></div><script src="assets/jobs.js"></script>')
if __name__=="__main__":
    D=load()
    for w in D: print(w,len(D[w]),{s:sum(1 for e in D[w] if e["sect"]==s) for s in("기업","공공기관","학교")})
    for e in D["2026-47"][:3]+D["2026-45"][-3:]: print(card(e,"x")[:700]);print()
