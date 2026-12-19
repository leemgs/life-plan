#!/usr/bin/env python3
"""docs/*.html 의 외부 링크(http/https)를 점검해 깨진 링크를 보고합니다. 표준 라이브러리만 사용.

사용법:  python3 tools/check_links.py [--timeout 20] [--workers 8] [--retries 2]

결과 구분과 종료 코드
- 정상: HTTP 응답 확인 (2xx/3xx/401 등).
- 깨짐 (종료 코드 1): 404/410 응답(HEAD 404/410 은 GET으로 한 번 더 확인) 또는 도메인 조회 실패
  (DNS NXDOMAIN 을 공인 DNS-over-HTTPS 로 재확인한 경우).
- 확인 필요: 타임아웃·연결 끊김·403/429·5xx·TLS 오류 등 응답만으로 깨짐을 확정할 수 없는 경우. 실패로 세지 않습니다.
- 해외 차단(국내 전용): .go.kr/.or.kr 국내 공공 사이트가 해외 러너에서 타임아웃·연결 끊김·400 Request Blocked 로
  막히는 경우. 깨짐으로 세지 않고 따로 표시합니다.

GitHub Actions 해외(미국) 러너에서 국내 공공기관 사이트가 해외 IP 차단·비표준 TLS(구형 암호협상)·일시적 DNS 실패
때문에 실제로는 정상인 링크가 '깨짐'으로 오인되던 문제를 줄이기 위한 처리입니다.
"""
import re, sys, glob, ssl, socket, time, json, argparse, http.client
import urllib.request, urllib.error, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

DOCS = Path(__file__).resolve().parent.parent / "docs"
# 일반 브라우저와 같은 User-Agent/헤더 (비브라우저 UA를 막는 국내 사이트 대응)
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) "
      "Chrome/131.0.0.0 Safari/537.36")
HEADERS = {"User-Agent": UA,
           "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
           "Accept-Language": "ko-KR,ko;q=0.9,en;q=0.8"}
# 국내 공공·공익 기관 도메인: 해외 IP 차단(WAF)·해외 라우팅 차단이 잦음
DOMESTIC_SUFFIXES = (".go.kr", ".or.kr")
DOH_URL = "https://dns.google/resolve?name={}&type={}"

ap = argparse.ArgumentParser()
ap.add_argument("--timeout", type=float, default=15)
ap.add_argument("--workers", type=int, default=8)
ap.add_argument("--retries", type=int, default=2)
a = ap.parse_args()


def _relaxed_ctx():
    ctx = ssl.create_default_context()
    try:
        ctx.set_ciphers("DEFAULT:@SECLEVEL=1")   # 구형 TLS 협상만 받는 국내 사이트(yongin.go.kr 등) 대응
    except ssl.SSLError:
        pass
    return ctx


CTX = ssl.create_default_context()
CTX_RELAXED = _relaxed_ctx()


def fetch(url, method, ctx):
    """(kind, detail) 반환. kind: ok / http / ssl / dns / timeout / reset / neterr"""
    try:
        req = urllib.request.Request(url, method=method, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=a.timeout, context=ctx) as r:
            return "ok", r.status
    except urllib.error.HTTPError as e:
        return "http", e.code
    except urllib.error.URLError as e:
        r = e.reason
        if isinstance(r, ssl.SSLError):
            return "ssl", "SSLError"
        if isinstance(r, socket.gaierror):
            return "dns", "DNS 조회 실패"
        if isinstance(r, (TimeoutError, socket.timeout)):
            return "timeout", "TimeoutError"
        if isinstance(r, http.client.RemoteDisconnected):
            return "reset", "RemoteDisconnected"
        if isinstance(r, (ConnectionResetError, ConnectionAbortedError)):
            return "reset", type(r).__name__
        return "neterr", type(r).__name__
    except (TimeoutError, socket.timeout):
        return "timeout", "TimeoutError"
    except http.client.RemoteDisconnected:
        return "reset", "RemoteDisconnected"
    except (ConnectionResetError, ConnectionAbortedError):
        return "reset", type(sys.exc_info()[1]).__name__
    except Exception as e:                        # 그 밖의 연결 오류
        return "neterr", type(e).__name__


