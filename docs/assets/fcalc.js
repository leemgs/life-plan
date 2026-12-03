/* 재무 계산기: 은퇴 후 자산 유지 시뮬레이션 (오늘 가치 기준, 연 단위). 입력값은 localStorage에만 저장됩니다. */
(function () {
  var form = document.getElementById("fcalc"), out = document.getElementById("fc-out");
  if (!form) return;
  var KEY = "life-plan-fcalc-v1";
  var inputs = Array.prototype.slice.call(form.querySelectorAll("input[type=number]"));
  var DEF = {}; inputs.forEach(function (i) { DEF[i.id] = i.value; });
  try { var sv = JSON.parse(localStorage.getItem(KEY)) || {}; inputs.forEach(function (i) { if (sv[i.id] != null) i.value = sv[i.id]; }); } catch (e) {}

  function num(id) {
    var i = document.getElementById(id), v = parseFloat(i.value);
    if (!isFinite(v)) v = 0;
    return Math.min(+i.max, Math.max(+i.min, v));
  }
  function read() {
    var p = { age: num("age"), retire: num("retire"), end: num("end"), spend: num("spend"), assets: num("assets"), save: num("save"), sev: num("sev"),
              inf: num("inf"), rpre: num("rpre"), rpost: num("rpost"), inc: [] };
    ["np", "pp", "job", "etc"].forEach(function (k) { p.inc.push({ k: k, m: num(k + "_m"), s: num(k + "_s"), e: num(k + "_e") }); });
    return p;
  }
  function real(n, inf) { return (1 + n / 100) / (1 + inf / 100) - 1; }
  function income(p, a) { var t = 0; p.inc.forEach(function (x) { if (a >= x.s && a < x.e) t += x.m * 12; }); return t; }

  // 연도별 시뮬레이션. 현금흐름은 연말 발생, extra = 퇴직 전 추가 연 저축, sc = 생활비 배율, retire 오버라이드 가능
  function sim(p, extra, sc, retire) {
    retire = retire == null ? p.retire : retire;
    var rpre = real(p.rpre, p.inf), rpost = real(p.rpost, p.inf), B = p.assets, rows = [], dep = null, short = 0, atRetire = null;
    if (retire <= p.age) { B += p.sev; atRetire = B; }
    for (var a = p.age; a < p.end; a++) {
      var pre = a < retire, r = pre ? rpre : rpost, inc = 0, exp = 0, flow;
      if (a === retire && retire > p.age) { B += p.sev; }
      if (a === retire) atRetire = B;
      if (pre) flow = p.save * 12 + extra; else { exp = p.spend * sc * 12; inc = income(p, a); flow = inc - exp; }
      var start = B; B = B * (1 + r) + flow;
      if (B < 0) { if (dep === null) dep = a; short += -B; B = 0; }
      rows.push({ age: a, pre: pre, exp: exp, inc: inc, flow: flow, bal: B, start: start });
    }
    return { rows: rows, dep: dep, short: short, atRetire: atRetire, endBal: B };
  }
  // 은퇴 시점에 최소한 필요한 자산 (계획 종료 나이까지 소진되지 않기 위한 값, 오늘 가치)
  function required(p, sc, retire) {
    retire = retire == null ? p.retire : retire;
    var rpost = real(p.rpost, p.inf), need = 0;
    for (var a = p.end - 1; a >= retire; a--) need = Math.max(0, (need - (income(p, a) - p.spend * sc * 12)) / (1 + rpost));
    return need;
  }

  function fmt(v) {
    var neg = v < 0, a = Math.round(Math.abs(v)), e = Math.floor(a / 10000), m = a % 10000, s;
    if (e > 0) s = e + "억" + (m ? " " + m.toLocaleString("ko-KR") + "만원" : "원"); else s = m.toLocaleString("ko-KR") + "만원";
    return (neg ? "-" : "") + s;
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function chart(p, r) {
    var W = 640, H = 300, L = 62, R = 16, T = 16, B = 38, pts = [{ a: p.age, v: p.assets }];
    if (p.retire <= p.age) pts[0].v = r.atRetire;
    r.rows.forEach(function (x) { pts.push({ a: x.age + 1, v: x.bal }); if (x.age + 1 === p.retire && p.sev > 0) pts.push({ a: p.retire, v: r.atRetire }); }); // 퇴직금 입금은 퇴직 나이에서 수직 상승으로 표시
    var max = Math.max.apply(null, pts.map(function (q) { return q.v; })) * 1.1 || 1;
    var step = Math.pow(10, Math.floor(Math.log10(max))); step = max / step > 5 ? step * 2 : max / step > 2.5 ? step : step / 2;
    var X = function (a) { return L + (W - L - R) * (a - p.age) / (p.end - p.age); }, Y = function (v) { return T + (H - T - B) * (1 - v / max); };
    var g = "";
    for (var y = 0; y <= max; y += step) g += '<line class="cg" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(y).toFixed(1) + '" y2="' + Y(y).toFixed(1) + '"/><text class="ct" x="' + (L - 6) + '" y="' + (Y(y) + 4).toFixed(1) + '" text-anchor="end">' + (y >= 10000 ? (y / 10000) + "억" : y.toLocaleString("ko-KR")) + '</text>';
    for (var a = Math.ceil(p.age / 5) * 5; a <= p.end; a += 5) g += '<text class="ct" x="' + X(a).toFixed(1) + '" y="' + (H - 14) + '" text-anchor="middle">' + a + '세</text>';
    var line = pts.map(function (q, i) { return (i ? "L" : "M") + X(q.a).toFixed(1) + " " + Y(q.v).toFixed(1); }).join(" ");
    g += '<path class="carea" d="' + line + " L" + X(pts[pts.length - 1].a).toFixed(1) + " " + Y(0) + " L" + X(p.age) + " " + Y(0) + ' Z"/><path class="cline" d="' + line + '"/>';
    if (p.retire > p.age && p.retire < p.end) g += '<line class="cret" x1="' + X(p.retire).toFixed(1) + '" x2="' + X(p.retire).toFixed(1) + '" y1="' + T + '" y2="' + (H - B) + '"/><text class="ct" x="' + (X(p.retire) + 4).toFixed(1) + '" y="' + (T + 11) + '">퇴직 ' + p.retire + '세</text>';
    if (r.dep !== null) g += '<circle class="cdep" cx="' + X(r.dep).toFixed(1) + '" cy="' + Y(0) + '" r="5"/><text class="ctd" x="' + Math.min(X(r.dep), W - 70).toFixed(1) + '" y="' + (Y(0) - 10) + '">소진 ' + r.dep + '세</text>';
    return '<svg class="fchart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="나이별 금융자산 추이 차트. ' + (r.dep === null ? "계획 종료 나이까지 유지됩니다." : r.dep + "세 무렵 자산이 소진됩니다.") + '">' + g + '</svg>';
  }

  function render() {
    var p = read(), err = "";
    if (p.retire >= p.end) err = "퇴직 나이는 계획 종료 나이보다 작아야 합니다.";
    else if (p.age >= p.end) err = "현재 나이는 계획 종료 나이보다 작아야 합니다.";
    if (err) { out.innerHTML = '<div class="card fc-bad"><b>입력 확인</b><p>' + esc(err) + '</p></div>'; return; }

    var r = sim(p, 0, 1), need = required(p, 1), have = r.atRetire, gap = need - have, n = Math.max(0, p.retire - p.age);
    var ok = r.dep === null, h = "";
    try { localStorage.setItem("life-plan-fsummary-v1", JSON.stringify({ age: p.age, retire: p.retire, end: p.end, spend: p.spend, have: have, need: need, gap: gap, ok: ok, dep: r.dep, endBal: r.endBal, date: new Date().toLocaleDateString("ko-KR") })); } catch (e) {} // 생애설계서에서 사용
    h += '<h2>계산 결과</h2><div class="card fc-verdict ' + (ok ? "fc-ok" : "fc-bad") + '"><p class="fc-big">' +
      (ok ? "✅ 만 " + p.end + "세까지 자산이 유지됩니다" : "⚠️ 만 " + r.dep + "세 무렵 자산이 소진될 것으로 예상됩니다") + '</p><p>' +
      (ok ? "계획 종료 시점 예상 잔액 <b>" + fmt(r.endBal) + "</b> (오늘 가치)" : "그 이후 계획 종료까지 부족 총액 <b>" + fmt(r.short) + "</b> (오늘 가치, 연도별 부족분 합계)") + '</p></div>';
    var inc0 = income(p, p.retire) / 12, nominal = p.spend * Math.pow(1 + p.inf / 100, n);
    h += '<div class="fc-cards"><div class="card"><span>은퇴 시점 예상 자산</span><b>' + fmt(have) + '</b><small>퇴직금 포함 · 오늘 가치</small></div>' +
      '<div class="card"><span>은퇴 시점 필요 자산</span><b>' + fmt(need) + '</b><small>종료 나이까지 유지하려면</small></div>' +
      '<div class="card"><span>' + (gap > 0 ? "부족액" : "여유액") + '</span><b class="' + (gap > 0 ? "neg" : "pos") + '">' + fmt(Math.abs(gap)) + '</b><small>' + (gap > 0 ? "필요 − 예상" : "예상 − 필요") + '</small></div>' +
      '<div class="card"><span>퇴직 직후 소득 충당률</span><b>' + (p.spend ? Math.round(inc0 / p.spend * 100) : 0) + '%</b><small>월 소득 ' + fmt(inc0) + ' / 월 지출 ' + fmt(p.spend) + '</small></div></div>';
    h += '<p class="note">참고: 물가상승률 ' + p.inf + '%를 반영하면 퇴직 시점(' + p.retire + '세)의 월 생활비 ' + fmt(p.spend) + '은 약 <b>' + fmt(nominal) + '</b>(명목)에 해당합니다.</p>';
    h += '<div class="card"><h3 style="margin-top:0">나이별 금융자산 추이</h3>' + chart(p, r) + '</div>';

    // 개선 제안
    var sug = [];
    if (gap > 0) {
      if (n > 0) {
        var rp = real(p.rpre, p.inf), fv = 0; for (var k = 0; k < n; k++) fv += Math.pow(1 + rp, k);
        sug.push("퇴직까지 <b>월 " + fmt(Math.ceil(gap / fv / 12)) + "</b>을 더 저축하면 유지됩니다. (현재 월 " + fmt(p.save) + " → 월 " + fmt(p.save + Math.ceil(gap / fv / 12)) + ")");
      }
      var lo = 0, hi = 1; if (required(p, 0) > have) lo = -1; else { for (var it = 0; it < 40; it++) { var mid = (lo + hi) / 2; if (required(p, mid) <= have) lo = mid; else hi = mid; } }
      if (lo >= 0) sug.push("또는 은퇴 후 월 생활비를 <b>" + fmt(Math.floor(p.spend * lo)) + " 이하</b>(현재의 " + Math.floor(Math.floor(p.spend * lo) / p.spend * 100) + "%)로 줄이면 유지됩니다.");
      for (var rt = p.retire + 1; rt <= Math.min(p.end - 1, 75); rt++) { if (sim(p, 0, 1, rt).dep === null) { sug.push("또는 <b>" + rt + "세까지 " + (rt - p.retire) + "년 더</b> 현재 저축을 유지하며 일하면(재취업 소득은 별도) 유지됩니다."); break; } }
      sug.push("재취업·근로소득(③)을 월 얼마라도 입력해 보면 부족액이 크게 줄어드는 것을 확인할 수 있습니다.");
    } else {
      sug.push("현재 가정에서는 여유가 있습니다. 수익률을 낮추거나(예: −1%p) 물가상승률을 높여서 <b>보수적인 시나리오</b>도 확인해 보세요.");
    }
    h += '<div class="card"><h3 style="margin-top:0">' + (gap > 0 ? "부족분을 메우는 방법 (각각 단독 적용)" : "점검 팁") + '</h3><ul>' + sug.map(function (s) { return "<li>" + s + "</li>"; }).join("") + '</ul></div>';

    // 연도별 표 (5년 단위 + 퇴직·종료 시점)
    var rows = r.rows.filter(function (x, i) { return i === 0 || x.age === p.retire || (x.age % 5 === 0) || i === r.rows.length - 1; });
    h += '<h3>연도별 요약</h3><div class="tw"><table class="fct"><thead><tr><th>나이</th><th>구분</th><th>연 소득</th><th>연 지출</th><th>연 순현금흐름</th><th>연말 자산</th></tr></thead><tbody>' +
      rows.map(function (x) {
        return "<tr><td>" + x.age + "세</td><td>" + (x.pre ? "근로 · 저축" : "은퇴 후") + "</td><td>" + (x.pre ? "—" : fmt(x.inc)) + "</td><td>" + (x.pre ? "—" : fmt(x.exp)) +
          '</td><td class="' + (x.flow < 0 ? "neg" : "") + '">' + fmt(x.flow) + "</td><td>" + fmt(x.bal) + "</td></tr>";
      }).join("") + '</tbody></table></div><p class="note">연말 자산은 해당 연도 말 기준 잔액이며, 소진 이후에는 0으로 표시됩니다. 실질수익률 = (1+명목수익률)/(1+물가상승률) − 1 로 계산했습니다.</p>';
    out.innerHTML = h;
    var tb = out.querySelector("table"); if (tb) {
      var heads = Array.prototype.map.call(tb.querySelectorAll("thead th"), function (x) { return x.textContent; });
      tb.querySelectorAll("tbody tr").forEach(function (tr) { Array.prototype.forEach.call(tr.children, function (td, i) { td.setAttribute("data-label", heads[i]); }); });
    }
  }

  function save() { var o = {}; inputs.forEach(function (i) { o[i.id] = i.value; }); try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  inputs.forEach(function (i) { i.addEventListener("input", function () { save(); render(); }); });
  document.getElementById("fc-print").addEventListener("click", function () { window.print(); });
  document.getElementById("fc-reset").addEventListener("click", function () {
    if (!confirm("입력값을 예시값으로 되돌릴까요?")) return;
    inputs.forEach(function (i) { i.value = DEF[i.id]; }); try { localStorage.removeItem(KEY); } catch (e) {} render();
  });
  render();
})();
