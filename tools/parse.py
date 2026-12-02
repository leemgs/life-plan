"""backup/*.txt(주차별 채용 공고 원본) 파서. 단독 실행 시 요약을 출력합니다."""
import re, json, glob, os
from paths import ROOT, BACKUP
SECT={"기업","공공기관","학교"}
AGE=re.compile(r'(\d+세\s*↓|연령\s*\n?\s*무관|^연령$)')
DL=re.compile(r'마감|^\[접속\]$|^\d{2,3}-\d{3,4}-\d{4}$|문의처|^\*\s*등기')
RANK=re.compile(r'^(?:\S*?(?:부장|차장|과장|상무|이사|임원|전무|팀장급?|정규직|계약직|무기계약직|전문직|서기관|원급|\d급|급|CEO|전문위원|기술기능직|단장|원장|7급|8급|교수)\S*)(?:[\s~\-].*)?$')
def paras(lines):
    out=[];cur=[]
    for l in lines:
        if l.strip()=="" :
            if cur: out.append(cur); cur=[]
            else: pass
        else: cur.append(l.strip())
    if cur: out.append(cur)
    return [" ".join(p) for p in out]
def parse(path):
    lines=open(path,encoding="utf-8").read().split("\n")
    # skip header through first "기타"
    i=next(k for k,l in enumerate(lines) if l.strip()=="기타")+1
    lines=lines[i:]
    blocks=[];cur=None
    for idx,l in enumerate(lines):
        s=l.strip()
        if s in SECT:
            cur={"sect":s,"lines":[]};blocks.append(cur)
        elif cur is not None: cur["lines"].append(l)
    res=[]
    for b in blocks:
        P=paras(b["lines"])
        if not P: continue
        meta={"age":"","loc":"","dl":[]}
        # find age idx (first)
        ai=next((k for k,p in enumerate(P) if re.search(r'세\s*↓',p) or p in("연령 무관","연령")),None)
        li=None
        if ai is not None:
            meta["age"]=P[ai].replace(" ","")
            if P[ai]=="연령": meta["age"]="연령무관"
            li=ai-1
        keep=[]
        for k,p in enumerate(P):
            if k==ai: continue
            if DL.search(p) and k!=0:
                meta["dl"].append(p); continue
            keep.append((k,p))
        if li is not None and li>=2:
            meta["loc"]=P[li]
            keep=[(k,p) for k,p in keep if k!=li]
        txt=[p for k,p in keep]
        # employer name + info
        name=txt[0] if txt else ""
        info=txt[1] if len(txt)>1 else ""
        rest=txt[2:]
        res.append({"sect":b["sect"],"name":name,"info":info,"rest":rest,**meta})
    return res
if __name__=="__main__":
    base=str(BACKUP)+"/"
    out={}
    for f in sorted(glob.glob(base+"*.txt")):
        w=os.path.basename(f)[:-4]
        out[w]=parse(f)
        print(w,len(out[w]),{s:sum(1 for e in out[w] if e["sect"]==s) for s in SECT})
    json.dump(out,open(str(ROOT/"tools"/"jobs_raw.json"),"w"),ensure_ascii=False,indent=1)
