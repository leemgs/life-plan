"""PWA 파일 생성: manifest.webmanifest, sw.js (docs/ 전체를 미리 캐시, 온라인에서는 네트워크 우선). build.py 의 마지막 단계."""
import os, json, hashlib
from paths import DOCS
os.chdir(DOCS)
SKIP={"sw.js"}
files=sorted(os.path.relpath(os.path.join(r,f),".").replace(os.sep,"/") for r,_,fs in os.walk(".") for f in fs if f not in SKIP)
files=[f for f in files if not f.startswith(".")]
h=hashlib.sha256()
for f in files: h.update(f.encode()); h.update(open(f,"rb").read())
ver=h.hexdigest()[:10]
json.dump({"name":"생애설계 자문 포털","short_name":"생애설계","description":"56세 희망퇴직(2031년)을 준비하는 재직자를 위한 생애설계 · 전직 · 재취업 정보 포털","lang":"ko","start_url":"index.html","scope":"./",
 "display":"standalone","background_color":"#f4f6f9","theme_color":"#1b4f8a",
 "icons":[{"src":"assets/icon-180.png","sizes":"180x180","type":"image/png"},{"src":"assets/icon-512.png","sizes":"512x512","type":"image/png"},{"src":"assets/icon-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"},{"src":"assets/icon.svg","sizes":"any","type":"image/svg+xml"}]},
 open("manifest.webmanifest","w"),ensure_ascii=False,indent=1)
pre=["./"]+[f for f in files if f!="manifest.webmanifest"]+["manifest.webmanifest"]
open("sw.js","w").write(f'''/* 자동 생성(tools/build_pwa.py) — 직접 수정하지 마세요. 파일 목록이 바뀌면 버전이 바뀌어 캐시가 갱신됩니다. */
const CACHE="life-plan-{ver}";
const PRECACHE={json.dumps(pre,ensure_ascii=False)};
self.addEventListener("install",e=>{{
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(PRECACHE.map(u=>c.add(u).catch(()=>{{}})))).then(()=>self.skipWaiting()));
}});
self.addEventListener("activate",e=>{{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("life-plan-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
}});
// 네트워크 우선(항상 최신) → 실패(오프라인) 시 캐시. 같은 출처의 GET 요청만 처리합니다.
self.addEventListener("fetch",e=>{{
  const r=e.request; if(r.method!=="GET") return; const u=new URL(r.url); if(u.origin!==location.origin) return;
  e.respondWith(fetch(r).then(res=>{{ if(res.ok){{ const cp=res.clone(); caches.open(CACHE).then(c=>c.put(r,cp)); }} return res; }})
    .catch(()=>caches.match(r,{{ignoreSearch:true}}).then(m=>m||(r.mode==="navigate"?caches.match("index.html"):Response.error()))));
}});
''')
print("pwa:",ver,len(files),"files")
