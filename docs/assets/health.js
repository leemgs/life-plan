/* 건강 검진 기록기 + BMI·운동량 점검. 모든 기록은 localStorage(life-plan-health-v1)에만 저장됩니다. */
(function () {
  var tbody = document.getElementById("hl-body"); if (!tbody) return;
  var KEY = "life-plan-health-v1", base = JSON.parse(document.getElementById("hl-items").textContent);
  var st; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { st = {}; }
  st.rec = st.rec || {}; st.custom = st.custom || []; st.body = st.body || {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var t0 = new Date(), today = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate());
  function parse(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function iso(d) { var z = function (n) { return (n < 10 ? "0" : "") + n; }; return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()); }
  function addMonths(d, n) { var r = new Date(d.getFullYear(), d.getMonth() + n, 1), last = new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate(); r.setDate(Math.min(d.getDate(), last)); return r; }
  function items() { return base.concat(st.custom.map(function (c) { return { id: c.id, name: c.name, months: c.months, tip: "직접 추가한 항목", custom: true }; })); }
  function info(it) {
    var r = st.rec[it.id] || {}, months = r.months || it.months, last = parse(r.last);
    if (!last) return { months: months, status: "none", label: "기록 없음", next: null, days: null };
    var next = addMonths(last, months), days = Math.round((next - today) / 864e5);
    return { months: months, next: next, days: days, status: days < 0 ? "over" : days <= 60 ? "soon" : "ok", label: days < 0 ? "지남 (" + (-days) + "일)" : days <= 60 ? "임박 (D-" + days + ")" : "여유 (D-" + days + ")" };
  }
  function render() {
    var sum = { over: 0, soon: 0, none: 0, ok: 0 }, h = "";
    items().forEach(function (it) {
      var r = st.rec[it.id] || {}, i = info(it), na = !!r.na;
      if (!na) sum[i.status]++;
      h += '<tr class="' + (na ? "na" : "") + '" data-id="' + esc(it.id) + '"><th scope="row">' + esc(it.name) + '<small class="ft">' + esc(it.tip) + (it.custom ? ' <button type="button" class="hl-del ghost" data-del="' + esc(it.id) + '" aria-label="' + esc(it.name) + ' 삭제">삭제</button>' : "") + '</small></th>' +
        '<td><input type="number" class="hl-m" min="1" max="120" value="' + i.months + '" aria-label="' + esc(it.name) + ' 주기(개월)"></td>' +
        '<td><input type="date" class="hl-d" value="' + esc(r.last || "") + '" max="' + iso(today) + '" aria-label="' + esc(it.name) + ' 마지막 받은 날"></td>' +
        '<td>' + (i.next ? iso(i.next).replace(/-/g, ".") : "—") + '</td><td><span class="hs ' + (na ? "none" : i.status) + '">' + (na ? "해당 없음" : i.label) + '</span></td>' +
        '<td><input type="checkbox" class="hl-na" ' + (na ? "checked" : "") + ' aria-label="' + esc(it.name) + ' 해당 없음"></td></tr>';
    });
    tbody.innerHTML = h;
    var hd = ["항목", "주기(개월)", "마지막 받은 날", "다음 예정일", "상태", "해당 없음"];
    tbody.querySelectorAll("tr").forEach(function (tr) { Array.prototype.forEach.call(tr.children, function (td, k) { td.setAttribute("data-label", hd[k]); }); });
    document.getElementById("hl-sum").innerHTML =
      '<div class="card"><span>기한 지남</span><b class="' + (sum.over ? "neg" : "") + '">' + sum.over + '건</b><small>가능한 한 빨리 예약</small></div>' +
      '<div class="card"><span>60일 이내 예정</span><b>' + sum.soon + '건</b><small>미리 예약해 두세요</small></div>' +
      '<div class="card"><span>기록 없음</span><b>' + sum.none + '건</b><small>마지막 받은 날 입력</small></div>' +
      '<div class="card"><span>여유 있음</span><b class="pos">' + sum.ok + '건</b><small>해당 없음 제외</small></div>';
  }
  tbody.addEventListener("change", function (e) {
    var tr = e.target.closest("tr"); if (!tr) return; var id = tr.getAttribute("data-id"), r = st.rec[id] = st.rec[id] || {};
    if (e.target.classList.contains("hl-d")) r.last = e.target.value || undefined;
    else if (e.target.classList.contains("hl-m")) { var m = Math.round(+e.target.value); r.months = m >= 1 && m <= 120 ? m : undefined; }
    else if (e.target.classList.contains("hl-na")) r.na = e.target.checked || undefined;
    save(); render();
  });
  tbody.addEventListener("click", function (e) {
    var id = e.target.getAttribute && e.target.getAttribute("data-del"); if (!id) return;
    if (!confirm("이 항목을 삭제할까요?")) return;
    st.custom = st.custom.filter(function (c) { return c.id !== id; }); delete st.rec[id]; save(); render();
  });
  document.getElementById("hl-add").addEventListener("submit", function () {
    var n = document.getElementById("hl-cn").value.trim(), m = Math.round(+document.getElementById("hl-cm").value);
    if (!n || !(m >= 1 && m <= 120)) return;
    st.custom.push({ id: "c" + Date.now().toString(36), name: n.slice(0, 30), months: m }); save(); document.getElementById("hl-cn").value = ""; render();
  });

  // ---- .ics (예정일, 1주 전 알림) ----
  function fold(line) { var enc = new TextEncoder(), out = [], cur = "", n = 0; Array.from(line).forEach(function (ch) { var b = enc.encode(ch).length, lim = out.length ? 74 : 75; if (n + b > lim) { out.push(cur); cur = ""; n = 0; } cur += ch; n += b; }); out.push(cur); return out.join("\r\n "); }
  function ics(t) { return String(t).replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"); }
  function ymd(d) { return iso(d).replace(/-/g, ""); }
  function hash(t) { var h = 5381; for (var i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return h.toString(16); }
  document.getElementById("hl-ics").addEventListener("click", function () {
    var ev = []; items().forEach(function (it) { var r = st.rec[it.id] || {}, i = info(it); if (r.na || !i.next) return;
      var d = i.next < today ? today : i.next, nx = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
      ev.push(["BEGIN:VEVENT", "UID:health-" + hash(it.id) + "@life-plan", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, ""), "DTSTART;VALUE=DATE:" + ymd(d), "DTEND;VALUE=DATE:" + ymd(nx),
        "SUMMARY:" + ics("[건강] " + it.name + " 예정"), "DESCRIPTION:" + ics("마지막 " + r.last + " · 주기 " + i.months + "개월. 개인 상태에 따라 주기는 의료진과 상담하세요."), "TRANSP:TRANSPARENT",
        "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + ics(it.name + " 예약 시기"), "TRIGGER:-P6DT15H", "END:VALARM", "END:VEVENT"].map(fold).join("\r\n")); });
    if (!ev.length) { alert("마지막 받은 날이 입력된 항목이 없습니다."); return; }
    var txt = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//life-plan//health//KO", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:건강 검진 일정"].map(fold).join("\r\n") + "\r\n" + ev.join("\r\n") + "\r\nEND:VCALENDAR\r\n";
    var a = document.createElement("a"), url = URL.createObjectURL(new Blob([txt], { type: "text/calendar;charset=utf-8" })); a.href = url; a.download = "life-plan-health-" + ymd(today) + ".ics"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  });

  // ---- BMI · 허리둘레 · 운동량 ----
  var B = { h: "b-h", w: "b-w", waist: "b-waist", sex: "b-sex", ex: "b-ex" };
  Object.keys(B).forEach(function (k) { var el = document.getElementById(B[k]); if (st.body[k] != null) el.value = st.body[k]; el.addEventListener("input", function () { st.body[k] = el.value; save(); bmi(); }); el.addEventListener("change", function () { st.body[k] = el.value; save(); bmi(); }); });
  function bmi() {
    var h = parseFloat(st.body.h), w = parseFloat(st.body.w), waist = parseFloat(st.body.waist), ex = parseFloat(st.body.ex), o = "";
    if (h >= 100 && w > 0) {
      var v = w / Math.pow(h / 100, 2), c = v < 18.5 ? ["저체중", "mid"] : v < 23 ? ["정상", "ok"] : v < 25 ? ["비만 전 단계(과체중)", "mid"] : v < 30 ? ["1단계 비만", "low"] : v < 35 ? ["2단계 비만", "low"] : ["3단계 비만", "low"];
      var lo = 18.5 * Math.pow(h / 100, 2), hi = 22.9 * Math.pow(h / 100, 2);
      o += '<p>BMI <b>' + v.toFixed(1) + '</b> · <span class="hs ' + (c[1] === "ok" ? "ok" : c[1] === "mid" ? "soon" : "over") + '">' + c[0] + "</span> <span class=\"note\">(정상 체중 범위 약 " + lo.toFixed(1) + "~" + hi.toFixed(1) + "kg)</span></p>";
    } else o += '<p class="note">키와 몸무게를 입력하면 BMI가 계산됩니다.</p>';
    if (waist > 0) { var lim = st.body.sex === "f" ? 85 : 90; o += "<p>허리둘레 <b>" + waist + "cm</b> · " + (waist >= lim ? '<span class="hs over">복부비만 기준(' + lim + "cm) 이상</span>" : '<span class="hs ok">기준(' + lim + "cm) 미만</span>") + "</p>"; }
    if (ex >= 0 && st.body.ex !== undefined && st.body.ex !== "") o += "<p>운동 <b>" + ex + "분/주</b> · " + (ex >= 150 ? '<span class="hs ok">권고량(150분) 충족</span>' : '<span class="hs soon">권고량까지 ' + (150 - ex) + "분 부족</span>") + "</p>";
    document.getElementById("b-out").innerHTML = o;
  }
  render(); bmi();
})();
