/* 자동 생성(tools/build_pwa.py) — 직접 수정하지 마세요. 파일 목록이 바뀌면 버전이 바뀌어 캐시가 갱신됩니다. */
const CACHE="life-plan-ac702d31c8";
const PRECACHE=["./", "README.md", "assets/backup.js", "assets/board.js", "assets/budget.js", "assets/check.js", "assets/checklist.js", "assets/dashboard.js", "assets/dday.js", "assets/family.js", "assets/fcalc.js", "assets/health.js", "assets/icon-180.png", "assets/icon-32.png", "assets/icon-512.png", "assets/icon.svg", "assets/jobs.js", "assets/leisure.js", "assets/network.js", "assets/pension.js", "assets/plan.js", "assets/search-index.js", "assets/search.js", "assets/site.js", "assets/treeprep.js", "assets/ui.js", "assets/viz.css", "assets/viz.js", "backup.html", "check.html", "checklist.html", "config/access.json", "family-tools.html", "family.html", "finance-budget.html", "finance-calc.html", "finance-pension.html", "finance.html", "health-tracker.html", "health.html", "index.html", "leisure-test.html", "leisure.html", "plan.html", "program.html", "relationship-map.html", "relationship.html", "search.html", "style.css", "work-board.html", "work-company.html", "work-fire.html", "work-future.html", "work-professor.html", "work-public.html", "work-rural.html", "work-saved.html", "work-school.html", "work-sme.html", "work-tree.html", "work.html", "manifest.webmanifest"];
self.addEventListener("install",e=>{
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(PRECACHE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("life-plan-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
// 네트워크 우선(항상 최신) → 실패(오프라인) 시 캐시. 같은 출처의 GET 요청만 처리합니다.
self.addEventListener("fetch",e=>{
  const r=e.request; if(r.method!=="GET") return; const u=new URL(r.url); if(u.origin!==location.origin) return;
  e.respondWith(fetch(r).then(res=>{ if(res.ok){ const cp=res.clone(); caches.open(CACHE).then(c=>c.put(r,cp)); } return res; })
    .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==="navigate"?caches.match("index.html"):Response.error()))));
});
