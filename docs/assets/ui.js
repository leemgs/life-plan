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


    // display settings (font size / high contrast)
    (function () {
      var bar = document.querySelector(".site-header .bar"), search = document.querySelector(".hsearch"); if (!bar) return;
      var KEY = "life-plan-ui-v1", st = {}; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
      function apply() {
        var h = document.documentElement; if (st.fs === "l" || st.fs === "xl") h.setAttribute("data-fs", st.fs); else h.removeAttribute("data-fs");
        if (st.hc) h.setAttribute("data-hc", "1"); else h.removeAttribute("data-hc");
        try { if (st.fs || st.hc) localStorage.setItem(KEY, JSON.stringify(st)); else localStorage.removeItem(KEY); } catch (e) {}
        panel.querySelectorAll("[data-fs]").forEach(function (b) { b.setAttribute("aria-pressed", String((b.getAttribute("data-fs") || "") === (st.fs || ""))); });
        panel.querySelector("#ui-hc").checked = !!st.hc;
      }
      var btn = document.createElement("button"); btn.type = "button"; btn.className = "uibtn"; btn.setAttribute("aria-haspopup", "true"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-label", "화면 설정: 글자 크기 · 고대비"); btn.title = "화면 설정"; btn.innerHTML = '<span aria-hidden="true">가</span><span aria-hidden="true" style="font-size:.7em">가</span>';
      var panel = document.createElement("div"); panel.className = "uipanel"; panel.hidden = true; panel.setAttribute("role", "group"); panel.setAttribute("aria-label", "화면 설정");
      panel.innerHTML = '<h2>화면 설정</h2><div>글자 크기</div><div class="uirow"><button type="button" data-fs="" style="font-size:1rem">보통</button><button type="button" data-fs="l" style="font-size:1.15rem">크게</button><button type="button" data-fs="xl" style="font-size:1.3rem">아주 크게</button></div>' +
        '<label class="uic"><input type="checkbox" id="ui-hc"> 고대비 (글자·테두리를 더 진하게)</label><button type="button" class="uiz" id="ui-reset">설정 초기화</button>';
      bar.insertBefore(btn, search || bar.querySelector(".navtoggle")); bar.appendChild(panel);
      function close() { panel.hidden = true; btn.setAttribute("aria-expanded", "false"); }
      btn.addEventListener("click", function (e) { e.stopPropagation(); panel.hidden = !panel.hidden; btn.setAttribute("aria-expanded", String(!panel.hidden)); });
      panel.addEventListener("click", function (e) { e.stopPropagation(); var f = e.target.getAttribute && e.target.getAttribute("data-fs"); if (f !== null && f !== undefined) { st.fs = f || undefined; apply(); } if (e.target.id === "ui-reset") { st = {}; apply(); } });
      panel.querySelector("#ui-hc").addEventListener("change", function (e) { st.hc = e.target.checked || undefined; apply(); });
      document.addEventListener("click", close); document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) { close(); btn.focus(); } });
      apply();
    })();

    // back to top
    var b = document.createElement("button");
    b.className = "totop"; b.type = "button"; b.setAttribute("aria-label", "맨 위로"); b.textContent = "↑";
    b.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    document.body.appendChild(b);
    window.addEventListener("scroll", function () { b.classList.toggle("show", window.scrollY > 600); }, { passive: true });
  });
})();
