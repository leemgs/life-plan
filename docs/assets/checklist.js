/* 퇴직 전 체크리스트. 체크 상태는 이 브라우저(localStorage)에만 저장됩니다. */
(function () {
  var KEY = "life-plan-checklist-v1";
  var root = document.getElementById("checklist");
  if (!root) return;
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var state = load();
  var boxes = Array.prototype.slice.call(root.querySelectorAll("input[type=checkbox]"));
  var filter = "all";

  function visible(b) { return filter === "all" || b.closest("li").getAttribute("data-area") === filter; }
  function bar(fill, txt, done, total) {
    var p = total ? Math.round(done * 100 / total) : 0;
    fill.style.width = p + "%";
    fill.className = "fill " + (p >= 80 ? "ok" : p >= 40 ? "mid" : "low");
    txt.textContent = done + " / " + total + " 완료 (" + p + "%)";
  }
  function update() {
    var d = 0, t = 0;
    root.querySelectorAll(".ck-phase").forEach(function (sec) {
      var bs = Array.prototype.filter.call(sec.querySelectorAll("input"), visible);
      var done = bs.filter(function (b) { return b.checked; }).length;
      sec.querySelectorAll("li").forEach(function (li) {
        li.hidden = !(filter === "all" || li.getAttribute("data-area") === filter);
      });
      sec.hidden = bs.length === 0;
      sec.querySelector(".ck-count").textContent = done + " / " + bs.length + " 완료";
      d += done; t += bs.length;
    });
    bar(document.getElementById("ck-total-fill"), document.getElementById("ck-total-txt"), d, t);
  }

  boxes.forEach(function (b) {
    b.checked = !!state[b.getAttribute("data-id")];
    b.addEventListener("change", function () {
      if (b.checked) state[b.getAttribute("data-id")] = 1; else delete state[b.getAttribute("data-id")];
      save(state); update();
    });
  });
  document.querySelectorAll(".ck-filter .chip").forEach(function (c) {
    c.addEventListener("click", function () {
      filter = c.getAttribute("data-area");
      document.querySelectorAll(".ck-filter .chip").forEach(function (x) { x.classList.toggle("on", x === c); });
      update();
    });
  });
  document.getElementById("ck-print").addEventListener("click", function () { window.print(); });
  document.getElementById("ck-reset").addEventListener("click", function () {
    if (!confirm("체크한 내용을 모두 지울까요?")) return;
    state = {}; save(state); boxes.forEach(function (b) { b.checked = false; }); update();
  });
  update();
})();
