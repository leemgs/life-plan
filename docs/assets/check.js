/* 인생 6영역 자가진단. 입력값은 이 브라우저(localStorage)에만 저장되며 서버로 전송되지 않습니다. */
(function () {
  var AREAS = [
    { k: "work", n: "일", q: [
      "조직 내 나의 역할과 책임을 명확히 설명할 수 있다.",
      "후배에게 전수할 나의 경험과 전문성을 정리해 두었다.",
      "정년 이후 하고 싶은 일(분야)이 구체적으로 있다.",
      "정년 이후 일에 필요한 자격·교육을 알아보거나 준비하고 있다.",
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
  state.a = state.a || {}; state.g = state.g || {}; state.p = state.p || {};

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

  function level(s) { return s >= 20 ? ["양호", "ok"] : s >= 14 ? ["보완 필요", "mid"] : ["우선 준비", "low"]; }

  function render() {
    var html = "<h2 style=\"margin-top:0\">진단 결과</h2>", done = 0, low = null;
    AREAS.forEach(function (a) {
      var sum = 0, ans = 0;
      a.q.forEach(function (q, qi) { var v = state.a[a.k + qi]; if (v) { sum += v; ans++; } });
      done += ans;
      var lv = ans === a.q.length ? level(sum) : ["입력 중 (" + ans + "/" + a.q.length + ")", "none"];
      if (ans === a.q.length && (!low || sum < low.s)) low = { n: a.n, s: sum };
      html += '<div class="bar-row"><span class="bl">' + a.n + '</span>' +
        '<div class="track"><div class="fill ' + lv[1] + '" style="width:' + (sum / 25 * 100) + '%"></div></div>' +
        '<span class="bv">' + sum + ' / 25 · ' + lv[0] + '</span></div>';
    });
    html += done === 30 && low
      ? '<p>가장 먼저 살펴볼 영역은 <b>' + low.n + '</b>입니다. 아래에 정년퇴직 전까지의 목표와 실천 계획을 적어 보세요.</p>'
      : '<p class="note">30문항 모두 답하면 종합 결과가 표시됩니다. (현재 ' + done + '/30)</p>';
    html += '<p class="note">20점 이상 양호 · 14~19점 보완 필요 · 13점 이하 우선 준비 (영역별 25점 만점). 참고용 자가점검이며 전문적 진단이 아닙니다.</p>';
    result.innerHTML = html;
  }

  plan.appendChild(el("h2", null, "영역별 목표와 실천 계획"));
  AREAS.forEach(function (a) {
    var c = el("div", { "class": "card" });
    c.appendChild(el("h3", { style: "margin-top:0" }, a.n));
    [["g", "정년퇴직 전까지의 목표"], ["p", "실천 계획 (무엇을, 언제까지)"]].forEach(function (t) {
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
