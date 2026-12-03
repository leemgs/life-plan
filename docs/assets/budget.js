/* 월 지출 예산표: 항목별 합계, 필수/선택 비중, 소득 충당률, 재무 계산기 연동. 입력값은 localStorage에만 저장됩니다. */
(function () {
  var form = document.getElementById("bd"), out = document.getElementById("bd-out"); if (!form) return;
  var KEY = "life-plan-budget-v1", inputs = Array.prototype.slice.call(form.querySelectorAll("input[type=number]"));
  var DEF = {}; inputs.forEach(function (i) { DEF[i.id] = i.value; });
  var hasSaved = false;
  try { var sv = JSON.parse(localStorage.getItem(KEY)); if (sv) { hasSaved = true; inputs.forEach(function (i) { if (sv[i.id] != null) i.value = sv[i.id]; }); } } catch (e) {}
  if (!hasSaved) { // 재무 계산기의 확정 소득(연금 등) 값이 있으면 참고
    try { var f = JSON.parse(localStorage.getItem("life-plan-fcalc-v1")); if (f) { var s = ["np", "pp", "etc"].reduce(function (t, k) { return t + (parseFloat(f[k + "_m"]) || 0); }, 0); if (s > 0) document.getElementById("inc").value = s; } } catch (e) {}
  }
  function v(id) { var i = document.getElementById(id), n = parseFloat(i.value); return isFinite(n) ? Math.min(+i.max, Math.max(0, n)) : 0; }
  function fmt(x) { var neg = x < 0, a = Math.round(Math.abs(x)), e = Math.floor(a / 10000), m = a % 10000, s;
    if (e > 0) s = e + "억" + (m ? " " + m.toLocaleString("ko-KR") + "만원" : "원"); else s = m.toLocaleString("ko-KR") + "만원"; return (neg ? "-" : "") + s; }
  var rows = Array.prototype.slice.call(form.querySelectorAll("tbody tr")).map(function (tr) { return { id: tr.querySelector("input").id.slice(2), ess: tr.getAttribute("data-ess") === "1", name: tr.querySelector("th").childNodes[0].textContent.trim() }; });

  function render() {
    var A = 0, C = 0, ess = 0, hasC = false, filled = 0;
    rows.forEach(function (r) { r.a = v("a_" + r.id); r.c = v("c_" + r.id); A += r.a; C += r.c; if (r.ess) ess += r.a; if (document.getElementById("c_" + r.id).value !== "") { hasC = true; filled++; } });
    rows.forEach(function (r) { document.getElementById("s_" + r.id).textContent = A ? Math.round(r.a / A * 100) + "%" : "—"; });
    document.getElementById("t_a").textContent = fmt(A); document.getElementById("t_c").textContent = hasC ? fmt(C) : "—";
    var inc = v("inc"), flex = A - ess, h = "<h2>결과</h2>";
    h += '<div class="fc-cards"><div class="card"><span>은퇴 후 월 지출 합계</span><b>' + fmt(A) + '</b><small>연 ' + fmt(A * 12) + "</small></div>" +
      '<div class="card"><span>필수 지출</span><b>' + fmt(ess) + '</b><small>전체의 ' + (A ? Math.round(ess / A * 100) : 0) + "%</small></div>" +
      '<div class="card"><span>선택 지출</span><b>' + fmt(flex) + '</b><small>줄이기 쉬운 항목</small></div>' +
      '<div class="card"><span>확정 소득 대비</span><b class="' + (inc >= A ? "pos" : "neg") + '">' + (inc >= A ? "+" : "") + fmt(inc - A) + '</b><small>월 소득 ' + fmt(inc) + " − 지출</small></div></div>";
    // 충당률 막대
    var p1 = A ? Math.min(100, ess / A * 100) : 0, ec = ess ? Math.min(100, inc / ess * 100) : 100, ac = A ? Math.min(100, inc / A * 100) : 100;
    h += '<div class="card"><h3 style="margin-top:0">확정 소득으로 충당되는 정도</h3>' +
      bar("필수 지출", ec, inc >= ess ? "ok" : "low", "필수 지출의 " + Math.round(inc / (ess || 1) * 100) + "%") + bar("전체 지출", ac, inc >= A ? "ok" : inc >= ess ? "mid" : "low", "전체 지출의 " + Math.round(inc / (A || 1) * 100) + "%") +
      '<p class="note">' + (inc >= A ? "확정 소득만으로 전체 지출이 충당됩니다." : inc >= ess ? "필수 지출은 충당되지만 선택 지출 일부는 자산·근로소득으로 메워야 합니다. (월 부족 " + fmt(A - inc) + ")" : "필수 지출도 확정 소득으로 모자랍니다. 재취업 소득이나 지출 조정을 검토하세요. (필수 부족 " + fmt(ess - inc) + ")") + "</p></div>";
    if (hasC && filled < rows.length - 3) h += '<div class="card"><p class="note" style="margin:0">현재 지출 칸을 대부분(' + (rows.length - 3) + "개 이상) 채우면 은퇴 후와의 비교가 표시됩니다. (현재 " + filled + "개 입력)</p></div>";
    if (hasC && filled >= rows.length - 3 && C > 0) {
      var d = A - C; h += '<div class="card"><h3 style="margin-top:0">현재 대비 은퇴 후</h3><p>현재 월 지출 <b>' + fmt(C) + "</b> → 은퇴 후 <b>" + fmt(A) + '</b> (<span class="' + (d > 0 ? "neg" : "pos") + '">' + (d > 0 ? "+" : "") + fmt(d) + "</span>, " + Math.round(A / C * 100) + "%)</p><ul>" +
        rows.filter(function (r) { return Math.abs(r.a - r.c) >= 5 && r.c > 0; }).sort(function (a, b) { return Math.abs(b.a - b.c) - Math.abs(a.a - a.c); }).slice(0, 4).map(function (r) { return "<li>" + esc(r.name) + ": " + fmt(r.c) + " → " + fmt(r.a) + "</li>"; }).join("") + "</ul></div>";
    }
    h += '<div class="card"><h3 style="margin-top:0">재무 계산기에 반영</h3><p>은퇴 후 월 지출 합계 <b>' + fmt(A) + '</b>를 재무 계산기의 &quot;은퇴 후 월 생활비&quot;로 보냅니다.</p><p><button type="button" id="bd-apply" class="btn primary">월 생활비로 반영</button></p><p id="bd-msg" class="note"></p></div>';
    out.innerHTML = h;
    document.getElementById("bd-apply").addEventListener("click", function () {
      var f = {}; try { f = JSON.parse(localStorage.getItem("life-plan-fcalc-v1")) || {}; } catch (e) {}
      f.spend = String(Math.round(A));
      try { localStorage.setItem("life-plan-fcalc-v1", JSON.stringify(f)); document.getElementById("bd-msg").innerHTML = "반영했습니다: 월 생활비 " + fmt(A) + ". <a href=\"finance-calc.html\">재무 계산기에서 확인 →</a>"; } catch (e) { document.getElementById("bd-msg").textContent = "저장하지 못했습니다."; }
    });
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function bar(l, pct, cls, txt) { return '<div class="bar-row"><span class="bl" style="white-space:nowrap">' + l + '</span><div class="track"><div class="fill ' + cls + '" style="width:' + pct + '%"></div></div><span class="bv">' + txt + "</span></div>"; }
  function save() { var o = {}; inputs.forEach(function (i) { o[i.id] = i.value; }); try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  inputs.forEach(function (i) { i.addEventListener("input", function () { save(); render(); }); });
  document.getElementById("bd-print").addEventListener("click", function () { window.print(); });
  document.getElementById("bd-reset").addEventListener("click", function () { if (!confirm("예시값으로 되돌릴까요?")) return; inputs.forEach(function (i) { i.value = DEF[i.id]; }); try { localStorage.removeItem(KEY); } catch (e) {} render(); });
  render();
})();
