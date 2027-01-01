/* life-plan 시각화 레이어: 페이지별 한눈에 보기 대시보드 + 표 자동 막대그래프 + 출처 패널.
   모든 수치는 각 페이지 본문·README에 이미 실린 확인값만 사용하고 출처를 캡션에 표기한다. */
(function(){
"use strict";
var page=(location.pathname.split("/").pop()||"index.html").replace(".html","");
function el(html){var d=document.createElement("section");d.className="viz";d.innerHTML=html;return d;}
function src(t){return '<p class="viz-src"><b>출처·근거</b> · '+t+' 신청·결정 전 각 기관 최신 공고를 확인하세요.</p>';}
function flow(steps){return '<div class="viz-flow">'+steps.map(function(s,i){
  return (i?'<div class="viz-arrow" aria-hidden="true">→</div>':'')+
  '<div class="viz-step'+(s[2]?' hot':'')+'"><b>'+s[0]+'</b><span>'+s[1]+'</span></div>';}).join("")+"</div>";}
function bars(rows,max){max=max||Math.max.apply(null,rows.map(function(r){return r[1];}));
  return '<div class="viz-bars">'+rows.map(function(r){
  return '<div class="viz-bar"><span>'+r[0]+'</span><div class="viz-track"><div class="viz-fill'+(r[3]?' warn':'')+
  '" style="width:'+Math.max(2,r[1]/max*100)+'%"></div></div><span class="viz-val">'+r[2]+'</span></div>';}).join("")+"</div>";}
function tl(years){return '<div class="viz-tl">'+years.map(function(y){
  return '<div class="yr'+(y[2]?' hot':'')+'"><b>'+y[0]+'</b>'+y[1]+'</div>';}).join("")+"</div>";}
function kpis(items){return '<div class="viz-grid">'+items.map(function(k){
  return '<div class="viz-kpi"><div class="n">'+k[0]+'</div><div class="l">'+k[1]+'</div></div>';}).join("")+"</div>";}

var D={
"index":function(){return "<h2>🧭 한눈에 보기 — 56세 희망퇴직 5개년 대시보드</h2>"+
 '<p class="viz-sub">1975년생 · 2031년 만 56세 희망퇴직 · 준비 2027~2031</p>'+
 kpis([["3트랙","① 산학협력교수 ② 나무의사 ③ 소방자격"],["6영역","일·건강·재무·가족·관계·여가"],["9년","56세 퇴직→국민연금 65세 공백"],["36개월","건강보험 임의계속가입 최대"]])+
 "<h3>핵심 3트랙 순서도</h3>"+flow([["① 산학협력교수","실적표→공고→임용"],["② 나무의사","41학점→산업기사→150h→2029 합격"],["③ 소방자격","퇴직 6~12개월 전 1급 강습",1],["2031 희망퇴직","현장직 착수",1]])+
 "<h3>연차 타임라인</h3>"+tl([["2027","기초 점검·연금 조회·학점은행"],["2028","양성교육 150h·IRP 점검"],["2029","나무의사 합격 목표"],["2030","희망퇴직 조건·소방 강습"],["2031","퇴직 실행·IRP·건강보험",1]])+
 src("홈 본문 5개년 로드맵 표, 국민연금 수급연령(1975년생 정상 65세·조기 60세), 국민건강보험공단 임의계속가입 안내 기준.");},
"work-tree":function(){return "<h2>🌳 한눈에 보기 — 나무의사 경로·합격률·비용</h2>"+
 flow([["학점은행제","관련 전공 41학점"],["식물보호산업기사","2027년 3회"],["양성교육","150시간·2028 주말반"],["1차·2차 시험","2029년"],["최종 합격","2029.9 목표",1]])+
 "<h3>합격률 비교 (%)</h3>"+bars([["나무의사 1차 (2026 제12회)",22.01,"22.01%",1],["나무의사 2차 (2026 제12회)",23.02,"23.02%",1],
 ["식물보호산업기사 필기 (Q-Net 2021~25)",53.5,"53.5%"],["산림산업기사 필기",38.2,"38.2%"],["조경산업기사 필기",19.3,"19.3%"]],100)+
 "<h3>비용 구간 (만 원)</h3>"+bars([["최소화 전략",139,"약 131~139"],["일반 경로 상한",530,"260~530"]])+
 src("산림보호법 시행령 별표 1, 수목진료전문가 공개 통계(2026 제12회 1차 562/2,553·2차 163/708), Q-Net 종목별 검정현황 2021~2025, 본문 비용표.");},
"work-fire":function(){return "<h2>🚒 한눈에 보기 — 소방자격 2갈래</h2>"+
 flow([["소방안전관리자 1급","강습 10일·80시간"],["시험","퇴직 6~12개월 전"],["선임·실무교육","2년마다 55,000원"],["소방설비기사(선택)","전기/기계 확장",1]])+
 kpis([["약 36%","1급 합격률(본문 기준)"],["49~53만 원","강습·시험 비용"],["연 3회","소방설비기사 Q-Net"],["무관","학력·경력 요건(1급)"]])+
 src("본문 소방자격 비교표·공식 링크(한국소방안전원·Q-Net) 기준. 일정·비용은 매년 변동.");},
"work-future":function(){return "<h2>🧭 한눈에 보기 — 인생 2막 3트랙 시너지</h2>"+
 flow([["① 산학협력교수","지식·네트워크"],["② 나무의사","현장·법정자격"],["③ 소방자격","안전·점검 보험"],["공통 보호요인","비정형 현장·물리적 숙련·책임 판단",1]])+
 src("본문 8종 팩트체크 교차 분석과 3트랙 로드맵 기준. 직종 전망은 참고용이며 보장 아님.");},
"finance":function(){return "<h2>💰 한눈에 보기 — 재무 3대 관문</h2>"+
 flow([["국민연금 공백","56→65세 9년"],["희망퇴직금","직접 수령 vs IRP 이전"],["건강보험","피부양자→지역/임의계속"],["현금흐름표","퇴직 후 12개월",1]])+
 "<h3>연금 공백 타임라인</h3>"+tl([["56세","희망퇴직",1],["60세","조기 수령 최초(감액)"],["65세","정상 수급 개시"]])+
 src("국민연금공단 수급연령(1975년생 정상 65세), 본문 재무 3대 관문·연금 비교 페이지 기준.");},
"finance-pension":function(){return "<h2>📊 수령 시기 비교 — 공백 구간</h2>"+
 bars([["조기 수령까지 공백 (56→60세)",4,"4년"],["정상 수령까지 공백 (56→65세)",9,"9년",1]])+
 src("1975년생 정상 65세·조기 최초 60세(감액) 기준 본문 표. 예상액은 국민연금공단 조회값으로 확인.");},
"health":function(){return "<h2>🩺 한눈에 보기 — 건강 루틴 순서도</h2>"+
 flow([["정기검진","검진 기록기 연동"],["운동·식습관·수면","주 단위 루틴"],["마음 건강","스트레스 관리"],["배우자 공동 루틴","함께 실천",1]])+
 src("본문 건강 주제 14선·참고 기관 기준. 진단·치료를 대신하지 않음.");},
"family":function(){return "<h2>👪 한눈에 보기 — 가족 대화 순서도</h2>"+
 flow([["되돌아보기","가족의 의미"],["대화·조율","배우자 질문지"],["부모 돌봄","계획표"],["실천 계획","가족 공동",1]])+
 src("본문 가족 도구(대화 질문지·돌봄 계획표) 기준.");},
"relationship":function(){return "<h2>🤝 한눈에 보기 — 인간관계 동심원</h2>"+
 '<div class="viz-rings"><div class="r1">새로 만들 관계</div><div class="r2">이어갈 관계</div><div class="r3">가까운 사람</div></div>'+
 src("본문 인간관계 지도 도구 기준. 배치는 본인 입력값으로 조정.");},
"leisure":function(){return "<h2>🌿 한눈에 보기 — 여가 설계 순서도</h2>"+
 flow([["취향 테스트","10문항"],["활동 추천","성향 프로필"],["지역 검색","관심 활동 저장"],["학습·봉사 연결","사회참여",1]])+
 src("본문 여가 취향 테스트 기준.");},
"checklist":function(){return "<h2>✅ 한눈에 보기 — 5개년 체크리스트 4단계</h2>"+
 flow([["기초 점검","2027"],["자격·교육","2028"],["현금흐름·수령","2029"],["퇴직 실행","2030~2031",1]])+
 kpis([["34항목","체크리스트 전체"],["4단계","시기별 구분"],["6영역","영역 필터"]])+
 src("본문 체크리스트 데이터(4단계·34항목) 기준. 체크 상태는 브라우저에만 저장.");},
"check":function(){return "<h2>🧪 한눈에 보기 — 자가진단 구조</h2>"+
 kpis([["30문항","6영역×5문항"],["1~5점","문항 척도"],["레이더 차트","이전 기록 비교"]])+
 src("본문 자가진단 설계 기준. 결과는 브라우저 localStorage에만 저장.");}
};
function generic(){return "<h2>📌 한눈에 보기</h2>"+flow([["읽기","핵심 표·카드 확인"],["비교","수치·요건 대조"],["실행","체크리스트·도구 연동",1]])+
 src("이 페이지 본문의 표·공식 링크 기준.");}

/* 표 자동 막대그래프: % 수치가 3개 이상인 표 뒤에 상위 6개 막대 추가 */
function autoCharts(){
  var made=0;
  document.querySelectorAll("table").forEach(function(t){
    if(made>=3)return;
    var rows=[];
    t.querySelectorAll("tr").forEach(function(tr){
      var cells=[].map.call(tr.querySelectorAll("th,td"),function(c){return c.textContent.trim();});
      var pct=cells.join(" ").match(/(\d+(?:\.\d+)?)\s*%/);
      if(pct&&cells[0])rows.push([cells[0].slice(0,28),parseFloat(pct[1]),pct[1]+"%"]);
    });
    if(rows.length>=3){made++;
      var fig=el("<h3>📊 표 수치 막대그래프 (자동 생성)</h3>"+bars(rows.slice(0,6),100)+
        src("바로 위 표의 % 수치를 그대로 시각화. 원수치·기준은 표와 본문 출처를 따름."));
      t.parentNode.insertBefore(fig,t.nextSibling);}
  });
}
/* 출처 패널: 페이지 내 외부 링크 도메인 목록 */
function sourcePanel(){
  var hosts={};
  document.querySelectorAll('a[href^="http"]').forEach(function(a){
    try{hosts[new URL(a.href).hostname]=a.href;}catch(e){}});
  var keys=Object.keys(hosts); if(!keys.length)return;
  var main=document.querySelector("main"); if(!main)return;
  main.appendChild(el("<h2>🔎 이 페이지 출처·근거 링크</h2><p class='viz-sub'>본문 수치는 아래 기관·공식 자료를 근거로 하며, 최신 공고가 우선합니다.</p>"+
    '<div class="viz-grid">'+keys.slice(0,12).map(function(h){
      return '<div class="viz-kpi"><div class="l"><a href="'+hosts[h]+'" target="_blank" rel="noopener">'+h+"</a></div></div>";}).join("")+"</div>"));
}
document.addEventListener("DOMContentLoaded",function(){
  var main=document.querySelector("main"); if(!main)return;
  var dash=el((D[page]||generic)());
  var h1=main.querySelector("h1");
  if(h1&&h1.nextSibling)main.insertBefore(dash,h1.nextSibling);else main.prepend(dash);
  autoCharts(); sourcePanel();
});
})();
