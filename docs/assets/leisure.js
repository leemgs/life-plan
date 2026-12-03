/* 여가 취향 테스트: 10문항 → 5차원 프로필 → 여가활동 추천(거리 기반). localStorage(life-plan-leisure-v1)에만 저장. */
(function () {
  var qs = document.getElementById("lz-qs"); if (!qs) return;
  var D = JSON.parse(document.getElementById("lz-data").textContent), KEY = "life-plan-leisure-v1";
  var st; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { st = {}; } st.a = st.a || {}; st.fav = st.fav || {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var SC = ["전혀 아니다", "아니다", "보통", "그렇다", "매우 그렇다"], DK = ["act", "soc", "out", "lrn", "bud"];

  qs.innerHTML = D.qs.map(function (q, i) {
    return '<fieldset class="lz-q"><legend>' + (i + 1) + ". " + esc(q.t) + '</legend><div class="opts">' + [1, 2, 3, 4, 5].map(function (v) {
      return '<label title="' + SC[v - 1] + '"><input type="radio" name="q' + i + '" value="' + v + '"' + (st.a["q" + i] === v ? " checked" : "") + "><span>" + v + "</span></label>"; }).join("") + "</div></fieldset>";
  }).join("") + '<p class="note">1 = 전혀 아니다 · 3 = 보통 · 5 = 매우 그렇다</p>';
  qs.addEventListener("change", function (e) { if (e.target.name) { st.a[e.target.name] = +e.target.value; save(); render(); } });

  function profile() { // 차원별 0~1 (두 문항 평균을 1~5 → 0~1)
    var s = {}, n = {}; D.qs.forEach(function (q, i) { var v = st.a["q" + i]; if (v) { s[q.d] = (s[q.d] || 0) + v; n[q.d] = (n[q.d] || 0) + 1; } });
    var p = {}; DK.forEach(function (k) { p[k] = n[k] ? (s[k] / n[k] - 1) / 4 : null; }); return p;
  }
  function render() {
    var done = Object.keys(st.a).length, out = document.getElementById("lz-out"), p = profile();
    if (done < D.qs.length) { out.innerHTML = '<div class="card"><p class="note" style="margin:0">' + D.qs.length + "문항 중 " + done + "문항 답했습니다. 모두 답하면 결과가 표시됩니다.</p></div>"; document.getElementById("lz-search").hidden = true; return; }
    var h = '<h2>나의 여가 성향</h2><div class="card">' + DK.map(function (k) { var v = Math.round(p[k] * 100); return '<div class="bar-row"><span class="bl" style="white-space:nowrap;min-width:68px">' + D.dim[k] + '</span><div class="track"><div class="fill ok" style="width:' + v + '%"></div></div><span class="bv">' + v + "</span></div>"; }).join("") + "</div>";
    var comment = [];
    if (p.act >= .6 && p.out >= .6) comment.push("몸을 움직이며 야외에서 보내는 시간이 잘 맞는 편입니다.");
    if (p.soc >= .6) comment.push("사람들과 함께할 때 에너지를 얻는 편이라 모임형 활동이 어울립니다.");
    if (p.soc <= .4) comment.push("혼자만의 시간이 충전이 되는 편이라 개인 취미가 잘 맞습니다. 다만 퇴직 후 관계를 위해 가벼운 모임 하나는 열어 두세요.");
    if (p.lrn >= .6) comment.push("배우고 만드는 활동에서 보람을 느끼는 편입니다.");
    if (p.bud <= .4) comment.push("비용이 적게 드는 활동으로도 충분히 만족할 수 있습니다.");
    if (comment.length) h += '<ul class="lz-c">' + comment.map(function (c) { return "<li>" + c + "</li>"; }).join("") + "</ul>";
    var rank = D.act.map(function (a) { var d = 0; DK.forEach(function (k, i) { d += Math.abs(a.v[i] - p[k]); }); return { a: a, s: Math.round((1 - d / 5) * 100) }; }).sort(function (x, y) { return y.s - x.s; });
    h += '<h2>어울리는 여가활동 TOP 8</h2><div class="grid">' + rank.slice(0, 8).map(function (r, i) {
      var f = !!st.fav[r.a.n]; return '<div class="card lz-a"><h3 style="margin-top:0">' + (i + 1) + ". " + esc(r.a.n) + ' <small class="note">' + r.s + '%</small><button type="button" class="star lz-f" data-n="' + esc(r.a.n) + '" aria-pressed="' + f + '" aria-label="' + esc(r.a.n) + (f ? " 관심 해제" : " 관심 추가") + '">' + (f ? "★" : "☆") + "</button></h3><p>" + esc(r.a.d) + "</p></div>"; }).join("") + "</div>";
    var favs = Object.keys(st.fav);
    h += '<div class="card"><h3 style="margin-top:0">퇴직 전에 시작해 볼 활동' + (favs.length ? " (관심 " + favs.length + "개)" : "") + "</h3>" + (favs.length ? "<ul>" + favs.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + '</ul><p class="note">관심 활동 중 하나를 골라 이번 달 체험 일정을 잡아 보세요. 목표는 <a href="check.html">자가진단의 여가 실천 계획</a>에 적어 두면 생애설계서에 반영됩니다.</p>' : '<p class="note">마음에 드는 활동의 ☆를 눌러 관심 목록에 담아 보세요.</p>') + "</div>";
    out.innerHTML = h; document.getElementById("lz-search").hidden = false;
  }
  document.getElementById("lz-out").addEventListener("click", function (e) { var n = e.target.getAttribute && e.target.getAttribute("data-n"); if (!n) return; if (st.fav[n]) delete st.fav[n]; else st.fav[n] = 1; save(); render(); });
  function links() {
    var r = document.getElementById("lz-region").value.trim(), box = document.getElementById("lz-links");
    if (!r) { box.innerHTML = '<span class="note">지역을 입력하세요.</span>'; return; }
    box.innerHTML = ["평생학습관", "복지관 프로그램", "취미 동호회", "문화센터 강좌", "자원봉사센터"].map(function (k) { return '<a class="chip" target="_blank" rel="noopener noreferrer" href="https://search.naver.com/search.naver?query=' + encodeURIComponent(r + " " + k) + '">' + esc(r + " " + k) + "</a>"; }).join("");
  }
  document.getElementById("lz-region").addEventListener("input", links); links();
  render();
})();
