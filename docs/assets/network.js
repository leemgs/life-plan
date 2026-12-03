/* 인간관계 지도: 사람 · 구분 · 거리 · 퇴직 후 계획을 입력하면 동심원 지도와 요약을 보여 줍니다. localStorage(life-plan-network-v1)에만 저장. */
(function () {
  var map = document.getElementById("nw-map"); if (!map) return;
  var KEY = "life-plan-network-v1", MAX = 60;
  var CATS = ["가족·친척", "친구", "직장·거래처", "모임·동호회", "이웃·지역", "기타"], RINGS = { 1: "핵심", 2: "가까움", 3: "지인" };
  var STS = { keep: "계속 이어감", fade: "소원해질 듯", "new": "새로 만들고 싶음" };
  var list; try { list = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { list = []; } if (!Array.isArray(list)) list = [];
  function save() { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var catSel = document.getElementById("nw-cat"); catSel.innerHTML = CATS.map(function (c, i) { return '<option value="' + i + '">' + c + "</option>"; }).join("");

  function draw() {
    var W = 580, H = 460, cx = 290, cy = 230, R = [0, 62, 112, 164], g = "", n = list.length, labels = n <= 30;
    [3, 2, 1].forEach(function (r) { g += '<circle class="nwr" cx="' + cx + '" cy="' + cy + '" r="' + R[r] + '"/><text class="nwrt" x="' + (cx + 4) + '" y="' + (cy - R[r] + 12) + '">' + RINGS[r] + "</text>"; });
    CATS.forEach(function (c, i) {
      var a = -Math.PI / 2 + i * Math.PI / 3, x = cx + R[3] * Math.cos(a), y = cy + R[3] * Math.sin(a), la = a + Math.PI / 6, lx = cx + (R[3] + 24) * Math.cos(la), ly = cy + (R[3] + 24) * Math.sin(la);
      g += '<line class="nwa" x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '"/><text class="nwc" x="' + lx.toFixed(1) + '" y="' + (ly + 4).toFixed(1) + '" text-anchor="' + (Math.abs(lx - cx) < 8 ? "middle" : lx > cx ? "start" : "end") + '">' + c + "</text>";
    });
    g += '<circle class="nwme" cx="' + cx + '" cy="' + cy + '" r="16"/><text class="nwmt" x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle">나</text>';
    CATS.forEach(function (c, ci) {
      [1, 2, 3].forEach(function (ring) {
        var ps = list.filter(function (p) { return +p.cat === ci && +p.ring === ring; });
        ps.forEach(function (p, k) {
          var a0 = -Math.PI / 2 + ci * Math.PI / 3, a = a0 + (k + 1) * (Math.PI / 3) / (ps.length + 1), r = R[ring] - (ring === 1 ? 0 : 0) - (k % 2 ? 12 : 0) * 0;
          var x = cx + (R[ring] - 31 + (k % 2 ? 10 : -4)) * Math.cos(a), y = cy + (R[ring] - 31 + (k % 2 ? 10 : -4)) * Math.sin(a);
          if (ring === 1) { x = cx + (38 + (k % 2 ? 8 : -4)) * Math.cos(a); y = cy + (38 + (k % 2 ? 8 : -4)) * Math.sin(a); }
          g += '<g><title>' + esc(p.name) + " · " + CATS[ci] + " · " + RINGS[ring] + " · " + STS[p.st] + (p.memo ? " · " + esc(p.memo) : "") + '</title><circle class="nwd ' + p.st + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="7"/>' +
            (labels ? '<text class="nwn" x="' + x.toFixed(1) + '" y="' + (y + 18).toFixed(1) + '" text-anchor="middle">' + esc(p.name.slice(0, 5)) + "</text>" : "") + "</g>";
        });
      });
    });
    map.innerHTML = '<svg class="nwsvg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="인간관계 지도: 총 ' + n + '명">' + g + "</svg>";
    document.getElementById("nw-leg").innerHTML = '<span><i class="nwl keep"></i>계속 이어감</span><span><i class="nwl fade"></i>소원해질 듯</span><span><i class="nwl new"></i>새로 만들고 싶음</span>' + (labels ? "" : "<span>30명 초과 시 이름은 마우스를 올리면 표시</span>");
  }
  function summary() {
    var el = document.getElementById("nw-sum"), n = list.length;
    if (!n) { el.innerHTML = '<h2 style="margin-top:0">요약</h2><p class="note">사람을 추가하면 요약이 표시됩니다.</p>'; return; }
    var cnt = { keep: 0, fade: 0, "new": 0 }, byCat = CATS.map(function () { return 0; }), core = 0;
    list.forEach(function (p) { cnt[p.st]++; byCat[+p.cat]++; if (+p.ring === 1) core++; });
    var work = list.filter(function (p) { return +p.cat === 2; }), workFade = work.filter(function (p) { return p.st === "fade"; }).length, workKeep = work.filter(function (p) { return p.st === "keep"; }).length;
    var future = cnt.keep + cnt["new"], tips = [];
    if (work.length / n >= 0.4) tips.push("직장·거래처 관계가 전체의 " + Math.round(work.length / n * 100) + "%입니다. 퇴직 후 이어갈 관계를 의식적으로 정해 두세요.");
    if (work.length) tips.push("직장·거래처 " + work.length + "명 중 퇴직 후에도 이어갈 사람은 " + workKeep + "명, 소원해질 듯한 사람은 " + workFade + "명입니다.");
    if (core < 2) tips.push("핵심 관계(어려울 때 연락할 사람)가 " + core + "명입니다. 마음을 터놓을 사람을 늘려 보세요.");
    if (!cnt["new"]) tips.push("새로 만들고 싶은 관계를 한두 명(또는 모임)이라도 적어 보면 구체적인 계획이 됩니다. 관계 페이지의 참고 기관을 활용해 보세요.");
    if (!byCat[3] && !byCat[4]) tips.push("직장 밖 모임·이웃 관계가 아직 없습니다. 퇴직 전에 시작하면 훨씬 수월합니다.");
    el.innerHTML = '<h2 style="margin-top:0">요약</h2><div class="fc-cards"><div class="card"><span>전체</span><b>' + n + '명</b><small>핵심 ' + core + "명</small></div><div class=\"card\"><span>퇴직 후 이어갈 관계</span><b class=\"pos\">" + future + '명</b><small>이어감 ' + cnt.keep + " + 새로 " + cnt["new"] + '</small></div><div class="card"><span>소원해질 듯</span><b class="' + (cnt.fade ? "neg" : "") + '">' + cnt.fade + '명</b><small>의식적으로 챙길지 정해 보세요</small></div></div>' +
      '<p class="fm-sub">구분별 인원</p><p>' + CATS.map(function (c, i) { return c + " " + byCat[i]; }).join(" · ") + "</p>" + (tips.length ? '<p class="fm-sub">살펴볼 점</p><ul>' + tips.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" : "");
  }
  function table() {
    var tb = document.querySelector("#nw-tbl tbody");
    tb.innerHTML = list.length ? list.map(function (p, i) { return "<tr><td>" + esc(p.name) + "</td><td>" + CATS[+p.cat] + "</td><td>" + RINGS[+p.ring] + '</td><td><span class="nws ' + p.st + '">' + STS[p.st] + "</span></td><td>" + esc(p.memo || "") + '</td><td><button type="button" class="hl-del ghost" data-i="' + i + '" aria-label="' + esc(p.name) + ' 삭제">삭제</button></td></tr>'; }).join("") : '<tr><td colspan="6" class="note">아직 추가한 사람이 없습니다.</td></tr>';
    var hd = ["이름", "구분", "거리", "퇴직 후", "메모", ""]; tb.querySelectorAll("tr").forEach(function (tr) { Array.prototype.forEach.call(tr.children, function (td, k) { if (hd[k]) td.setAttribute("data-label", hd[k]); }); });
  }
  function all() { draw(); summary(); table(); }
  document.getElementById("nw-form").addEventListener("submit", function () {
    var name = document.getElementById("nw-name").value.trim(), msg = document.getElementById("nw-msg");
    if (!name) { msg.textContent = "이름을 입력하세요."; return; } if (list.length >= MAX) { msg.textContent = "최대 " + MAX + "명까지 추가할 수 있습니다."; return; }
    list.push({ name: name.slice(0, 12), cat: +catSel.value, ring: +document.getElementById("nw-ring").value, st: document.getElementById("nw-st").value, memo: document.getElementById("nw-memo").value.trim().slice(0, 40) });
    save(); document.getElementById("nw-name").value = ""; document.getElementById("nw-memo").value = ""; msg.textContent = name + " 님을 추가했습니다."; all(); document.getElementById("nw-name").focus();
  });
  document.getElementById("nw-tbl").addEventListener("click", function (e) { var i = e.target.getAttribute && e.target.getAttribute("data-i"); if (i == null) return; list.splice(+i, 1); save(); all(); });
  document.getElementById("nw-print").addEventListener("click", function () { window.print(); });
  document.getElementById("nw-reset").addEventListener("click", function () { if (!confirm("인간관계 지도의 모든 사람을 지울까요?")) return; list = []; save(); all(); });
  all();
})();
