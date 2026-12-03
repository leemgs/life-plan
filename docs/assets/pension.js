/* 국민연금 수령 시기 비교: 조기(-6%/년) · 연기(+7.2%/년) 월액, 누적 수령액, 손익분기. 입력값은 localStorage에만 저장됩니다. */
(function () {
  var form = document.getElementById("pn"), out = document.getElementById("pn-out"); if (!form) return;
  var KEY = "life-plan-pension-v1", ids = ["by", "m", "life", "disc"];
  var el = {}; ids.forEach(function (i) { el[i] = document.getElementById(i); });
  var DEF = {}; ids.forEach(function (i) { DEF[i] = el[i].value; });
  try { var sv = JSON.parse(localStorage.getItem(KEY)) || {}; ids.forEach(function (i) { if (sv[i] != null) el[i].value = sv[i]; }); } catch (e) {}
  function num(i) { var v = parseFloat(el[i].value); if (!isFinite(v)) v = 0; return Math.min(+el[i].max, Math.max(+el[i].min, v)); }
  function normalAge(by) { return by <= 1952 ? 60 : by <= 1956 ? 61 : by <= 1960 ? 62 : by <= 1964 ? 63 : by <= 1968 ? 64 : 65; }
  function fmt(v) { var neg = v < 0, a = Math.round(Math.abs(v)), e = Math.floor(a / 10000), m = a % 10000, s;
    if (e > 0) s = e + "억" + (m ? " " + m.toLocaleString("ko-KR") + "만원" : "원"); else s = m.toLocaleString("ko-KR") + "만원"; return (neg ? "-" : "") + s; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // d: 시작 나이 - 정상 나이 (-5 ~ +5). 월액 = 정상 × (1 + 조정률)
  function factor(d) { return d < 0 ? 1 + 0.06 * d : 1 + 0.072 * d; }
  function cum(start, mAmt, L, disc, base) { // L세 직전까지의 누적 수령액(할인 시 base 나이 기준 현재가치)
    var t = 0; for (var a = start; a < L; a++) t += mAmt * 12 / Math.pow(1 + disc, a - base); return t;
  }
  function render() {
    var by = num("by"), m = num("m"), L = num("life"), disc = num("disc") / 100, N = normalAge(by), opts = [];
    for (var d = -5; d <= 5; d++) { var s = N + d, mm = m * factor(d); opts.push({ d: d, start: s, m: mm, adj: factor(d) - 1, total: L > s ? cum(s, mm, L, disc, N) : 0 }); }
    var norm = opts[5], best = opts.reduce(function (b, o) { return o.total > b.total ? o : b; }, opts[0]);
    opts.forEach(function (o) { // 정상 수령 대비 손익분기 나이
      o.be = null; if (o.d === 0) return;
      for (var a = Math.max(o.start, N); a <= 110; a++) {
        var x = cum(o.start, o.m, a, disc, N), y = cum(N, norm.m, a, disc, N);
        if (o.d > 0 && a > o.start && x >= y) { o.be = a; break; }
        if (o.d < 0 && x < y) { o.be = a; break; } // 조기 수령이 정상 수령에 역전당하는 나이
      }
    });
    var h = '<h2>결과</h2><div class="fc-cards"><div class="card"><span>정상 수급 개시 연령</span><b>' + N + '세</b><small>' + by + '년생 기준</small></div>' +
      '<div class="card"><span>' + L + '세까지 가장 유리한 시작</span><b>' + best.start + '세</b><small>' + (best.d === 0 ? "정상 수령" : best.d < 0 ? "조기 수령 " + (-best.d) + "년" : "연기 수령 " + best.d + "년") + " · 누적 " + fmt(best.total) + '</small></div>' +
      '<div class="card"><span>월 수령액 범위</span><b>' + fmt(opts[0].m) + " ~ " + fmt(opts[10].m) + '</b><small>최대 조기 ~ 최대 연기</small></div></div>';
    h += '<div class="card"><h3 style="margin-top:0">누적 수령액 추이</h3>' + chart(opts, N, L, disc) + '</div>';
    h += '<h3>시작 나이별 비교</h3><div class="tw"><table class="fct"><thead><tr><th>시작 나이</th><th>구분</th><th>조정률</th><th>월 수령액</th><th>' + L + '세까지 누적</th><th>정상 대비</th><th>정상 수령과의 손익분기</th></tr></thead><tbody>' +
      opts.map(function (o) {
        var diff = o.total - norm.total, be = o.d === 0 ? "—" : o.be ? (o.d > 0 ? o.be + "세부터 정상보다 유리" : o.be + "세부터 정상보다 불리") : (o.d > 0 ? "110세까지 역전 없음" : "110세까지 역전 없음");
        return '<tr class="' + (o === best ? "bestrow" : "") + '"><td>' + o.start + "세</td><td>" + (o.d === 0 ? "정상" : o.d < 0 ? "조기 " + (-o.d) + "년" : "연기 " + o.d + "년") + "</td><td>" + (o.adj >= 0 ? "+" : "") + (o.adj * 100).toFixed(1) + "%</td><td>" + fmt(o.m) + "</td><td>" + fmt(o.total) + '</td><td class="' + (diff < 0 ? "neg" : diff > 0 ? "pos" : "") + '">' + (o.d === 0 ? "—" : (diff > 0 ? "+" : "") + fmt(diff)) + "</td><td>" + be + "</td></tr>";
      }).join("") + "</tbody></table></div>";
    // 기대수명별 최적 시작 나이
    var rows = [80, 85, 90, 95].map(function (life) {
      var b = null; opts.forEach(function (o) { var t = life > o.start ? cum(o.start, o.m, life, disc, N) : 0; if (!b || t > b.t) b = { o: o, t: t }; });
      return "<tr><td>" + life + "세</td><td>" + b.o.start + "세 (" + (b.o.d === 0 ? "정상" : b.o.d < 0 ? "조기 " + (-b.o.d) + "년" : "연기 " + b.o.d + "년") + ")</td><td>" + fmt(b.t) + "</td></tr>";
    }).join("");
    h += '<h3>기대수명에 따른 최적 시작 나이</h3><div class="tw"><table class="fct"><thead><tr><th>수명</th><th>누적 수령액이 가장 큰 시작 나이</th><th>누적 수령액</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="note">정상 수령과의 손익분기는 보통 조기 수령이 70대 후반, 연기 수령이 80대 초중반에 갈립니다. 다만 수명은 알 수 없고, 연금은 장수 위험(오래 사는 위험)에 대한 보험 성격이 있다는 점도 함께 고려하세요.</p>';
    // 재무 계산기 반영
    h += '<div class="card"><h3 style="margin-top:0">재무 계산기에 반영</h3><p>선택한 시작 나이와 월액을 재무 계산기의 국민연금 항목에 넣어 자산 유지 여부를 확인합니다.</p><p><label>시작 나이 <select id="pn-pick">' +
      opts.map(function (o) { return '<option value="' + o.d + '"' + (o === best ? " selected" : "") + ">" + o.start + "세 (" + fmt(o.m) + "/월)" + (o === best ? " · 누적 최대" : "") + "</option>"; }).join("") +
      '</select></label> <button type="button" id="pn-apply" class="btn primary">재무 계산기에 반영</button></p><p id="pn-msg" class="note"></p></div>';
    out.innerHTML = h;
    var tb = out.querySelectorAll("table"); tb.forEach(function (t) { var hd = Array.prototype.map.call(t.querySelectorAll("thead th"), function (x) { return x.textContent; });
      t.querySelectorAll("tbody tr").forEach(function (tr) { Array.prototype.forEach.call(tr.children, function (td, i) { td.setAttribute("data-label", hd[i]); }); }); });
    document.getElementById("pn-apply").addEventListener("click", function () {
      var o = opts[+document.getElementById("pn-pick").value + 5], f = {};
      try { f = JSON.parse(localStorage.getItem("life-plan-fcalc-v1")) || {}; } catch (e) {}
      f.np_m = String(Math.round(o.m)); f.np_s = String(o.start);
      try { localStorage.setItem("life-plan-fcalc-v1", JSON.stringify(f)); document.getElementById("pn-msg").innerHTML = "반영했습니다: 국민연금 월 " + fmt(o.m) + ", " + o.start + "세부터. <a href=\"finance-calc.html\">재무 계산기에서 확인 →</a>"; }
      catch (e) { document.getElementById("pn-msg").textContent = "저장하지 못했습니다."; }
    });
  }
  function chart(opts, N, L, disc) {
    var W = 640, H = 300, Lm = 62, R = 16, T = 16, B = 38, x0 = N - 5, x1 = Math.max(L, N + 10), lines = [[opts[0], "cl0", "조기 5년"], [opts[5], "cl1", "정상"], [opts[10], "cl2", "연기 5년"]];
    var series;
    // 누적값: a세 도달 시점까지의 수령액
    series = lines.map(function (l) { var pts = []; for (var a = x0; a <= x1; a++) pts.push([a, a <= l[0].start ? 0 : cum(l[0].start, l[0].m, a, disc, N)]); return pts; });
    var max = Math.max.apply(null, series.map(function (s) { return s[s.length - 1][1]; })) * 1.08 || 1;
    var step = Math.pow(10, Math.floor(Math.log10(max))); step = max / step > 5 ? step * 2 : max / step > 2.5 ? step : step / 2;
    var X = function (a) { return Lm + (W - Lm - R) * (a - x0) / (x1 - x0); }, Y = function (v) { return T + (H - T - B) * (1 - v / max); }, g = "";
    for (var y = 0; y <= max; y += step) g += '<line class="cg" x1="' + Lm + '" x2="' + (W - R) + '" y1="' + Y(y).toFixed(1) + '" y2="' + Y(y).toFixed(1) + '"/><text class="ct" x="' + (Lm - 6) + '" y="' + (Y(y) + 4).toFixed(1) + '" text-anchor="end">' + (y >= 10000 ? (y / 10000) + "억" : y.toLocaleString("ko-KR")) + "</text>";
    for (var a = Math.ceil(x0 / 5) * 5; a <= x1; a += 5) g += '<text class="ct" x="' + X(a).toFixed(1) + '" y="' + (H - 14) + '" text-anchor="middle">' + a + "세</text>";
    series.forEach(function (s, i) { g += '<path class="pl ' + lines[i][1] + '" d="' + s.map(function (p, k) { return (k ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1); }).join(" ") + '"/>'; });
    g += '<line class="cret" x1="' + X(L).toFixed(1) + '" x2="' + X(L).toFixed(1) + '" y1="' + T + '" y2="' + (H - B) + '"/><text class="ct" x="' + (X(L) - 4).toFixed(1) + '" y="' + (T + 11) + '" text-anchor="end">기대수명 ' + L + "세</text>";
    var leg = lines.map(function (l) { return '<span><i class="lc ' + l[1] + '"></i>' + l[2] + "</span>"; }).join("");
    return '<svg class="fchart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="수령 시작 나이별 누적 연금 수령액 비교 차트">' + g + '</svg><div class="pleg">' + leg + "</div>";
  }
  function save() { var o = {}; ids.forEach(function (i) { o[i] = el[i].value; }); try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  ids.forEach(function (i) { el[i].addEventListener("input", function () { save(); render(); }); });
  render();
})();