def _doh(host, rtype):
    """공인 DNS-over-HTTPS 조회. (status, answer) 또는 (None, [])"""
    try:
        url = DOH_URL.format(urllib.parse.quote(host), rtype)
        req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/dns-json"})
        with urllib.request.urlopen(req, timeout=min(a.timeout, 10), context=CTX) as r:
            d = json.load(r)
        return d.get("Status"), d.get("Answer") or []
    except Exception:
        return None, []


def dns_status(host):
    """'resolved' / 'nxdomain' / 'unknown' — 로컬 DNS 실패가 진짜 없는 도메인인지 확인."""
    for rtype in ("A", "AAAA"):
        st, ans = _doh(host, rtype)
        if st == 0 and ans:
            return "resolved"
        if st == 3:
            return "nxdomain"
        if st is None:
            return "unknown"
    return "unknown" if st is None else ("nxdomain" if st == 3 else "unknown")


def check(u):
    host = (urllib.parse.urlsplit(u).hostname or "").lower()
    domestic = host.endswith(DOMESTIC_SUFFIXES)
    kind, detail = "neterr", "unknown"
    for attempt in range(a.retries + 1):          # 일시적 네트워크 오류는 백오프를 두고 재시도
        # HEAD 우선, HEAD 가 거부(400/403/405/501)하거나 404/410 이면 GET 으로 재확인
        method = "HEAD"
        for _ in range(2):
            kind, detail = fetch(u, method, CTX)
            if kind == "ssl":                     # 구형 TLS 사이트는 완화 컨텍스트로 한 번 더 시도
                k2, d2 = fetch(u, method, CTX_RELAXED)
                if k2 == "ok":
                    return u, "ok", d2
                if k2 == "http":
                    kind, detail = k2, d2
            if kind == "ok":
                return u, "ok", detail
            if kind == "http":
                if detail in (404, 410):
                    if method == "HEAD":
                        method = "GET"
                        continue
                    return u, "bad", detail
                if detail in (400, 403, 405, 501) and method == "HEAD":
                    method = "GET"
                    continue
            break
        if kind == "timeout":
            last = ("transient", "TimeoutError")
        elif kind == "reset":
            last = ("transient", detail)
        elif kind == "dns":
            last = ("dns", "DNS 조회 실패")
        elif kind == "http":
            last = ("transient" if (detail >= 500 or detail == 429) else "unknown", detail)
        elif kind == "ssl":
            last = ("unknown", "SSLError")
        else:
            last = ("unknown", detail)
        if last[0] == "transient" and attempt < a.retries:
            time.sleep(1 + attempt)
            continue
        break

    if last[0] == "dns":                          # DNS 실패는 공인 DoH 로 도메인 존재 여부 확인
        st = dns_status(host)
        if st == "nxdomain":
            return u, "bad", "DNS 조회 실패"
        if st == "resolved":
            return u, "warn", "DNS 일시 오류(도메인 존재)"
        return u, "warn", "DNS 조회 실패(확인 불가)"
    if domestic and (last[0] == "transient" or
                     (kind == "http" and (detail in (400, 403, 429) or detail >= 500))):
        return u, "blocked", last[1]           # 국내 공공 사이트의 해외 접근 차단 — 깨짐 아님
    return u, "warn", last[1]


links = {}
for f in sorted(glob.glob(str(DOCS / "*.html"))):
    for u in re.findall(r'href="(https?://[^"#]+)"', open(f, encoding="utf-8").read()):
        if "search.naver.com" in u:
            continue                              # 사용자 입력 검색 링크
        links.setdefault(u.replace("&amp;", "&"), set()).add(Path(f).name)

with ThreadPoolExecutor(a.workers) as ex:
    res = list(ex.map(check, sorted(links)))
ok = [r for r in res if r[1] == "ok"]
bad = [r for r in res if r[1] == "bad"]
warn = [r for r in res if r[1] == "warn"]
blocked = [r for r in res if r[1] == "blocked"]
print(f"검사한 링크 {len(res)}개: 정상 {len(ok)} · 확인 필요 {len(warn)} · 해외 차단(국내 전용) {len(blocked)} · 깨짐 {len(bad)}")
for u, _, c in blocked:
    print("  [해외 차단] 국내 전용·해외 IP 차단 가능", c, u, "←", ", ".join(sorted(links[u])))
for u, _, c in warn:
    print("  [확인 필요]", c, u, "←", ", ".join(sorted(links[u])))
for u, _, c in bad:
    print("  [깨짐]", c, u, "←", ", ".join(sorted(links[u])))
sys.exit(1 if bad else 0)
