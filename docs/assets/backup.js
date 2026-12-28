/* 내 데이터 백업·복구. "life-plan-" 접두어의 localStorage 항목을 JSON 파일로 내보내고 불러옵니다. 서버 전송 없음. */
(function () {
  var list = document.getElementById("bk-list"); if (!list) return;
  var PREFIX = "life-plan-", VERSION = 1, MAX_KEYS = 60, MAX_BYTES = 3 * 1024 * 1024;
  var LABELS = {
    "life-plan-check-v1": "자가진단 (점수 · 목표 · 실천 계획 · 기록)", "life-plan-checklist-v1": "퇴직 전 체크리스트",
    "life-plan-fcalc-v1": "재무 계산기 입력값", "life-plan-fsummary-v1": "재무 계산기 결과 요약",
    "life-plan-jobs-saved-v1": "관심 채용 공고", "life-plan-jobs-filter-v1": "채용 공고 필터 설정",
    "life-plan-board-v1": "지원 현황 보드", "life-plan-jobs-seen-v1": "채용 공고 확인 기록", "life-plan-plan-v1": "생애설계서 (이름 · 다짐)",
    "life-plan-pension-v1": "연금 수령 시기 비교 입력값", "life-plan-budget-v1": "월 지출 예산표",
    "life-plan-profile-v1": "내 정보 (퇴직 예정일 · 가족 · 관심 영역)", "life-plan-health-v1": "건강검진 기록",
    "life-plan-family-v1": "가족 대화 질문지 · 돌봄 계획", "life-plan-network-v1": "인간관계 지도", "life-plan-leisure-v1": "여가 취향 테스트", "life-plan-ui-v1": "화면 설정 (글자 크기 · 고대비)"
  };
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function mine() {
    var o = {}; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(PREFIX) === 0 && k !== "life-plan-lastbackup") o[k] = localStorage.getItem(k); } } catch (e) {}
    return o;
  }
  function label(k) { return LABELS[k] || k; }
  function kb(s) { return (new Blob([s]).size / 1024).toFixed(1) + " KB"; }
  function show() {
    var d = mine(), ks = Object.keys(d).sort();
    list.innerHTML = ks.length ? '<ul class="bk">' + ks.map(function (k) { return "<li><b>" + esc(label(k)) + "</b> <span class=\"note\">" + kb(d[k]) + "</span></li>"; }).join("") + "</ul>"
      : '<p class="note">저장된 항목이 없습니다.</p>';
    document.getElementById("bk-export").disabled = !ks.length; document.getElementById("bk-clear").disabled = !ks.length;
  }
  function stamp() { var t = new Date(), z = function (n) { return (n < 10 ? "0" : "") + n; }; return t.getFullYear() + z(t.getMonth() + 1) + z(t.getDate()); }

  var enc = new TextEncoder(), dec = new TextDecoder(), ITER = 250000;
  function b64(buf) { var u = new Uint8Array(buf), s = ""; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
  function unb64(t) { var s = atob(t), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function key(pw, salt, iter) {
    return crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveKey"]).then(function (m) {
      return crypto.subtle.deriveKey({ name: "PBKDF2", salt: salt, iterations: iter, hash: "SHA-256" }, m, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    });
  }
  function encrypt(txt, pw) {
    var salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    return key(pw, salt, ITER).then(function (k) { return crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, k, enc.encode(txt)); }).then(function (ct) {
      return JSON.stringify({ app: "life-plan", version: VERSION, encrypted: true, kdf: "PBKDF2-SHA256", iterations: ITER, cipher: "AES-GCM-256", salt: b64(salt), iv: b64(iv), data: b64(ct), exportedAt: new Date().toISOString() });
    });
  }
  function decrypt(j, pw) {
    return key(pw, unb64(j.salt), j.iterations).then(function (k) { return crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(j.iv) }, k, unb64(j.data)); }).then(function (pt) { return dec.decode(pt); });
  }
  var msg = document.getElementById("bk-msg");
  function download(txt, enc2) {
    var a = document.createElement("a"), url = URL.createObjectURL(new Blob([txt], { type: "application/json" }));
    a.href = url; a.download = "life-plan-backup-" + stamp() + (enc2 ? "-enc" : "") + ".json"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    try { localStorage.setItem("life-plan-lastbackup", new Date().toISOString()); } catch (e) {}
  }
  document.getElementById("bk-export").addEventListener("click", function () {
    var d = mine(), items = {}; Object.keys(d).forEach(function (k) { items[k] = d[k]; });
    var pw = document.getElementById("bk-pw").value, pw2 = document.getElementById("bk-pw2").value; msg.className = "note"; msg.textContent = "";
    var plain = JSON.stringify({ app: "life-plan", version: VERSION, exportedAt: new Date().toISOString(), items: items }, null, 1);
    if (!pw) { download(plain, false); msg.textContent = "평문 백업 파일을 내려받았습니다."; return; }
    if (pw.length < 8) { msg.className = "neg"; msg.textContent = "비밀번호는 8자 이상이어야 합니다."; return; }
    if (pw !== pw2) { msg.className = "neg"; msg.textContent = "비밀번호 확인이 일치하지 않습니다."; return; }
    if (!window.crypto || !crypto.subtle) { msg.className = "neg"; msg.textContent = "이 브라우저(또는 비보안 주소)는 암호화를 지원하지 않습니다."; return; }
    msg.textContent = "암호화 중…";
    encrypt(plain, pw).then(function (t) { download(t, true); msg.className = "pos"; msg.textContent = "암호화된 백업 파일을 내려받았습니다. 비밀번호를 꼭 기억해 두세요."; document.getElementById("bk-pw").value = ""; document.getElementById("bk-pw2").value = ""; })
      .catch(function () { msg.className = "neg"; msg.textContent = "암호화에 실패했습니다."; });
  });

  var prev = document.getElementById("bk-preview"), pending = null, selection = 0;
  function validate(txt) {
    if (txt.length > MAX_BYTES) throw new Error("파일이 너무 큽니다.");
    return validateObj(JSON.parse(txt));
  }
  function validateObj(j) {
    if (!j || j.app !== "life-plan" || typeof j.items !== "object" || j.items === null || Array.isArray(j.items)) throw new Error("이 포털의 백업 파일이 아닙니다.");
    if (typeof j.version !== "number" || j.version > VERSION) throw new Error("더 새로운 버전의 백업 파일입니다.");
    var ks = Object.keys(j.items); if (ks.length > MAX_KEYS) throw new Error("항목이 너무 많습니다.");
    var ok = {};
    ks.forEach(function (k) { // 접두어 · 문자열 · 올바른 JSON인 항목만 허용
      var v = j.items[k]; if (k.indexOf(PREFIX) !== 0 || typeof v !== "string") return;
      if (k !== "life-plan-lastbackup") { try { JSON.parse(v); } catch (e) { return; } }
      ok[k] = v;
    });
    if (!Object.keys(ok).length) throw new Error("복구할 항목이 없습니다.");
    return { items: ok, at: j.exportedAt, skipped: ks.length - Object.keys(ok).length };
  }
  function showPreview(p) {
    pending = p; var cur = mine();
    prev.innerHTML = "<p>백업 시각: <b>" + esc(pending.at ? new Date(pending.at).toLocaleString("ko-KR") : "알 수 없음") + "</b></p><ul class=\"bk\">" +
      Object.keys(pending.items).sort().map(function (k) { return "<li><b>" + esc(label(k)) + "</b> " + (cur[k] != null ? '<span class="note">· 현재 내용을 덮어씀</span>' : '<span class="note">· 새로 추가</span>') + "</li>"; }).join("") + "</ul>" +
      (pending.skipped ? '<p class="note">형식이 맞지 않는 ' + pending.skipped + "개 항목은 제외됩니다.</p>" : "") +
      '<p><button type="button" id="bk-apply" class="btn primary">이 내용으로 복구하기</button></p>';
    document.getElementById("bk-apply").addEventListener("click", function () {
      if (!confirm("현재 저장된 같은 항목을 덮어씁니다. 복구할까요?")) return;
      var keys = Object.keys(pending.items), before = {}, written = [];
      try {
        keys.forEach(function (k) { before[k] = localStorage.getItem(k); });
        keys.forEach(function (k) { localStorage.setItem(k, pending.items[k]); written.push(k); });
      } catch (err) {
        // Remove new values first to free space before restoring the original values.
        var rolledBack = true;
        written.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { rolledBack = false; } });
        written.forEach(function (k) {
          if (before[k] !== null) { try { localStorage.setItem(k, before[k]); } catch (e) { rolledBack = false; } }
        });
        pending = null;
        prev.innerHTML = rolledBack
          ? '<p class="neg">저장 공간 오류로 복구하지 못했습니다. 기존 내용을 유지했습니다.</p>'
          : '<p class="neg">복구 중 오류가 발생했고 일부 항목을 되돌리지 못했습니다. 기존 데이터를 확인하세요.</p>';
        show(); return;
      }
      prev.innerHTML = '<p class="pos"><b>복구했습니다.</b> 각 메뉴에서 내용을 확인하세요.</p>'; pending = null; show();
    });
  }
  document.getElementById("bk-file").addEventListener("change", function (e) {
    var current = ++selection; pending = null; prev.innerHTML = ""; var f = e.target.files && e.target.files[0]; if (!f) return;
    if (f.size > MAX_BYTES) { prev.innerHTML = '<p class="neg">파일이 너무 큽니다.</p>'; return; }
    var r = new FileReader();
    r.onload = function () {
      if (current !== selection) return;
      var txt = String(r.result), j; try { j = JSON.parse(txt); } catch (err) { prev.innerHTML = '<p class="neg">읽을 수 없는 파일입니다.</p>'; return; }
      if (j && j.app === "life-plan" && j.encrypted === true) {
        if (typeof j.salt !== "string" || typeof j.iv !== "string" || typeof j.data !== "string" || !(j.iterations >= 1000 && j.iterations <= 2000000)) { prev.innerHTML = '<p class="neg">암호화 파일 형식이 올바르지 않습니다.</p>'; return; }
        prev.innerHTML = '<p>🔒 암호화된 백업 파일입니다. 비밀번호를 입력하세요.</p><p><input type="password" id="bk-dpw" class="bkin" autocomplete="off" aria-label="복호화 비밀번호"> <button type="button" id="bk-dec" class="btn primary">열기</button></p><p id="bk-dmsg" class="neg" aria-live="polite"></p>';
        document.getElementById("bk-dec").addEventListener("click", function () {
          var m = document.getElementById("bk-dmsg"), password = document.getElementById("bk-dpw").value; m.textContent = "";
          Promise.resolve().then(function () { return decrypt(j, password); }).then(function (pt) { if (current !== selection) return; if (pt.length > MAX_BYTES) throw new Error("big"); showPreview(validate(pt)); })
            .catch(function () { if (current === selection) m.textContent = "비밀번호가 맞지 않거나 파일이 손상되었습니다."; });
        });
        return;
      }
      try { showPreview(validateObj(j)); } catch (err) { prev.innerHTML = '<p class="neg">' + esc(err.message || "읽을 수 없는 파일입니다.") + "</p>"; }
    };
    r.onerror = function () { if (current === selection) prev.innerHTML = '<p class="neg">읽을 수 없는 파일입니다.</p>'; };
    r.readAsText(f);
  });
  document.getElementById("bk-clear").addEventListener("click", function () {
    if (!confirm("이 브라우저에 저장된 포털 데이터를 모두 삭제할까요? 되돌릴 수 없습니다. (백업을 먼저 받아 두세요)")) return;
    Object.keys(mine()).forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} }); show();
  });
  show();
})();
