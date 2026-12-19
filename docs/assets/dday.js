/* 희망퇴직 D-day: 홈의 카운터와 체크리스트의 "지금 권장" 표시. 희망퇴직 예정일은 localStorage(life-plan-profile-v1)에만 저장됩니다. 1975년생 → 2031년 만 56세 희망퇴직 기준. */
(function () {
  var KEY = "life-plan-profile-v1";
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function parse(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  var t = new Date(), today = new Date(t.getFullYear(), t.getMonth(), t.getDate());
  function diff(d) { return Math.round((d - today) / 864e5); }
  // 희망퇴직까지 남은 개월 수로 현재 단계 결정: 36개월 초과 p1, 18~36 p2, 6~18 p3, 6개월 이내·퇴직 후 p4
  function phaseFor(days) { var m = days / 30.4; return m > 36 ? "p1" : m > 18 ? "p2" : m > 6 ? "p3" : "p4"; }
  function span(days) {
    if (days < 0) return "희망퇴직 후 " + (-days) + "일";
    if (days === 0) return "오늘이 희망퇴직 예정일입니다";
    var y = Math.floor(days / 365), mo = Math.floor((days - y * 365) / 30.4);
    return y || mo ? (y ? y + "년 " : "") + mo + "개월 남음" : days + "일 남음";
  }
  var pr = load(), d = parse(pr.retireDate);

  var card = document.getElementById("dday");
  if (card) {
    var n = document.getElementById("dd-n"), s = document.getElementById("dd-s"), p = document.getElementById("dd-p"), inp = document.getElementById("dd-date");
    var phases = JSON.parse(document.getElementById("dd-phases").textContent);
    inp.value = pr.retireDate || "";
    function paint() {
      var dt = parse(inp.value);
      if (!dt) { n.textContent = "—"; s.textContent = "희망퇴직 예정일을 입력하세요"; p.innerHTML = "입력하면 남은 기간과 지금 챙길 단계를 알려 드립니다(예: 2031년 만 56세). 날짜는 이 브라우저에만 저장됩니다."; card.classList.remove("has"); return; }
      var days = diff(dt); n.textContent = days === 0 ? "D-day" : days > 0 ? "D-" + days : "D+" + (-days); s.textContent = span(days); card.classList.add("has");
      var id = phaseFor(days), ph = phases.filter(function (x) { return x.id === id; })[0], ck = {};
      try { ck = JSON.parse(localStorage.getItem("life-plan-checklist-v1")) || {}; } catch (e) {}
      var done = Object.keys(ck).filter(function (k) { return k.indexOf(id + "-") === 0; }).length;
      p.innerHTML = "지금 권장 단계: <b>" + ph.title + "</b> (" + done + "/" + ph.n + " 완료) · <a href=\"checklist.html#" + id + "\">체크리스트 보기 →</a>";
    }
    inp.addEventListener("change", function () { pr = load(); pr.retireDate = inp.value || undefined; save(pr); paint(); });
    paint();
  }

  // 체크리스트 페이지: 권장 단계 표시
  if (d) {
    var sec = document.querySelector('.ck-phase[data-phase="' + phaseFor(diff(d)) + '"]');
    if (sec) { var h = sec.querySelector("h2"), b = document.createElement("span"); b.className = "ck-now"; b.textContent = "지금 권장"; h.appendChild(b); sec.classList.add("now"); }
  }
})();
