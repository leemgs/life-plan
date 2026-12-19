/* 나의 생애설계서: 다른 메뉴에서 저장한 값(localStorage)을 A4 한 장으로 요약합니다. 서버로 전송하지 않습니다. */
(function () {
  var sheet = document.getElementById("sheet"); if (!sheet) return;
  var AREAS = [["work", "일"], ["health", "건강"], ["finance", "재무"], ["family", "가족"], ["relationship", "관계"], ["leisure", "여가"]];
  var PK = "life-plan-plan-v1";
  function load(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fmt(v) {
    var neg = v < 0, a = Math.round(Math.abs(v)), e = Math.floor(a / 10000), m = a % 10000, s;
    if (e > 0) s = e + "억" + (m ? " " + m.toLocaleString("ko-KR") + "만원" : "원"); else s = m.toLocaleString("ko-KR") + "만원";
    return (neg ? "-" : "") + s;
  }
  var me = load(PK); me.name = me.name || ""; me.vow = me.vow || "";
  var nameEl = document.getElementById("pl-name"); nameEl.value = me.name;
  function savePk() { try { localStorage.setItem(PK, JSON.stringify(me)); } catch (e) {} }

  function radar(sc) {
    var W = 230, H = 210, cx = 115, cy = 106, R = 66, n = AREAS.length, g = "";
    function pt(i, r) { var t = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; }
    function poly(f) { return AREAS.map(function (a, i) { var p = pt(i, R * f(i) / 25); return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "); }
    [5, 10, 15, 20, 25].forEach(function (r) { g += '<polygon class="rg" points="' + poly(function () { return r; }) + '"/>'; });
    AREAS.forEach(function (a, i) {
      var e = pt(i, R), l = pt(i, R + 15);
      g += '<line class="rg" x1="' + cx + '" y1="' + cy + '" x2="' + e[0].toFixed(1) + '" y2="' + e[1].toFixed(1) + '"/>' +
        '<text class="rl" x="' + l[0].toFixed(1) + '" y="' + (l[1] + 4).toFixed(1) + '" text-anchor="' + (Math.abs(l[0] - cx) < 4 ? "middle" : l[0] > cx ? "start" : "end") + '">' + a[1] + '</text>';
    });
    g += '<polygon class="rgood" points="' + poly(function () { return 20; }) + '"/><polygon class="rcur" points="' + poly(function (i) { return sc[i].sum; }) + '"/>';
    return '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="6영역 점수 레이더 차트">' + g + '</svg>';
  }

  function retireLine() { // 홈에서 입력한 퇴직 예정일이 있으면 D-day 표시
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(load("life-plan-profile-v1").retireDate || ""); if (!m) return "";
    var t = new Date(), d = Math.round((new Date(+m[1], +m[2] - 1, +m[3]) - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5);
    return "<span>희망퇴직 예정 " + m[1] + "." + m[2] + "." + m[3] + " (" + (d === 0 ? "D-day" : d > 0 ? "D-" + d : "D+" + (-d)) + ")</span>";
  }
  function render() {
    var chk = load("life-plan-check-v1"), a = chk.a || {}, G = chk.g || {}, P = chk.p || {};
    var ck = load("life-plan-checklist-v1"), phases = JSON.parse(document.getElementById("plan-ck").textContent);
    var fs = load("life-plan-fsummary-v1"), jobs = Object.keys(load("life-plan-jobs-saved-v1")).length;

    var sc = AREAS.map(function (ar) {
      var sum = 0, ans = 0; for (var q = 0; q < 5; q++) { var v = a[ar[0] + q]; if (v) { sum += v; ans++; } }
      return { k: ar[0], n: ar[1], sum: sum, ans: ans, full: ans === 5 };
    });
    var answered = sc.reduce(function (t, x) { return t + x.ans; }, 0), low = null;
    sc.forEach(function (x) { if (x.full && (!low || x.sum < low.sum)) low = x; });
    function lv(x) { return !x.full ? ["미완료", "none"] : x.sum >= 20 ? ["양호", "ok"] : x.sum >= 14 ? ["보완 필요", "mid"] : ["우선 준비", "low"]; }

    var h = '<header class="sh-head"><div><h2>나의 생애설계서</h2><p>56세 희망퇴직 생애설계(2031)</p></div><div class="sh-who"><b>' + (me.name ? esc(me.name) : "&nbsp;") + '</b><span>작성일 ' + new Date().toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" }) + '</span>' + retireLine() + '</div></header>';

    // 1. 자가진단
    h += '<section class="sh-sec"><h3>1. 6영역 자가진단</h3><div class="sh-row"><div class="sh-radar">' + radar(sc) + '<small>— 현재 · ··· 양호 기준(20점)</small></div><div class="sh-scores">' +
      sc.map(function (x) { var l = lv(x); return '<div class="srow"><span>' + x.n + '</span><div class="tr"><i class="f ' + l[1] + '" style="width:' + x.sum / 25 * 100 + '%"></i></div><b>' + x.sum + '/25</b><em class="' + l[1] + '">' + l[0] + '</em></div>'; }).join("") +
      '<p class="sh-sum">' + (answered === 0 ? "자가진단 메뉴에서 30문항에 답하면 결과가 표시됩니다." : low && answered === 30 ? "가장 먼저 살펴볼 영역: <b>" + low.n + "</b> (" + low.sum + "점)" : "30문항 중 " + answered + "문항 입력됨") + '</p></div></div></section>';

    // 2. 목표와 실천 계획
    h += '<section class="sh-sec"><h3>2. 영역별 목표와 실천 계획</h3><table class="sh-t"><thead><tr><th>영역</th><th>56세 희망퇴직 전까지의 목표</th><th>실천 계획 (무엇을, 언제까지)</th></tr></thead><tbody>' +
      sc.map(function (x) {
        function c(t) { return t && String(t).trim() ? '<div class="clamp">' + esc(String(t).trim()) + "</div>" : '<span class="empty">(미작성)</span>'; }
        return "<tr><th>" + x.n + "</th><td>" + c(G[x.k]) + "</td><td>" + c(P[x.k]) + "</td></tr>";
      }).join("") + "</tbody></table></section>";

    // 3. 체크리스트 + 재무 (2단)
    var total = 0, done = 0, todo = [];
    var bars = phases.map(function (ph) {
      var d = ph.items.filter(function (i) { return ck[i.id]; }).length; total += ph.items.length; done += d;
      ph.items.forEach(function (i) { if (!ck[i.id]) todo.push(i.text); });
      return '<div class="srow"><span class="ph">' + esc(ph.title) + '</span><div class="tr"><i class="f ok" style="width:' + d / ph.items.length * 100 + '%"></i></div><b>' + d + "/" + ph.items.length + "</b></div>";
    }).join("");
    h += '<div class="sh-two"><section class="sh-sec"><h3>3. 퇴직 전 체크리스트 <small>' + done + "/" + total + " 완료 (" + Math.round(done * 100 / total) + "%)</small></h3>" + bars +
      '<p class="sh-sub">다음에 할 일</p><ol class="todo">' + (todo.length ? todo.slice(0, 5).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") : "<li>모든 항목을 완료했습니다 🎉</li>") + "</ol></section>";

    h += '<section class="sh-sec"><h3>4. 재무 점검 <small>(재무 계산기 결과)</small></h3>';
    if (fs && fs.age) {
      h += '<ul class="kv"><li><span>가정</span><b>' + fs.age + "세 → 퇴직 " + fs.retire + "세 → 종료 " + fs.end + "세</b></li>" +
        "<li><span>은퇴 후 월 생활비</span><b>" + fmt(fs.spend) + "</b></li><li><span>은퇴 시점 예상 자산</span><b>" + fmt(fs.have) + "</b></li><li><span>은퇴 시점 필요 자산</span><b>" + fmt(fs.need) + "</b></li>" +
        "<li><span>" + (fs.gap > 0 ? "부족액" : "여유액") + '</span><b class="' + (fs.gap > 0 ? "neg" : "pos") + '">' + fmt(Math.abs(fs.gap)) + "</b></li></ul>" +
        '<p class="sh-verdict ' + (fs.ok ? "pos" : "neg") + '">' + (fs.ok ? "✅ 만 " + fs.end + "세까지 자산 유지 예상" : "⚠️ 만 " + fs.dep + "세 무렵 자산 소진 예상") + "</p><p class=\"sh-note\">오늘 가치 기준 단순 모의 계산 · " + esc(fs.date || "") + " 계산</p>";
    } else h += '<p class="empty">재무 계산기에서 계산하면 요약이 표시됩니다.</p>';
    h += '<p class="sh-jobs">관심 채용 공고 <b>' + jobs + "건</b> 저장</p></section></div>";

    // 5. 다짐
    h += '<section class="sh-sec sh-vow"><h3>5. 나의 다짐 한 줄</h3><textarea id="pl-vow" rows="2" maxlength="120" placeholder="56세 희망퇴직 이후의 나에게 한마디를 적어 보세요 (최대 120자)">' + esc(me.vow) + '</textarea><div class="vowp" id="pl-vowp"></div></section>';
    h += '<footer class="sh-foot">본 자료는 자가점검·모의 계산에 기반한 참고용이며 전문적인 진단·재무 자문이 아닙니다. · 생애설계 자문 포털</footer>';
    sheet.innerHTML = h;

    var vow = document.getElementById("pl-vow"), vp = document.getElementById("pl-vowp");
    function vsync() { vp.textContent = vow.value; }
    vow.addEventListener("input", function () { me.vow = vow.value; savePk(); vsync(); }); vsync();
  }
  nameEl.addEventListener("input", function () { me.name = nameEl.value; savePk(); var b = sheet.querySelector(".sh-who b"); if (b) b.textContent = me.name || " "; });

  // ---- 이미지(PNG) 저장: 설계서 DOM을 계산된 스타일과 함께 SVG foreignObject로 직렬화 → canvas → PNG (외부 라이브러리 없음) ----
  function toPng() {
    var msg = document.getElementById("pl-png-msg"); msg.textContent = "이미지를 만드는 중…";
    var cs0 = getComputedStyle(sheet), w = Math.ceil(parseFloat(cs0.width) + parseFloat(cs0.paddingLeft) + parseFloat(cs0.paddingRight)), h = Math.ceil(sheet.scrollHeight);
    var clone = sheet.cloneNode(true), src = [sheet].concat(Array.prototype.slice.call(sheet.querySelectorAll("*"))), dst = [clone].concat(Array.prototype.slice.call(clone.querySelectorAll("*")));
    src.forEach(function (n, i) { var cs = getComputedStyle(n), css = ""; for (var k = 0; k < cs.length; k++) css += cs[k] + ":" + cs.getPropertyValue(cs[k]) + ";"; dst[i].setAttribute("style", css); });
    clone.style.zoom = "1"; clone.style.width = cs0.width; clone.style.margin = "0"; clone.style.boxShadow = "none";
    var ta = clone.querySelector("#pl-vow"), vp = clone.querySelector("#pl-vowp");
    if (ta && vp) { ta.style.display = "none"; vp.style.display = "block"; vp.style.border = "1px dashed #d5dce5"; vp.style.borderRadius = "8px"; vp.style.padding = "6px 8px"; vp.style.minHeight = "40px"; vp.style.whiteSpace = "pre-wrap"; }
    clone.setAttribute("xmlns", "http://www.w3.org/1999/xhtml");
    var xml = new XMLSerializer().serializeToString(clone);
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '"><foreignObject width="100%" height="100%">' + xml + "</foreignObject></svg>";
    var img = new Image();
    img.onload = function () {
      try {
        var c = document.createElement("canvas"), sc = 2; c.width = w * sc; c.height = h * sc; var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.scale(sc, sc); g.drawImage(img, 0, 0);
        c.toBlob(function (b) {
          if (!b) { msg.textContent = "이 브라우저에서는 이미지 저장을 지원하지 않습니다. PDF 저장을 이용하세요."; return; }
          var a = document.createElement("a"), u = URL.createObjectURL(b), t = new Date(), z = function (n) { return (n < 10 ? "0" : "") + n; };
          a.href = u; a.download = "나의-생애설계서-" + t.getFullYear() + z(t.getMonth() + 1) + z(t.getDate()) + ".png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000); msg.textContent = "저장했습니다.";
        }, "image/png");
      } catch (e) { msg.textContent = "이 브라우저에서는 이미지 저장을 지원하지 않습니다. PDF 저장을 이용하세요."; }
    };
    img.onerror = function () { msg.textContent = "이미지를 만들지 못했습니다. PDF 저장을 이용하세요."; };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  document.getElementById("pl-png").addEventListener("click", toPng);
  document.getElementById("pl-print").addEventListener("click", function () { window.print(); });
  render();
})();
