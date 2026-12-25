/* Simple access-code gate for a static site.
 * NOT a security boundary: digests are public and the check runs client-side.
 *
 * 허용 상태는 일치한 SHA-256 digest 를 localStorage 의 공통 키(leemgs_pages_access_v1)에
 * 저장합니다. leemgs.github.io 의 다른 프로젝트 사이트와 같은 origin 을 쓰므로 한 번
 * 입력하면 브라우저를 닫았다 열거나 다른 프로젝트로 옮겨도 다시 입력하지 않아도 됩니다.
 * access.json 의 digest 목록에서 해당 digest 가 빠지면(코드 교체·폐기) 허용은 자동 무효화됩니다. */
/* 화면 설정(글자 크기 · 고대비)을 깜빡임 없이 먼저 적용 */
try { var u0 = JSON.parse(localStorage.getItem("life-plan-ui-v1") || "{}"); if (u0.fs === "l" || u0.fs === "xl") document.documentElement.setAttribute("data-fs", u0.fs); if (u0.hc) document.documentElement.setAttribute("data-hc", "1"); } catch (e) {}
(function () {
  var KEY = "life-plan-access";                  // 레거시(같은 탭 유지용)
  var SHARED_KEY = "leemgs_pages_access_v1";     // leemgs.github.io 공통 허용 키(localStorage)
  var script = document.currentScript;
  var base = script ? script.src.replace(/[^\/]*$/, "") : "assets/";
  var configUrl = new URL("../config/access.json", base).href;
  var digests = null;

  /* localStorage 공통 키 → 막힌 환경은 sessionStorage 공통 키로 폴백 */
  function readShared() {
    try { var v = localStorage.getItem(SHARED_KEY); if (v) return String(v).toLowerCase(); } catch (e) {}
    try { var s = sessionStorage.getItem(SHARED_KEY); if (s) return String(s).toLowerCase(); } catch (e) {}
    return "";
  }
  function writeShared(digest) {
    var d = String(digest || "").toLowerCase();
    try { localStorage.setItem(SHARED_KEY, d); } catch (e) {}
    try { sessionStorage.setItem(SHARED_KEY, d); } catch (e) {}
  }

  function allowed() {
    var saved = readShared();
    return !!digests && !!saved && digests.indexOf(saved) !== -1;
  }

  async function sha256Hex(text) {
    var buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(function (b) {
      return b.toString(16).padStart(2, "0");
    }).join("");
  }

  async function loadDigests() {
    if (digests) return digests;
    var res = await fetch(configUrl, { cache: "no-store" });
    if (!res.ok) throw new Error("설정 파일을 불러오지 못했습니다.");
    var cfg = await res.json();
    var list = cfg.digests || (cfg.digest ? [cfg.digest] : []);
    digests = list.map(function (d) { return String(d).toLowerCase(); });
    return digests;
  }

  async function unlock(code) {
    if (!(window.crypto && crypto.subtle)) {
      throw new Error("이 브라우저/주소(HTTPS 필요)에서는 확인할 수 없습니다.");
    }
    var list = await loadDigests();
    var digest = await sha256Hex(code.trim());
    var ok = list.indexOf(digest) !== -1;
    if (ok) {
      writeShared(digest);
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

  function showGate() {
    if (document.getElementById("gate")) return;
    if (document.body) buildGate();
    else document.addEventListener("DOMContentLoaded", buildGate);
  }

  function initAuth() {
    document.documentElement.classList.add("locked");
    loadDigests().then(function () {
      if (allowed()) {
        document.documentElement.classList.remove("locked");
        var g = document.getElementById("gate");
        if (g) g.remove();
        return;
      }
      showGate();
    }).catch(showGate);
  }

  window.unlock = unlock;
  window.initAuth = initAuth;
  initAuth();
})();
