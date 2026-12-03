/* 가족 도구: 대화 질문지 · 부모 돌봄 계획표. 입력은 localStorage(life-plan-family-v1)에만 저장됩니다. */
(function () {
  var root = document.getElementById("fm-topics"); if (!root) return;
  var KEY = "life-plan-family-v1", D = JSON.parse(document.getElementById("fm-data").textContent);
  var st; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { st = {}; }
  st.q = st.q || {}; st.par = st.par || [{}, {}]; st.done = st.done || {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var SS = [["", "선택"], ["same", "생각이 같다"], ["near", "조금 다르다"], ["far", "많이 다르다"], ["skip", "아직 이야기 못 함"]];
  var SL = { same: "생각이 같다", near: "조금 다르다", far: "많이 다르다", skip: "아직 이야기 못 함" };

  function buildTopics() {
    var h = "";
    D.topics.forEach(function (t) {
      h += '<details class="card topic fm-t"' + (st.open === t.id ? " open" : "") + ' data-t="' + t.id + '"><summary><b>' + esc(t.title) + '</b> <span class="note">' + esc(t.sub) + '</span> <span class="fm-badge" data-b="' + t.id + '"></span></summary><div class="fm-body">';
      t.qs.forEach(function (q, i) {
        var id = t.id + i, r = st.q[id] || {};
        h += '<div class="fm-q" data-q="' + id + '"><p class="fm-qt">' + esc(q) + '</p><div class="fm-cols"><label>나의 생각<textarea data-f="me" rows="2" maxlength="300">' + esc(r.me) + '</textarea></label>' +
          '<label>배우자의 생각<textarea data-f="sp" rows="2" maxlength="300">' + esc(r.sp) + '</textarea></label></div><label class="fm-st">비교 <select data-f="st">' +
          SS.map(function (o) { return '<option value="' + o[0] + '"' + (r.st === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></label></div>";
      });
      h += "</div></details>";
    });
    root.innerHTML = h;
  }
  root.addEventListener("input", function (e) { var q = e.target.closest(".fm-q"); if (!q) return; var id = q.getAttribute("data-q"), r = st.q[id] = st.q[id] || {}; r[e.target.getAttribute("data-f")] = e.target.value; save(); summary(); });
  root.addEventListener("change", function (e) { var q = e.target.closest(".fm-q"); if (q) { var id = q.getAttribute("data-q"), r = st.q[id] = st.q[id] || {}; r[e.target.getAttribute("data-f")] = e.target.value; save(); summary(); } });
  root.addEventListener("toggle", function (e) { if (e.target.open) { st.open = e.target.getAttribute("data-t"); save(); } }, true);

  function summary() {
    var cnt = { same: 0, near: 0, far: 0, skip: 0, none: 0 }, total = 0, far = [];
    D.topics.forEach(function (t) {
      var bad = 0, done = 0;
      t.qs.forEach(function (q, i) { var r = st.q[t.id + i] || {}; total++; var s = r.st || "none"; cnt[s]++; if (s !== "none") done++; if (s === "far") { far.push(q); bad++; } if (s === "skip") bad++; });
      var b = document.querySelector('[data-b="' + t.id + '"]'); if (b) b.textContent = done + "/" + t.qs.length + (bad ? " · 조율 필요 " + bad : "");
    });
    var el = document.getElementById("fm-sum");
    el.innerHTML = '<h3 style="margin-top:0">현재 상황</h3><p>전체 ' + total + '문항 중 <b>' + (total - cnt.none) + '</b>문항 비교 완료 · <span class="pos">같다 ' + cnt.same + '</span> · 조금 다르다 ' + cnt.near + ' · <span class="neg">많이 다르다 ' + cnt.far + '</span> · 아직 이야기 못 함 ' + cnt.skip + "</p>" +
      (far.length ? '<p class="fm-sub">먼저 함께 조율해 볼 질문</p><ul>' + far.map(function (q) { return "<li>" + esc(q) + "</li>"; }).join("") + "</ul>" : '<p class="note">"많이 다르다"로 표시한 질문이 여기에 모입니다.</p>');
  }

  var OPT = { live: ["", "함께 거주", "가까이(30분 이내)", "멀리 거주", "시설·요양원"], ltc: ["", "아직 알아보지 않음", "신청 예정", "신청함 (결과 대기)", "등급 있음"] };
  function buildParents() {
    var box = document.getElementById("fm-parents"), h = "";
    st.par.forEach(function (p, i) {
      function sel(k, arr) { return '<select data-p="' + i + '" data-k="' + k + '">' + arr.map(function (o) { return '<option value="' + o + '"' + ((p[k] || "") === o ? " selected" : "") + ">" + (o || "선택") + "</option>"; }).join("") + "</select>"; }
      function ta(k, l, ph) { return '<label class="fm-l">' + l + '<textarea data-p="' + i + '" data-k="' + k + '" rows="2" maxlength="300" placeholder="' + ph + '">' + esc(p[k]) + "</textarea></label>"; }
      h += '<div class="card fm-p"><h3 style="margin-top:0">' + (i + 1) + '. <input type="text" data-p="' + i + '" data-k="name" maxlength="20" placeholder="호칭 (예: 아버지)" value="' + esc(p.name) + '" aria-label="부모님 ' + (i + 1) + ' 호칭"></h3>' +
        '<div class="fm-g2"><label class="fm-l">나이<input type="number" data-p="' + i + '" data-k="age" min="40" max="120" value="' + esc(p.age) + '"></label><label class="fm-l">월 지원비(만원)<input type="number" data-p="' + i + '" data-k="money" min="0" max="5000" step="5" value="' + esc(p.money) + '"></label>' +
        '<label class="fm-l">거주 형태' + sel("live", OPT.live) + '</label><label class="fm-l">장기요양' + sel("ltc", OPT.ltc) + "</label></div>" +
        ta("health", "건강·돌봄 상태", "지병, 복용약, 도움이 필요한 부분") + ta("who", "주 돌봄 담당과 가족 역할 분담", "누가 무엇을 맡는가") + ta("emer", "비상 연락·이용 병원", "연락처는 개인정보이니 필요한 만큼만") + ta("next", "다음 할 일", "") + "</div>";
    });
    box.innerHTML = h + '<p class="note" id="fm-money" style="grid-column:1/-1"></p>';
    money();
    var c = ""; D.care.forEach(function (x) { c += '<label class="ck-item"><input type="checkbox" data-c="' + x.id + '"' + (st.done[x.id] ? " checked" : "") + "> " + esc(x.text) + "</label>"; });
    var n = D.care.filter(function (x) { return st.done[x.id]; }).length;
    document.getElementById("fm-care").innerHTML = "<h3 style=\"margin-top:0\">돌봄 준비 체크리스트 <small class=\"note\">" + n + "/" + D.care.length + " 완료</small></h3>" + c;
  }
  function money() { var s = st.par.reduce(function (t, p) { return t + (parseFloat(p.money) || 0); }, 0), el = document.getElementById("fm-money"); if (el) el.textContent = s ? "부모님 지원비 합계: 월 " + s.toLocaleString("ko-KR") + "만원 (연 " + (s * 12).toLocaleString("ko-KR") + "만원)" : ""; }
  document.getElementById("fm-parents").addEventListener("input", function (e) { var i = e.target.getAttribute("data-p"); if (i == null) return; st.par[+i][e.target.getAttribute("data-k")] = e.target.value; save(); money(); });
  document.getElementById("fm-parents").addEventListener("change", function (e) { var i = e.target.getAttribute("data-p"); if (i == null || e.target.tagName !== "SELECT") return; st.par[+i][e.target.getAttribute("data-k")] = e.target.value; save(); });
  document.getElementById("fm-care").addEventListener("change", function (e) { var id = e.target.getAttribute("data-c"); if (!id) return; if (e.target.checked) st.done[id] = 1; else delete st.done[id]; save(); buildParents(); });

  document.getElementById("fm-print").addEventListener("click", function () { document.querySelectorAll("details.fm-t").forEach(function (d) { d.open = true; }); window.print(); });
  document.getElementById("fm-reset").addEventListener("click", function () { if (!confirm("가족 도구에 입력한 내용을 모두 지울까요?")) return; try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); });
  buildTopics(); summary(); buildParents();
})();
