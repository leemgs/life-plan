/* Simple access-code gate for a static site.
 * NOT a security boundary: digests are public and the check runs client-side. */
/* 화면 설정(글자 크기 · 고대비)을 깜빡임 없이 먼저 적용 */
try { var u0 = JSON.parse(localStorage.getItem("life-plan-ui-v1") || "{}"); if (u0.fs === "l" || u0.fs === "xl") document.documentElement.setAttribute("data-fs", u0.fs); if (u0.hc) document.documentElement.setAttribute("data-hc", "1"); } catch (e) {}
(function () {
  var KEY = "life-plan-access";
  var script = document.currentScript;
  var base = script ? script.src.replace(/[^\/]*$/, "") : "assets/";
  var configUrl = new URL("../config/access.json", base).href;

  function allowed() {
    try { return sessionStorage.getItem(KEY) === "1"; } catch (e) { return false; }
  }

  async function sha256Hex(text) {
    var buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(function (b) {
      return b.toString(16).padStart(2, "0");
    }).join("");
  }

  async function unlock(code) {
    if (!(window.crypto && crypto.subtle)) {
      throw new Error("이 브라우저/주소(HTTPS 필요)에서는 확인할 수 없습니다.");
    }
    var res = await fetch(configUrl, { cache: "no-store" });
    if (!res.ok) throw new Error("설정 파일을 불러오지 못했습니다.");
    var cfg = await res.json();
    var digest = await sha256Hex(code.trim());
    var ok = (cfg.digests || []).indexOf(digest) !== -1;
    if (ok) {
      try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
      document.documentElement.classList.remove("locked");
      var g = document.getElementById("gate");
      if (g) g.remove();
    }
    return ok;
  }

  function buildGate() {
    var d = document.createElement("div");
    d.id = "gate";
    d.innerHTML =
      '<form class="gate-box" autocomplete="off">' +
      "<h1>초대받은 분을 위한 공간</h1>" +
      "<p>접속 코드를 입력해 주세요.</p>" +
      '<input type="password" name="code" placeholder="접속 코드" aria-label="접속 코드" required autofocus>' +
      '<button type="submit">입장</button>' +
      '<p class="gate-msg" role="alert"></p></form>';
    document.body.appendChild(d);
    var form = d.querySelector("form"), msg = d.querySelector(".gate-msg");
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      msg.textContent = "";
      try {
        var ok = await unlock(form.code.value);
        if (!ok) { msg.textContent = "접속 코드가 올바르지 않습니다."; form.code.select(); }
      } catch (err) { msg.textContent = err.message; }
    });
  }

  function initAuth() {
    if (allowed()) return;
    document.documentElement.classList.add("locked");
    if (document.body) buildGate();
    else document.addEventListener("DOMContentLoaded", buildGate);
  }

  window.unlock = unlock;
  window.initAuth = initAuth;
  initAuth();
})();
