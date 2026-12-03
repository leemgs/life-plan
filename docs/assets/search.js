/* 사이트 전체 검색: 빌드 시 만든 색인(search-index.js)을 브라우저에서 검색합니다. 검색어는 서버로 전송되지 않습니다. */
(function () {
  var I = window.LP_INDEX || [], CATS = window.LP_CATS || [], q = document.getElementById("sq"), out = document.getElementById("sr"), note = document.getElementById("sn"), more = document.getElementById("sm"), chips = document.getElementById("sc");
  if (!q) return;
  var cat = "", shown = 25, params = new URLSearchParams(location.search);
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function norm(t) { return String(t).toLowerCase(); }
  function terms() { return norm(q.value).split(/\s+/).filter(Boolean); }
  function hl(text, ts) { // 검색어 강조(겹침 없이)
    var s = esc(text); ts.forEach(function (t) { var e = esc(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); s = s.replace(new RegExp("(" + e + ")(?![^<]*>)", "gi"), "<mark>$1</mark>"); }); return s;
  }
  function snippet(text, ts) {
    var l = norm(text), pos = -1; ts.forEach(function (t) { var p = l.indexOf(t); if (p >= 0 && (pos < 0 || p < pos)) pos = p; });
    if (pos < 0) return text.slice(0, 110);
    var a = Math.max(0, pos - 30), s = text.slice(a, a + 130); return (a > 0 ? "…" : "") + s + (a + 130 < text.length ? "…" : "");
  }
  function search() {
    var ts = terms(), res = [];
    if (ts.length) I.forEach(function (e) {
      var th = norm(e[2]), tt = norm(e[1]), tb = norm(e[4]), all = th + " " + tt + " " + tb, ok = true, score = 0;
      for (var i = 0; i < ts.length; i++) { if (all.indexOf(ts[i]) < 0) { ok = false; break; } if (th.indexOf(ts[i]) >= 0) score += 5; if (tt.indexOf(ts[i]) >= 0) score += 3; if (tb.indexOf(ts[i]) >= 0) score += 1; }
      if (ok) res.push({ e: e, s: score });
    });
    res.sort(function (a, b) { return b.s - a.s; });
    var counts = {}; res.forEach(function (r) { counts[r.e[0]] = (counts[r.e[0]] || 0) + 1; });
    chips.innerHTML = '<button type="button" class="chip' + (cat ? "" : " on") + '" data-c="">전체 ' + res.length + "</button>" + CATS.map(function (c) { return '<button type="button" class="chip' + (cat === c ? " on" : "") + '" data-c="' + esc(c) + '"' + (counts[c] ? "" : " disabled") + ">" + esc(c) + " " + (counts[c] || 0) + "</button>"; }).join("");
    var list = cat ? res.filter(function (r) { return r.e[0] === cat; }) : res;
    if (!ts.length) { note.textContent = "검색어를 입력하세요. (" + I.length + "개 항목 색인)"; out.innerHTML = ""; more.hidden = true; return; }
    note.textContent = "'" + q.value.trim() + "' 검색 결과 " + list.length + "건" + (cat ? " · " + cat : "");
    out.innerHTML = list.slice(0, shown).map(function (r) {
      var e = r[0] === undefined ? r.e : r.e; return '<a class="card sres" href="' + esc(e[3]) + '"><span class="sc">' + esc(e[0]) + "</span><b>" + hl(e[2] || e[1], ts) + '</b><small class="note">' + esc(e[1]) + "</small><p>" + hl(snippet(e[4], ts), ts) + "</p></a>";
    }).join("") || '<p class="note">결과가 없습니다. 다른 단어로 검색해 보세요.</p>';
    more.hidden = list.length <= shown;
    try { var u = new URL(location.href); if (q.value.trim()) u.searchParams.set("q", q.value.trim()); else u.searchParams.delete("q"); if (cat) u.searchParams.set("c", cat); else u.searchParams.delete("c"); history.replaceState(null, "", u); } catch (e) {}
  }
  q.addEventListener("input", function () { shown = 25; search(); });
  chips.addEventListener("click", function (e) { var c = e.target.getAttribute && e.target.getAttribute("data-c"); if (c === null || e.target.disabled) return; cat = c; shown = 25; search(); });
  more.addEventListener("click", function () { shown += 25; search(); });
  q.value = params.get("q") || ""; cat = params.get("c") || ""; search(); q.focus();
})();
