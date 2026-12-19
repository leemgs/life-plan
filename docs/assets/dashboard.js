/* 홈: 첫 방문 온보딩(3가지 질문) + "나의 현황" 대시보드. 모든 값은 이 브라우저(localStorage)에서 읽고, 서버로 전송하지 않습니다. */
(function () {
  var box = document.getElementById("dash"); if (!box) return;
  function load(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var AREAS = [["work", "일", "work.html"], ["health", "건강", "health.html"], ["finance", "재무", "finance.html"], ["family", "가족", "family.html"], ["relationship", "관계", "relationship.html"], ["leisure", "여가", "leisure.html"]];
  var PK = "life-plan-profile-v1", pr = load(PK);
  var t0 = new Date(), today = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate());
  function parse(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function days(d) { return Math.round((d - today) / 864e5); }
  function addMonths(d, n) { var r = new Date(d.getFullYear(), d.getMonth() + n, 1), last = new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate(); r.setDate(Math.min(d.getDate(), last)); return r; }
  function fmt(v) { var neg = v < 0, a = Math.round(Math.abs(v)), e = Math.floor(a / 10000), m = a % 10000, s; if (e > 0) s = e + "억" + (m ? " " + m.toLocaleString("ko-KR") + "만원" : "원"); else s = m.toLocaleString("ko-KR") + "만원"; return (neg ? "-" : "") + s; }

  // ---------- 온보딩 ----------
  function onboarding() {
    var s = '<section class="card ob" aria-labelledby="ob-h"><h2 id="ob-h" style="margin-top:0">👋 처음 오셨나요? 3가지만 알려 주세요</h2><p class="note">맞춤 추천을 위한 질문이며 모두 선택입니다. 이 브라우저에만 저장됩니다.</p><form id="ob-f" onsubmit="return false">' +
      '<fieldset><legend>① 희망퇴직 예정일 (1975년생 → 2031년 만 56세)</legend><input type="date" id="ob-date" aria-label="희망퇴직 예정일"></fieldset>' +
      '<fieldset><legend>② 함께 고려할 가족</legend><label class="uic"><input type="checkbox" id="ob-sp"> 배우자</label><label class="uic"><input type="checkbox" id="ob-ch"> 자녀 지원이 필요함</label><label class="uic"><input type="checkbox" id="ob-pa"> 부모님 돌봄이 필요함(또는 예상)</label></fieldset>' +
      '<fieldset><legend>③ 먼저 챙기고 싶은 영역 (복수 선택)</legend><div class="chips" id="ob-focus">' + AREAS.map(function (a) { return '<button type="button" class="chip" data-k="' + a[0] + '" aria-pressed="false">' + a[1] + "</button>"; }).join("") + "</div></fieldset>" +
      '<p><button type="submit" class="btn primary" id="ob-ok">시작하기</button> <button type="button" class="btn" id="ob-skip">나중에 하기</button></p></form></section>';
    return s;
  }
  function bindOb() {
    var f = document.getElementById("ob-f"); if (!f) return; var focus = {};
    document.getElementById("ob-focus").addEventListener("click", function (e) { var k = e.target.getAttribute && e.target.getAttribute("data-k"); if (!k) return; if (focus[k]) delete focus[k]; else focus[k] = 1; e.target.classList.toggle("on", !!focus[k]); e.target.setAttribute("aria-pressed", String(!!focus[k])); });
    function done(save) {
      var p = load(PK);
      if (save) { var d = document.getElementById("ob-date").value; if (d) p.retireDate = d; p.family = { spouse: document.getElementById("ob-sp").checked || undefined, child: document.getElementById("ob-ch").checked || undefined, parent: document.getElementById("ob-pa").checked || undefined }; p.focus = Object.keys(focus); }
      p.onboarded = true; try { localStorage.setItem(PK, JSON.stringify(p)); } catch (e) {} location.reload();
    }
    f.addEventListener("submit", function () { done(true); }); document.getElementById("ob-skip").addEventListener("click", function () { done(false); });
  }

  // ---------- 대시보드 ----------
  function dash() {
    var chk = load("life-plan-check-v1"), a = chk.a || {}, G = chk.g || {}, ck = load("life-plan-checklist-v1"), fs = load("life-plan-fsummary-v1"), hl = load("life-plan-health-v1"), marks = load("life-plan-jobs-saved-v1"), fam = load("life-plan-family-v1");
    var phases = JSON.parse(document.getElementById("dd-phases").textContent), hitems = JSON.parse(document.getElementById("dash-health").textContent);
    var todo = [], cards = "";

    // 자가진단
    var sc = AREAS.map(function (ar) { var sum = 0, n = 0; for (var q = 0; q < 5; q++) { var v = a[ar[0] + q]; if (v) { sum += v; n++; } } return { k: ar[0], n: ar[1], sum: sum, ans: n }; }), ans = sc.reduce(function (t, x) { return t + x.ans; }, 0);
    var low = null; if (ans === 30) sc.forEach(function (x) { if (!low || x.sum < low.sum) low = x; });
    cards += '<a class="card dc" href="check.html"><span class="dl">자가진단</span>' + (ans === 30 ? "<b>" + low.n + " 영역 우선</b><small>" + sc.map(function (x) { return x.n + " " + x.sum; }).join(" · ") + "</small>" : "<b>" + ans + "/30문항</b><small>" + (ans ? "이어서 답하기" : "6영역 준비 상태 점검 시작") + "</small>") + "</a>";
    if (ans < 30) todo.push(["6영역 자가진단 " + (ans ? "이어서 답하기 (" + ans + "/30)" : "시작하기"), "check.html"]);

    // 체크리스트
    var total = 0, done = 0, firstTodo = null, rec = null, d = parse(pr.retireDate), dd = d ? days(d) : null;
    if (dd !== null) { var m = dd / 30.4; rec = m > 36 ? "p1" : m > 18 ? "p2" : m > 6 ? "p3" : "p4"; }
    phases.forEach(function (ph) { ph.items.forEach(function (it) { total++; if (ck[it.id]) done++; else if (!firstTodo || (rec && ph.id === rec && firstTodo.ph !== rec)) firstTodo = { text: it.text, ph: ph.id }; }); });
    cards += '<a class="card dc" href="checklist.html"><span class="dl">퇴직 전 체크리스트</span><b>' + done + "/" + total + " 완료</b><div class=\"track\"><div class=\"fill ok\" style=\"width:" + Math.round(done / total * 100) + '%"></div></div><small>' + (firstTodo ? "다음: " + esc(firstTodo.text) : "모두 완료") + "</small></a>";
    if (firstTodo) todo.push([firstTodo.text, "checklist.html#" + firstTodo.ph]);

    // 재무
    if (fs && fs.age) { cards += '<a class="card dc" href="finance-calc.html"><span class="dl">재무 점검</span><b class="' + (fs.ok ? "pos" : "neg") + '">' + (fs.ok ? "만 " + fs.end + "세까지 유지" : "만 " + fs.dep + "세 무렵 소진") + "</b><small>" + (fs.gap > 0 ? "은퇴 시점 부족 " + fmt(fs.gap) : "은퇴 시점 여유 " + fmt(-fs.gap)) + "</small></a>"; if (!fs.ok) todo.push(["재무: " + fs.dep + "세 무렵 자산 소진 예상 — 해결 방법 확인", "finance-calc.html"]); }
    else { cards += '<a class="card dc" href="finance-calc.html"><span class="dl">재무 점검</span><b>미계산</b><small>은퇴 후 자산 유지 여부 확인</small></a>'; todo.push(["재무 계산기로 은퇴 후 자산 점검하기", "finance-calc.html"]); }

    // 건강 검진
    var over = 0, soon = 0, tracked = 0, rec2 = hl.rec || {};
    hitems.forEach(function (it) { var r = rec2[it.id] || {}; if (r.na) return; var last = parse(r.last); if (!last) return; tracked++; var dueIn = days(addMonths(last, r.months || it.months)); if (dueIn < 0) over++; else if (dueIn <= 60) soon++; });
    cards += '<a class="card dc" href="health-tracker.html"><span class="dl">건강 검진</span>' + (tracked ? "<b class=\"" + (over ? "neg" : "") + "\">" + (over ? "기한 지남 " + over + "건" : "지남 없음") + "</b><small>60일 이내 예정 " + soon + "건 · 기록 " + tracked + "건</small>" : "<b>기록 없음</b><small>마지막 검진일 기록하기</small>") + "</a>";
    if (over) todo.push(["건강검진·접종 기한이 지난 항목 " + over + "건 확인", "health-tracker.html"]);

    // 관심 공고
    var ids = Object.keys(marks), s3 = 0, s7 = 0;
    ids.forEach(function (id) { var dt = parse(marks[id]); if (!dt) return; var x = days(dt); if (x >= 0 && x <= 3) s3++; else if (x > 3 && x <= 7) s7++; });
    cards += '<a class="card dc" href="work-saved.html"><span class="dl">관심 채용 공고</span><b>' + ids.length + "건</b><small>" + (s3 || s7 ? "마감 3일 이내 " + s3 + "건 · 7일 이내 " + s7 + "건" : (ids.length ? "임박한 마감 없음" : "☆로 관심 공고 담기")) + "</small></a>";
    if (s3) todo.push(["관심 공고 중 마감 3일 이내 " + s3 + "건", "work-saved.html"]);

    // 지원 현황
    var bd = load("life-plan-board-v1").items || {}, bc = [0, 0, 0, 0], bk = Object.keys(bd);
    bk.forEach(function (id) { bc[Math.max(0, Math.min(3, bd[id].st | 0))]++; });
    if (bk.length) { cards += '<a class="card dc" href="work-board.html"><span class="dl">지원 현황</span><b>서류 ' + bc[1] + " · 면접 " + bc[2] + "</b><small>관심 " + bc[0] + " · 결과 " + bc[3] + "</small></a>"; if (bc[2]) todo.push(["면접 단계 " + bc[2] + "건 — 일정·메모 확인", "work-board.html"]); }

    // 온보딩 기반 추천
    var fm = pr.family || {}, focus = pr.focus || [];
    if (!pr.retireDate) todo.push(["희망퇴직 예정일 입력하기 (위쪽 D-day 카드)", "#dday"]);
    if (fm.spouse && !Object.keys(fam.q || {}).some(function (k) { return (fam.q[k] || {}).me; })) todo.push(["배우자와 은퇴 후 삶 대화 질문지 시작하기", "family-tools.html"]);
    if (fm.parent && !Object.keys(fam.done || {}).length) todo.push(["부모님 돌봄 준비 체크리스트 시작하기", "family-tools.html#care"]);
    focus.forEach(function (k) { var ar = AREAS.filter(function (x) { return x[0] === k; })[0]; if (ar && !(G[k] || "").trim() && todo.length < 7) todo.push([ar[1] + " 영역 목표 적어 보기 (자가진단)", "check.html"]); });

    var lb = null; try { lb = localStorage.getItem("life-plan-lastbackup"); } catch (e) {}
    var hasData = false; try { for (var i = 0; i < localStorage.length; i++) { var kk = localStorage.key(i); if (kk && kk.indexOf("life-plan-") === 0 && !/lastbackup|ui-v1|profile-v1|jobs-(seen|filter)/.test(kk)) { hasData = true; break; } } } catch (e) {}
    var bAge = lb ? -days(new Date(lb)) : null, remind = "";
    if (hasData && (lb === null || bAge >= 30)) { remind = '<div class="callout bkr" role="status"><b>💾 백업 알림</b> ' + (lb === null ? "아직 백업한 적이 없습니다." : "마지막 백업이 " + bAge + "일 전입니다.") + ' 브라우저 데이터가 지워지면 입력한 내용이 사라집니다. <a href="backup.html">지금 백업하기 →</a></div>'; todo.push(["내 데이터 백업하기" + (lb ? " (마지막 " + bAge + "일 전)" : ""), "backup.html"]); }
    var h = remind + '<div class="dh"><h2 class="sec" style="margin:0">나의 현황</h2><span class="note"><a href="#" id="ob-redo">맞춤 설정 다시 하기</a> · <a href="plan.html">나의 생애설계서 →</a></span></div>';
    h += '<div class="dgrid">' + cards + "</div>";
    h += '<div class="card dnext"><h3 style="margin-top:0">오늘 해 볼 일</h3>' + (todo.length ? "<ol>" + todo.slice(0, 5).map(function (t) { return '<li><a href="' + esc(t[1]) + '">' + esc(t[0]) + "</a></li>"; }).join("") + "</ol>" : "<p>지금 챙길 항목이 없습니다. 👍</p>") + "</div>";
    return h;
  }

  function render() { box.innerHTML = (pr.onboarded ? "" : onboarding()) + dash(); bindOb(); var r = document.getElementById("ob-redo"); if (r) r.addEventListener("click", function (e) { e.preventDefault(); pr.onboarded = false; try { localStorage.setItem(PK, JSON.stringify(pr)); } catch (x) {} pr = load(PK); render(); var f = document.getElementById("ob-f"); if (f) f.scrollIntoView({ behavior: "smooth", block: "center" }); }); }
  render();
})();
