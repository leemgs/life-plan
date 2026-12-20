/* 나무의사 현장직 · 주곡리 사전준비 체크리스트(work-future.html #treeprep).
   체크 상태는 이 브라우저(localStorage)에만 저장됩니다. */
(function () {
  var KEY = "life-plan-treeprep-v1";
  function ready(fn) { if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn); }
  ready(function () {
    var root = document.getElementById("treeprep");
    if (!root) return;
    function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
    function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
    var state = load();
    var boxes = Array.prototype.slice.call(root.querySelectorAll("input[type=checkbox]"));
    var fill = document.getElementById("prep-fill"), txt = document.getElementById("prep-txt");
    function bar(done, total) {
      var p = total ? Math.round(done * 100 / total) : 0;
      if (fill) { fill.style.width = p + "%"; fill.className = "fill " + (p >= 80 ? "ok" : p >= 40 ? "mid" : "low"); }
      if (txt) txt.textContent = done + " / " + total + " 완료 (" + p + "%)";
    }
    function update() {
      var d = 0, t = 0;
      root.querySelectorAll(".prep-step").forEach(function (sec) {
        var bs = sec.querySelectorAll("input[type=checkbox]");
        var done = Array.prototype.filter.call(bs, function (b) { return b.checked; }).length;
        var c = sec.querySelector(".prep-count");
        if (c) c.textContent = "이 단계 " + done + " / " + bs.length + " 완료";
        d += done; t += bs.length;
      });
      bar(d, t);
    }
    boxes.forEach(function (b) {
      b.checked = !!state[b.getAttribute("data-id")];
      b.addEventListener("change", function () {
        if (b.checked) state[b.getAttribute("data-id")] = 1; else delete state[b.getAttribute("data-id")];
        save(state); update();
      });
    });
    var reset = document.getElementById("prep-reset");
    if (reset) reset.addEventListener("click", function () {
      if (!confirm("사전준비 체크를 모두 지울까요?")) return;
      state = {}; save(state); boxes.forEach(function (b) { b.checked = false; }); update();
    });
    update();
  });
})();
