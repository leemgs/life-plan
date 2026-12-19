#!/usr/bin/env python3
"""docs/*.html 의 외부 링크(http/https)를 점검해 깨진 링크를 보고합니다. 표준 라이브러리만 사용.

사용법:  python3 tools/check_links.py [--timeout 15] [--workers 8]
- 종료 코드: 깨진 링크가 있으면 1, 없으면 0 (GitHub Actions 주간 점검에서 사용).
- '깨짐'은 404/410 응답이나 도메인 조회 실패(DNS)처럼 확실한 경우만 셉니다.
- 타임아웃·연결 오류·403/429·리다이렉트 등은 '확인 필요'로 표시하고 실패로 세지 않습니다. (해외 서버에서 국내 사이트가 느리거나 차단되는 경우가 많습니다)
"""
import re, sys, glob, ssl, socket, time, argparse, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
DOCS=Path(__file__).resolve().parent.parent/"docs"
UA="Mozilla/5.0 (compatible; life-plan-linkcheck/1.0)"
ap=argparse.ArgumentParser(); ap.add_argument("--timeout",type=float,default=15); ap.add_argument("--workers",type=int,default=8); a=ap.parse_args()
links={}
for f in sorted(glob.glob(str(DOCS/"*.html"))):
    for u in re.findall(r'href="(https?://[^"#]+)"',open(f,encoding="utf-8").read()):
        if "search.naver.com" in u: continue          # 사용자 입력 검색 링크
        links.setdefault(u.replace("&amp;","&"),set()).add(Path(f).name)
def check(u):
    last=("warn","unknown")
    for attempt in range(3):                      # 일시적 네트워크 오류는 최대 3회 시도
        dns_failed=False
        for method in ("HEAD","GET"):
            try:
                req=urllib.request.Request(u,method=method,headers={"User-Agent":UA})
                with urllib.request.urlopen(req,timeout=a.timeout,context=ssl.create_default_context()) as r: return u,"ok",r.status
            except urllib.error.HTTPError as e:
                if e.code in (404,410): return u,"bad",e.code
                last=("warn",e.code)
            except urllib.error.URLError as e:
                if isinstance(e.reason,socket.gaierror):
                    dns_failed=True; last=("bad","DNS 조회 실패")
                else:
                    last=("warn",type(e.reason).__name__)
            except Exception as e:
                last=("warn",type(e).__name__)
        if dns_failed and attempt<2:              # 해외 러너에서 간헐적 DNS 실패가 있어 재시도
            time.sleep(1+attempt)
            continue
        break
    return u,last[0],last[1]
with ThreadPoolExecutor(a.workers) as ex: res=list(ex.map(check,sorted(links)))
bad=[r for r in res if r[1]=="bad"]; warn=[r for r in res if r[1]=="warn"]
print(f"검사한 링크 {len(res)}개: 정상 {len(res)-len(bad)-len(warn)} · 확인 필요 {len(warn)} · 깨짐 {len(bad)}")
for u,_,c in warn: print("  [확인 필요]",c,u,"←",", ".join(sorted(links[u])))
for u,_,c in bad: print("  [깨짐]",c,u,"←",", ".join(sorted(links[u])))
sys.exit(1 if bad else 0)
