/* 인생 6영역 자가진단. 입력값은 이 브라우저(localStorage)에만 저장되며 서버로 전송되지 않습니다. */
(function () {
  var AREAS = [
    { k: "work", n: "일", q: [
      "조직 내 나의 역할과 책임을 명확히 설명할 수 있다.",
      "후배에게 전수할 나의 경험과 전문성을 정리해 두었다.",
      "56세 희망퇴직 이후 하고 싶은 일(분야)이 구체적으로 있다.",
      "희망퇴직 이후 일에 필요한 자격·교육을 알아보거나 준비하고 있다.",
      "앞으로 업무의 가치를 높이기 위한 실천 계획이 있다."] },
    { k: "health", n: "건강", q: [
      "최근 2년 이내 정기 건강검진을 받았다.",
      "주 3회 이상, 규칙적으로 운동한다.",
      "식습관과 수면이 대체로 양호하다.",
      "스트레스를 푸는 나만의 방법이 있다.",
      "배우자(또는 가족)와 함께 건강을 관리하고 있다."] },
    { k: "finance", n: "재무", q: [
      "은퇴 후 한 달에 필요한 생활비를 대략 파악하고 있다.",
      "국민·퇴직·개인연금의 예상 수령액을 확인해 보았다.",
      "나의 자산과 부채 현황을 정확히 알고 있다.",
      "예상치 못한 지출에 대비한 비상자금이 있다.",
      "은퇴 후 현금흐름(수입·지출) 계획이 있다."] },
    { k: "family", n: "가족", q: [
      "배우자와 은퇴 후의 삶에 대해 대화해 본 적이 있다.",
      "자녀와의 관계가 편안하고 대화가 잘 된다.",
      "부모님의 돌봄·부양에 대해 가족과 협의해 두었다.",
      "은퇴 후 가족 간 역할이 달라질 것을 이해하고 있다.",
      "가족과 함께하는 시간을 정기적으로 갖는다."] },
    { k: "relationship", n: "관계", q: [
      "업무와 상관없이 편하게 만날 수 있는 사람이 있다.",
      "나와 다른 세대와도 편하게 소통한다.",
      "지역사회·동호회 등 직장 밖 모임에 참여하고 있다.",
      "퇴직 후에도 이어갈 관계가 누구인지 알고 있다.",
      "새로운 관계를 만들기 위해 노력하고 있다."] },
    { k: "leisure", n: "여가", q: [
      "꾸준히 즐기는 취미나 여가활동이 있다.",
      "혼자서 즐길 수 있는 활동이 있다.",
      "다른 사람과 함께 즐기는 활동이 있다.",
      "여가에 쓸 시간과 비용을 계획해 두었다.",
      "퇴직 전에 새로 시작해 볼 여가활동이 정해져 있다."] }
  ];
  var KEY = "life-plan-check-v1";
  var root = document.getElementById("check");
  if (!root) return;

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var state = load();
  state.a = state.a || {}; state.g = state.g || {}; state.p = state.p || {}; state.h = state.h || [];  // h: 저장한 진단 기록 [{d:"YYYY-MM-DD", s:{영역키:점수}}]

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in (attrs || {})) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }

  var SCALE = ["전혀 아니다", "아니다", "보통", "그렇다", "매우 그렇다"];

  AREAS.forEach(function (a, ai) {
    var f = el("fieldset", { "class": "card" });
    f.appendChild(el("legend", null, "<b>" + (ai + 1) + ". " + a.n + "</b>"));
    a.q.forEach(function (q, qi) {
      var id = a.k + qi;
      var row = el("div", { "class": "q" });
      row.appendChild(el("p", null, (qi + 1) + ") " + q));
      var opts = el("div", { "class": "opts" });
      for (var v = 1; v <= 5; v++) {
        var lab = el("label", { title: SCALE[v - 1] });
        var inp = el("input", { type: "radio", name: id, value: v });
        if (state.a[id] === v) inp.checked = true;
        inp.addEventListener("change", (function (id, v) { return function () {
          state.a[id] = v; save(state); render();
        }; })(id, v));
        lab.appendChild(inp);
        lab.appendChild(el("span", null, v));
        opts.appendChild(lab);
      }
      row.appendChild(opts);
      f.appendChild(row);
    });
    root.appendChild(f);
  });
  root.insertBefore(el("p", { "class": "note" }, "각 문항에 1(전혀 아니다) ~ 5(매우 그렇다)로 답해 주세요. 입력 내용은 이 브라우저에만 저장됩니다."), root.firstChild);

  var result = el("section", { id: "result", "class": "card" });
  root.appendChild(result);
  var plan = el("section", { id: "plan" });
  root.appendChild(plan);
  var tools = el("div", { "class": "tools" },
    '<button type="button" id="print">인쇄 / PDF 저장</button> <button type="button" id="reset" class="ghost">모두 지우기</button>');
  root.appendChild(tools);


  // ---- 레이더 차트 (인라인 SVG, 점수 0~25) ----
  function pt(i, r, cx, cy) { var t = -Math.PI / 2 + i * 2 * Math.PI / AREAS.length; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; }
  function poly(vals, R, cx, cy) {
    return vals.map(function (v, i) { var p = pt(i, R * Math.max(0, Math.min(25, v)) / 25, cx, cy); return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
  }
  function radar(cur, prev, prevDate) {
    var W = 380, H = 330, cx = W / 2, cy = 165, R = 108, g = "";
    [5, 10, 15, 20, 25].forEach(function (r) {
      g += '<polygon class="rg" points="' + poly(AREAS.map(function () { return r; }), R, cx, cy) + '"/>';
      var p = pt(0, R * r / 25, cx, cy); g += '<text class="rt" x="' + (cx + 4) + '" y="' + (p[1] + 3).toFixed(1) + '">' + r + '</text>';
    });
    AREAS.forEach(function (a, i) {
      var e = pt(i, R, cx, cy), l = pt(i, R + 20, cx, cy);
      g += '<line class="rg" x1="' + cx + '" y1="' + cy + '" x2="' + e[0].toFixed(1) + '" y2="' + e[1].toFixed(1) + '"/>';
      g += '<text class="rl" x="' + l[0].toFixed(1) + '" y="' + (l[1] + 4).toFixed(1) + '" text-anchor="' + (Math.abs(l[0] - cx) < 4 ? "middle" : l[0] > cx ? "start" : "end") + '">' + a.n + '</text>';
    });
    g += '<polygon class="rgood" points="' + poly(AREAS.map(function () { return 20; }), R, cx, cy) + '"/>';
    if (prev) g += '<polygon class="rprev" points="' + poly(prev, R, cx, cy) + '"/>';
    g += '<polygon class="rcur" points="' + poly(cur, R, cx, cy) + '"/>';
    cur.forEach(function (v, i) { var p = pt(i, R * v / 25, cx, cy); g += '<circle class="rdot" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.5"/>'; });
    var label = "6영역 점수 레이더 차트: " + AREAS.map(function (a, i) { return a.n + " " + cur[i] + "점"; }).join(", ");
    var leg = '<span><i class="lc cur"></i>현재</span><span><i class="lc good"></i>양호 기준(20점)</span>' + (prev ? '<span><i class="lc prev"></i>이전 기록 (' + prevDate + ')</span>' : "");
    return '<figure class="radar"><svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + label + '">' + g + '</svg><figcaption>' + leg + '</figcaption></figure>';
  }
  function today() { var t = new Date(), z = function (n) { return (n < 10 ? "0" : "") + n; }; return t.getFullYear() + "-" + z(t.getMonth() + 1) + "-" + z(t.getDate()); }
  function scores() {
    return AREAS.map(function (a) { var sum = 0; a.q.forEach(function (q, qi) { sum += state.a[a.k + qi] || 0; }); return sum; });
  }

  function level(s) { return s >= 20 ? ["양호", "ok"] : s >= 14 ? ["보완 필요", "mid"] : ["우선 준비", "low"]; }

  function render() {
    var html = "<h2 style=\"margin-top:0\">진단 결과</h2>", done = 0, low = null;
    var cur = scores(), hist = state.h, last = hist.length ? hist[hist.length - 1] : null;
    var prev = last ? AREAS.map(function (a) { return last.s[a.k] || 0; }) : null;
    html += radar(cur, prev, last ? last.d.replace(/-/g, ".") : "");
    AREAS.forEach(function (a, ai) {
      var sum = 0, ans = 0;
      a.q.forEach(function (q, qi) { var v = state.a[a.k + qi]; if (v) { sum += v; ans++; } });
      done += ans;
      var lv = ans === a.q.length ? level(sum) : ["입력 중 (" + ans + "/" + a.q.length + ")", "none"];
      if (ans === a.q.length && (!low || sum < low.s)) low = { n: a.n, s: sum };
      html += '<div class="bar-row"><span class="bl">' + a.n + '</span>' +
        '<div class="track"><div class="fill ' + lv[1] + '" style="width:' + (sum / 25 * 100) + '%"></div></div>' +
        '<span class="bv">' + sum + ' / 25 · ' + lv[0] + (prev && ans === a.q.length ? ' · 이전 대비 ' + (sum - prev[ai] > 0 ? "+" : "") + (sum - prev[ai]) : "") + '</span></div>';
    });
    html += done === 30 && low
      ? '<p>가장 먼저 살펴볼 영역은 <b>' + low.n + '</b>입니다. 아래에 56세 희망퇴직 전까지의 목표와 실천 계획을 적어 보세요.</p>'
      : '<p class="note">30문항 모두 답하면 종합 결과가 표시됩니다. (현재 ' + done + '/30)</p>';
    html += '<p class="note">20점 이상 양호 · 14~19점 보완 필요 · 13점 이하 우선 준비 (영역별 25점 만점). 참고용 자가점검이며 전문적 진단이 아닙니다.</p>';
    html += '<div class="snap"><button type="button" id="snap" class="btn"' + (done === 30 ? "" : " disabled") + '>📌 오늘 결과 기록하기</button>' +
      '<span class="note"> ' + (done === 30 ? "기록하면 다음 진단 때 레이더 차트에 겹쳐 비교됩니다." : "30문항을 모두 답하면 기록할 수 있습니다.") + '</span>';
    if (hist.length) {
      html += '<ul class="hist">' + hist.slice().reverse().map(function (h, i) {
        return '<li>' + h.d.replace(/-/g, ".") + ' · ' + AREAS.map(function (a) { return a.n + " " + (h.s[a.k] || 0); }).join(" / ") +
          ' <button type="button" class="ghost" data-del="' + (hist.length - 1 - i) + '" aria-label="' + h.d + ' 기록 삭제">삭제</button></li>';
      }).join("") + '</ul>';
    }
    html += '</div>';
    result.innerHTML = html;
  }

  result.addEventListener("click", function (e) {
    var t = e.target;
    if (t.id === "snap") {
      var rec = { d: today(), s: {} }; AREAS.forEach(function (a, i) { rec.s[a.k] = scores()[i]; });
      state.h = state.h.filter(function (h) { return h.d !== rec.d; }); state.h.push(rec);
      state.h.sort(function (x, y) { return x.d < y.d ? -1 : 1; }); state.h = state.h.slice(-10);
      save(state); render();
    } else if (t.getAttribute && t.getAttribute("data-del") !== null) {
      state.h.splice(+t.getAttribute("data-del"), 1); save(state); render();
    }
  });

  plan.appendChild(el("h2", null, "영역별 목표와 실천 계획"));
  AREAS.forEach(function (a) {
    var c = el("div", { "class": "card" });
    c.appendChild(el("h3", { style: "margin-top:0" }, a.n));
    [["g", "56세 희망퇴직 전까지의 목표"], ["p", "실천 계획 (무엇을, 언제까지)"]].forEach(function (t) {
      var l = el("label", { "class": "tl" }, t[1]);
      var ta = el("textarea", { rows: 2, maxlength: 500 });
      ta.value = (state[t[0]] || {})[a.k] || "";
      ta.addEventListener("input", function () { state[t[0]][a.k] = ta.value; save(state); });
      l.appendChild(ta);
      c.appendChild(l);
    });
    plan.appendChild(c);
  });

  document.getElementById("print").addEventListener("click", function () { window.print(); });
  document.getElementById("reset").addEventListener("click", function () {
    if (!confirm("입력한 점수와 계획을 모두 지울까요?")) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    location.reload();
  });
  render();
})();
