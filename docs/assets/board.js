/* 지원 현황 보드: 관심→서류→면접→결과. 이 브라우저(localStorage)에만 저장됩니다. */
(function () {
  var box = document.getElementById("bd"); if (!box) return;
  var KEY = "life-plan-board-v1", SK = "life-plan-jobs-saved-v1", ST = ["관심", "서류", "면접", "결과"], RES = ["", "합격", "불합격", "보류"];
  var idx = JSON.parse(document.getElementById("bd-jobs").textContent);
  function load(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  var db = load(KEY); if (!db.items) db.items = {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var n0 = new Date(), today = new Date(n0.getFullYear(), n0.getMonth(), n0.getDate());
  function dday(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); if (!m) return ""; var d = Math.round((new Date(+m[1], +m[2] - 1, +m[3]) - today) / 864e5); return d < 0 ? "마감 " + (-d) + "일 지남" : d === 0 ? "오늘 마감" : "D-" + d; }
  // 관심 공고 동기화: 북마크한 공고는 관심 칸에 자동 추가(보드에서 삭제한 공고는 다시 추가하지 않음)
  (function () {
    var marks = load(SK); db.gone = db.gone || {};
    Object.keys(marks).forEach(function (id) {
      if (db.items[id] || db.gone[id] || !idx[id]) return;
      db.items[id] = { n: idx[id].n, sect: idx[id].s, due: typeof marks[id] === "string" ? marks[id] : idx[id].d, st: 0, applied: "", memo: "", res: "" };
    });
    save();
  })();
  function render() {
    var ids = Object.keys(db.items), cols = [[], [], [], []];
    ids.forEach(function (id) { var it = db.items[id]; cols[Math.max(0, Math.min(3, it.st | 0))].push(id); });
    cols.forEach(function (c) { c.sort(function (a, b) { var x = db.items[a].due || "9", y = db.items[b].due || "9"; return x < y ? -1 : x > y ? 1 : 0; }); });
    document.getElementById("bd-sum").textContent = ids.length ? "관심 " + cols[0].length + " · 서류 " + cols[1].length + " · 면접 " + cols[2].length + " · 결과 " + cols[3].length : "";
    if (!ids.length) { box.innerHTML = '<p class="card">아직 카드가 없습니다. 채용 공고에서 ☆를 눌러 관심 공고를 담거나 위에서 직접 추가하세요.</p>'; return; }
    box.innerHTML = cols.map(function (c, i) {
      return '<section class="bcol" aria-label="' + ST[i] + ' 단계"><h3>' + ST[i] + ' <small>' + c.length + "</small></h3>" + c.map(function (id) {
        var it = db.items[id], dd = dday(it.due);
        return '<article class="bcard" data-id="' + esc(id) + '"><b>' + esc(it.n) + "</b>" + (it.sect ? ' <span class="rank">' + esc(it.sect) + "</span>" : "") +
          (it.due ? '<div class="note">마감 ' + esc(it.due) + (dd ? " · " + dd : "") + "</div>" : "") +
          '<label class="bl">지원일 <input type="date" class="b-ap" value="' + esc(it.applied) + '"></label>' +
          (i === 3 ? '<label class="bl">결과 <select class="b-res">' + RES.map(function (r) { return '<option value="' + r + '"' + (it.res === r ? " selected" : "") + ">" + (r || "선택") + "</option>"; }).join("") + "</select></label>" : "") +
          '<textarea class="b-memo" rows="2" maxlength="500" placeholder="메모 (연락처·면접 일정·준비물 등)" aria-label="메모">' + esc(it.memo) + "</textarea>" +
          '<div class="bbtn"><button type="button" class="ghost b-prev"' + (i === 0 ? " disabled" : "") + ' aria-label="이전 단계로">◀</button><button type="button" class="ghost b-next"' + (i === 3 ? " disabled" : "") + ' aria-label="다음 단계로">▶</button><button type="button" class="ghost b-del" aria-label="카드 삭제">🗑</button></div></article>';
      }).join("") + "</section>";
    }).join("");
  }
  box.addEventListener("click", function (e) {
    var card = e.target.closest && e.target.closest(".bcard"); if (!card) return; var id = card.getAttribute("data-id"), it = db.items[id], c = e.target.className || "";
    if (/b-next/.test(c) && it.st < 3) { it.st++; if (it.st === 1 && !it.applied) it.applied = today.getFullYear() + "-" + ("0" + (today.getMonth() + 1)).slice(-2) + "-" + ("0" + today.getDate()).slice(-2); }
    else if (/b-prev/.test(c) && it.st > 0) it.st--;
    else if (/b-del/.test(c)) { if (!confirm("이 카드를 지원 현황에서 삭제할까요? (☆ 관심 공고 표시는 그대로입니다)")) return; delete db.items[id]; db.gone[id] = 1; }
    else return;
    save(); render();
  });
  box.addEventListener("change", function (e) {
    var card = e.target.closest(".bcard"); if (!card) return; var it = db.items[card.getAttribute("data-id")];
    if (/b-ap/.test(e.target.className)) it.applied = e.target.value; else if (/b-res/.test(e.target.className)) it.res = e.target.value; save();
  });
  box.addEventListener("input", function (e) { if (/b-memo/.test(e.target.className)) { var it = db.items[e.target.closest(".bcard").getAttribute("data-id")]; it.memo = e.target.value; save(); } });
  document.getElementById("bd-add").addEventListener("submit", function () {
    var nm = document.getElementById("bd-name").value.trim(); if (!nm) return;
    db.items["x" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5)] = { n: nm, sect: "직접 추가", due: document.getElementById("bd-due").value, st: 0, applied: "", memo: "", res: "" };
    document.getElementById("bd-name").value = ""; document.getElementById("bd-due").value = ""; save(); render();
  });
  render();
})();
