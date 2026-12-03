/* 공통 UI: 모바일 메뉴, 페이지 목차, 표 라벨, 맨 위로 */
(function () {
  function ready(fn) { if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn); }
  // PWA: 서비스 워커 등록(https 또는 localhost 에서만 동작, 실패해도 사이트는 정상 동작)
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  ready(function () {
    // mobile nav
    var t = document.querySelector(".navtoggle"), nav = document.getElementById("nav");
    if (t && nav) t.addEventListener("click", function () {
      var o = nav.classList.toggle("open");
      t.setAttribute("aria-expanded", o ? "true" : "false");
    });

    // tables: data-label for stacked mobile layout
    document.querySelectorAll("table").forEach(function (tb) {
      var heads = Array.prototype.map.call(tb.querySelectorAll("thead th"), function (h) { return h.textContent.trim(); });
      tb.querySelectorAll("tbody tr").forEach(function (tr) {
        Array.prototype.forEach.call(tr.children, function (td, i) { if (heads[i]) td.setAttribute("data-label", heads[i]); });
      });
    });

    // in-page contents (long pages)
    var main = document.getElementById("main");
    var hs = main ? main.querySelectorAll("h2") : [];
    var skip = /index|check|program/.test(location.pathname.split("/").pop() || "index");
    if (main && hs.length >= 3 && !skip) {
      var box = document.createElement("nav");
      box.className = "toc"; box.setAttribute("aria-label", "이 페이지에서");
      box.innerHTML = "<b>이 페이지에서</b>";
      hs.forEach(function (h, i) {
        if (h.closest(".card")) return;
        if (!h.id) h.id = "sec" + (i + 1);
        var a = document.createElement("a"); a.href = "#" + h.id; a.textContent = h.textContent; box.appendChild(a);
      });
      var anchor = main.querySelector(".sub") || main.querySelector(".lead") || main.querySelector("h1");
      if (anchor && box.children.length > 3) anchor.parentNode.insertBefore(box, anchor.nextSibling);
    }

    // back to top
    var b = document.createElement("button");
    b.className = "totop"; b.type = "button"; b.setAttribute("aria-label", "맨 위로"); b.textContent = "↑";
    b.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    document.body.appendChild(b);
    window.addEventListener("scroll", function () { b.classList.toggle("show", window.scrollY > 600); }, { passive: true });
  });
})();
