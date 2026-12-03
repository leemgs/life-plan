/* 내 데이터 백업·복구. "life-plan-" 접두어의 localStorage 항목을 JSON 파일로 내보내고 불러옵니다. 서버 전송 없음. */
(function () {
  var list = document.getElementById("bk-list"); if (!list) return;
  var PREFIX = "life-plan-", VERSION = 1, MAX_KEYS = 60, MAX_BYTES = 3 * 1024 * 1024;
  var LABELS = {
    "life-plan-check-v1": "자가진단 (점수 · 목표 · 실천 계획 · 기록)", "life-plan-checklist-v1": "퇴직 전 체크리스트",
    "life-plan-fcalc-v1": "재무 계산기 입력값", "life-plan-fsummary-v1": "재무 계산기 결과 요약",
    "life-plan-jobs-saved-v1": "관심 채용 공고", "life-plan-jobs-filter-v1": "채용 공고 필터 설정",
    "life-plan-jobs-seen-v1": "채용 공고 확인 기록", "life-plan-plan-v1": "생애설계서 (이름 · 다짐)",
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

  document.getElementById("bk-export").addEventListener("click", function () {
    var d = mine(), items = {}; Object.keys(d).forEach(function (k) { items[k] = d[k]; });
    var txt = JSON.stringify({ app: "life-plan", version: VERSION, exportedAt: new Date().toISOString(), items: items }, null, 1);
    var a = document.createElement("a"), url = URL.createObjectURL(new Blob([txt], { type: "application/json" }));
    a.href = url; a.download = "life-plan-backup-" + stamp() + ".json"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    try { localStorage.setItem("life-plan-lastbackup", new Date().toISOString()); } catch (e) {}
  });

  var prev = document.getElementById("bk-preview"), pending = null;
  function validate(txt) {
    if (txt.length > MAX_BYTES) throw new Error("파일이 너무 큽니다.");
    var j = JSON.parse(txt);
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
  document.getElementById("bk-file").addEventListener("change", function (e) {
    pending = null; prev.innerHTML = ""; var f = e.target.files && e.target.files[0]; if (!f) return;
    if (f.size > MAX_BYTES) { prev.innerHTML = '<p class="neg">파일이 너무 큽니다.</p>'; return; }
    var r = new FileReader();
    r.onload = function () {
      try {
        pending = validate(String(r.result)); var cur = mine();
        prev.innerHTML = "<p>백업 시각: <b>" + esc(pending.at ? new Date(pending.at).toLocaleString("ko-KR") : "알 수 없음") + "</b></p><ul class=\"bk\">" +
          Object.keys(pending.items).sort().map(function (k) { return "<li><b>" + esc(label(k)) + "</b> " + (cur[k] != null ? '<span class="note">· 현재 내용을 덮어씀</span>' : '<span class="note">· 새로 추가</span>') + "</li>"; }).join("") + "</ul>" +
          (pending.skipped ? '<p class="note">형식이 맞지 않는 ' + pending.skipped + "개 항목은 제외됩니다.</p>" : "") +
          '<p><button type="button" id="bk-apply" class="btn primary">이 내용으로 복구하기</button></p>';
        document.getElementById("bk-apply").addEventListener("click", function () {
          if (!confirm("현재 저장된 같은 항목을 덮어씁니다. 복구할까요?")) return;
          try { Object.keys(pending.items).forEach(function (k) { localStorage.setItem(k, pending.items[k]); }); } catch (err) { prev.innerHTML = '<p class="neg">저장 공간 오류로 복구하지 못했습니다.</p>'; return; }
          prev.innerHTML = '<p class="pos"><b>복구했습니다.</b> 각 메뉴에서 내용을 확인하세요.</p>'; pending = null; show();
        });
      } catch (err) { prev.innerHTML = '<p class="neg">' + esc(err.message || "읽을 수 없는 파일입니다.") + "</p>"; }
    };
    r.readAsText(f);
  });
  document.getElementById("bk-clear").addEventListener("click", function () {
    if (!confirm("이 브라우저에 저장된 포털 데이터를 모두 삭제할까요? 되돌릴 수 없습니다. (백업을 먼저 받아 두세요)")) return;
    Object.keys(mine()).forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} }); show();
  });
  show();
})();
