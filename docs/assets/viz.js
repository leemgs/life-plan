/* life-plan 시각화 레이어: 페이지별 한눈에 보기 대시보드 + 표 자동 막대그래프 + 출처 패널.
   모든 수치는 각 페이지 본문·README에 이미 실린 확인값만 사용하고 출처를 캡션에 표기한다. */
(function(){
"use strict";
var page=(location.pathname.split("/").pop()||"index.html").replace(".html","");
function el(html){var d=document.createElement("section");d.className="viz";d.innerHTML=html;return d;}
function src(t){return '<p class="viz-src"><b>출처·근거</b> · '+t+'</p>';}
function flow(steps){return '<div class="viz-flow">'+steps.map(function(s,i){
  return (i?'<div class="viz-arrow" aria-hidden="true">→</div>':'')+
  '<div class="viz-step'+(s[2]?' hot':'')+'"><b>'+s[0]+'</b><span>'+s[1]+'</span></div>';}).join("")+"</div>";}
function bars(rows,max){max=max||Math.max.apply(null,rows.map(function(r){return r[1];}));
  return '<div class="viz-bars">'+rows.map(function(r){
  return '<div class="viz-bar"><span>'+r[0]+'</span><div class="viz-track"><div class="viz-fill'+(r[3]?' warn':'')+
  '" style="width:'+Math.min(100,Math.max(0,max?r[1]/max*100:0))+'%"></div></div><span class="viz-val">'+r[2]+'</span></div>';}).join("")+"</div>";}
function tl(years){return '<div class="viz-tl">'+years.map(function(y){
  return '<div class="yr'+(y[2]?' hot':'')+'"><b>'+y[0]+'</b>'+y[1]+'</div>';}).join("")+"</div>";}
function kpis(items){return '<div class="viz-grid">'+items.map(function(k){
  return '<div class="viz-kpi"><div class="n">'+k[0]+'</div><div class="l">'+k[1]+'</div></div>';}).join("")+"</div>";}

var D={
"index":function(){return "<h2>🧭 한눈에 보기 — 56세 희망퇴직 5개년 대시보드</h2>"+
 '<p class="viz-sub">1975년생 · 2031년 만 56세 희망퇴직 · 준비 2027~2031</p>'+
 kpis([["3트랙","① 산학협력교수 ② 나무의사 ③ 소방자격"],["6영역","일·건강·재무·가족·관계·여가"],["9년","56세 퇴직→국민연금 65세 공백"],["36개월","건강보험 임의계속가입 최대"]])+
 "<h3>핵심 3트랙 (병행 준비)</h3>"+kpis([["① 산학협력교수","실적표→공고→임용"],["② 나무의사","응시자격 확인→산업기사→150h→2029 목표"],["③ 소방자격","퇴직 6~12개월 전 1급 강습",1],["2031 희망퇴직","실행 시점은 개인 계획에 따름"]])+
 "<h3>연차 타임라인</h3>"+tl([["2027","기초 점검·연금 조회·응시자격 확인"],["2028","양성교육 150h·IRP 점검"],["2029","나무의사 합격 목표"],["2030","희망퇴직 조건·소방 강습"],["2031","퇴직 실행·IRP·건강보험",1]])+
 src("홈 본문 5개년 로드맵 표, 국민연금 수급연령(1975년생 정상 65세·조기 60세), 국민건강보험공단 임의계속가입 안내 기준.");},
"work-tree":function(){return "<h2>🌳 한눈에 보기 — 나무의사 경로·합격률·비용</h2>"+
 '<p class="viz-sub">먼저 응시자격 개별 심사 · 아래는 계획 경로(확정 응시·합격 일정 아님)</p>'+
 '<div class="viz-decision"><div class="viz-step hot"><b>① Q-Net 응시자격 확인</b><span>현재 학력·자격·경력 등으로 가능 여부를 먼저 확인</span></div><div class="viz-arrow" aria-hidden="true">↓</div>'+
 '<div class="viz-grid"><div class="viz-step"><b>가능 판정</b><span>별도 학점이 필요한지 다시 확인하고 시험 준비</span></div><div class="viz-step"><b>불가·미확인</b><span>본문 학점은행제 등 경로 검토 → 요건 충족 후 응시</span></div></div><div class="viz-arrow" aria-hidden="true">↓</div></div>'+
 flow([["식물보호산업기사","2027년 3회 목표"],["양성교육","150시간·2028 주말반 목표"],["1차·2차 시험","2029년 목표"],["최종 합격","2029.9 목표",1]])+
 '<p class="viz-sub"><a href="#tree-route">본문 응시경로 비교</a> · <a href="https://www.q-net.or.kr/">Q-Net 공식 자격 확인</a> — 학점은행제는 요건이 부족할 때 검토할 경로이지 모든 사람의 필수 절차가 아닙니다.</p>'+
 "<h3>합격률 비교 (%)</h3><p class=\"viz-sub\">나무의사 단계별 응시자 기준과 산업기사 과거 필기 통계는 서로 다른 모수·기간입니다. 개인 최종 합격 확률은 아닙니다.</p>"+bars([["나무의사 1차 (2026 제12회)",22.01,"22.01%",1],["나무의사 2차 (2026 제12회)",23.02,"23.02%",1],
 ["식물보호산업기사 필기 (Q-Net 2021~25)",53.5,"53.5%"],["산림산업기사 필기",38.2,"38.2%"],["조경산업기사 필기",19.3,"19.3%"]],100)+
 "<h3>비용 구간 (만 원, 계획 추정)</h3>"+ranges([["최소화 전략",131,139],["일반 경로",260,530]],530)+
 src('산림보호법 시행령 별표 1(<a href="https://www.law.go.kr/">국가법령정보센터</a>), <a href="https://namudr.kifds.or.kr/">수목진료전문가</a> 공개 통계(2026 제12회 1차 562/2,553·2차 163/708), <a href="https://www.q-net.or.kr/">Q-Net</a> 종목별 검정현황 2021~2025, 본문 비용표.');},
"work-fire":function(){return "<h2>🚒 한눈에 보기 — 소방자격 2갈래</h2>"+
 paths([["소방안전관리자 1급","강습 → 시험 → 선임·실무교육","work-fire.html"],["소방설비기사","응시자격 확인 → 필기·실기","work-fire.html"]])+
 kpis([["약 36%","1급 합격률(본문 기준)"],["49~53만 원","강습·시험 비용"],["연 3회","소방설비기사 Q-Net"],["요건 확인","1급 응시·강습 유형별 기준"]])+
 src('본문 소방자격 비교표 및 <a href="https://www.kfsi.or.kr/">한국소방안전원</a>·<a href="https://www.q-net.or.kr/">Q-Net</a>. 일정·비용은 매년 변동.');},
"work-future":function(){return "<h2>🧭 한눈에 보기 — 인생 2막 3트랙 시너지</h2>"+
 paths([["① 산학협력교수","지식·네트워크","work-school.html"],["② 나무의사","현장·법정자격","work-tree.html"],["③ 소방자격","안전·점검 책임","work-fire.html"]])+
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
 tl([["2027~2028","기초·준비"],["2029","중간 점검"],["2030","퇴직 준비"],["2031","퇴직 실행",1]])+
 kpis([[String(document.querySelectorAll("input[type=checkbox][data-id]").length),"현재 체크리스트 항목"],["4단계","시기별 구분"],["6영역","영역 필터"]])+
 src("현재 페이지 체크리스트 데이터 기준. 체크 상태는 브라우저에만 저장.");},
"check":function(){return "<h2>🧪 한눈에 보기 — 자가진단 구조</h2>"+
 kpis([["30문항","6영역×5문항"],["1~5점","문항 척도"],["레이더 차트","이전 기록 비교"]])+
 src("본문 자가진단 설계 기준. 결과는 브라우저 localStorage에만 저장.");}
};
function paths(items){
 return '<div class="viz-grid viz-paths">'+items.map(function(k){return '<a class="viz-kpi" href="'+k[2]+'"><b>'+k[0]+'</b><small>'+k[1]+'</small></a>';}).join("")+"</div>";
}
function ranges(rows,max){
 return '<div class="viz-bars">'+rows.map(function(r){return '<div class="viz-bar"><span>'+r[0]+'</span><div class="viz-track"><div class="viz-fill" style="margin-left:'+r[1]/max*100+'%;width:'+(r[2]-r[1])/max*100+'%"></div></div><span class="viz-val">'+r[1]+'~'+r[2]+'</span></div>';}).join("")+"</div>";
}
function guide(title,steps,links,caption){
 return function(){return "<h2>"+title+"</h2>"+flow(steps)+(links.length?'<h3>연결 도구</h3>'+paths(links):'')+src(caption);};
}
Object.assign(D,{
 "work":function(){return "<h2>세 가지 퇴직 후 경로 (병행 준비)</h2>"+paths([["산학협력교수","학교·산학 채용","work-school.html"],["나무의사","자격·현장 준비","work-tree.html"],["소방자격","안전관리·시설 기술","work-fire.html"]])+"<h3>채용 관리</h3>"+paths([["기업","민간 경력 공고","work-company.html"],["공공기관","공공 경력 공고","work-public.html"],["지원 현황","개인 신청 기록","work-board.html"]])+src("이 페이지 3트랙·세부 카테고리(개인 계획).");},
 "work-company":guide("기업 채용 검토 흐름",[["주차별 자료","과거 전달 공고"],["직무·경력 대조","필수요건 확인"],["원문 재확인","마감·근무조건"],["관심 등록","지원 현황 관리",1]],[["고용24","현재 채용 확인","https://www.work24.go.kr/"],["관심 공고","저장된 공고","work-saved.html"]],"본문 40·41·50·51·52주차 경력센터 전달 자료. 과거 자료 건수는 현재 모집 중인 공고 수가 아닙니다."),
 "work-public":guide("공공기관·위촉직 검토 흐름",[["직무 구분","기관·사회적기업"],["임기·재직 요건","위촉/정규 구분"],["접수 원문","마감·자격"],["지원 기록","서류 준비",1]],[["지원 현황","진행 단계","work-board.html"]],"본문 경력컨설팅센터 전달 공고 및 기술닥터·멘토링 안내. 과거 공고는 참고용."),
 "work-school":guide("학교·산학협력 채용 검토 흐름",[["임용 형태","전임·산학·비정년"],["전공·산업 경력","지원자격 확인"],["학위·실적","산정 기준 확인"],["원문·서류","현재 공고 재확인",1]],[["지원 현황","신청 및 진행 단계","work-board.html"]],"본문 과거 주차별 학교 채용 자료와 경력컨설팅센터 전달 공고. 채용 가능성이나 자격 충족은 학교 확인 필요."),
 "work-rural":guide("귀촌·귀농 준비 단계",[["지역 정보","정부·지자체"],["교육","현장 이해"],["자원·비용","거주·생업 검토"],["실행 결정","지원 조건 확인",1]],[["그린대로","귀농귀촌 정보","https://www.greendaero.go.kr/"]],"본문 정부기관·교육기관의 정보 채널. 지원사업은 공고별로 확인."),
 "work-saved":guide("관심 공고를 지원으로 연결",[["북마크 ☆","페이지 내 관심 표시"],["마감순 확인","이미 지난 공고 제외"],["현재 공고 확인","필수요건 검토"],["지원 현황","다음 단계 기록",1]],[["지원 현황","관심→서류→면접→결과","work-board.html"]],"이 페이지 북마크·필터 기능. 저장 데이터는 브라우저에만 보관."),
 "work-board":guide("지원 현황 칸반 흐름",[["관심","지원 후보"],["서류","접수·기한"],["면접","일정·준비"],["결과","진행 종료 또는 후속",1]],[],"본문 지원 현황 단계. 실제 학교·기업의 접수 결과와는 별개인 개인 기록."),
 "finance-budget":guide("생활비 산정 흐름",[["월 지출","항목별 입력"],["필수·선택","지출 비중 비교"],["확정 소득","충당 정도 확인"],["시뮬레이션","생활비 반영",1]],[["재무 계산기","기간별 자산 추정","finance-calc.html"]],"본문 예산표 입력값. 예시 수치는 개인의 실제 지출이 아님."),
 "finance-calc":guide("은퇴 자산 시뮬레이션 입력 구조",[["기본 정보","나이·기간"],["자산·저축","현재·추가 자산"],["은퇴 후 소득","연금 등"],["가정","수익률·물가",1]],[["예산표","생활비 추정","finance-budget.html"],["연금 비교","수령 시기","finance-pension.html"]],"본문 계산기 입력·가정. 예측 결과는 확정 수익 또는 금융 자문이 아님."),
 "health-tracker":guide("검진 기록과 예정일",[["검진·접종","마지막 날짜 입력"],["주기 설정","다음 예정일"],["상태 확인","필요시 .ics 저장"],["의료기관","실제 검진 일정 확인",1]],[],"본문 검진 기록기 및 BMI·운동량 점검. 의료 진단이 아닌 개인 기록."),
 "family-tools":guide("가족 도구 두 갈래",[["대화 질문지","배우자와 의견 확인"],["돌봄 계획","부모 상황 점검"],["실천","공동 일정·역할",1]],[["가족","주제·참고 기관","family.html"]],"본문 배우자 대화 질문지와 부모님 돌봄 계획표. 개인 입력은 외부 전송하지 않음."),
 "relationship-map":guide("관계 지도 사용 방법",[["사람 추가","이름·관계 입력"],["관계 지도","거리와 유형"],["목록 관리","유지·새 관계 점검"],["인쇄·활용","개인 기록",1]],[],"본문 관계 지도·목록 기능. 관계 거리·분류는 주관적 계획."),
 "leisure-test":guide("여가 취향 탐색",[["10문항","취향 선택"],["프로필","활동성·함께하기·야외·배움·비용"],["추천","적합한 활동"],["지역 검색","실제 프로그램 찾기",1]],[],"본문 여가 테스트. 결과는 취향 참고용."),
 "program":function(){return "<h2>대상별 프로그램 경로</h2>"+kpis([["재직자","정년·희망퇴직 준비과정 · 런치세션"],["퇴직 확정자","생애설계(임원·직원)"],["대안 탐색","재취업 · 창업 · 산학교수 · 사회적경제"]])+src("본문 대상별 프로그램 분류. 모집여부·일정은 프로그램 안내 확인.");},
 "plan":function(){return "<h2>한 장 계획서에 연결되는 정보</h2>"+paths([["자가진단","6영역 점검","check.html"],["체크리스트","시기별 진행률","checklist.html"],["재무 계산기","자산 시뮬레이션","finance-calc.html"],["인생 6영역","목표와 실천 계획","index.html"]])+src("본문 A4 계획서 도구와 브라우저 저장 기능.");},
 "backup":guide("데이터 백업·복구 절차",[["저장 항목 확인","브라우저 데이터"],["백업 파일","선택적 암호화"],["복구","파일·암호 확인"],["삭제","별도 확인 후 실행",1]],[],"본문 데이터 백업·복구 기능. 백업 파일의 보관 및 암호는 본인 책임; 삭제 전 백업 권장."),
 "search":guide("사이트 검색 활용",[["키워드","검색 입력"],["분류","영역별 필터"],["결과","원문 페이지 이동"],["관련 자료","본문 출처 확인",1]],[],"본문 사이트 검색 기능과 검색 색인.")
});
/* Never chart untyped percentage strings: years, success rates and budget shares
   may be on different denominators. Only explicit, labelled series above. */
function chapterMap(main,dash){
 var seen=new Set();
 var chapters=Array.from(main.querySelectorAll("h2[id]")).filter(function(h){
  if(!h.id||!h.textContent||!h.textContent.trim()||h.closest(".viz,.evidence-panel")||seen.has(h.id))return false;
  seen.add(h.id);return true;
 });
 if(chapters.length<6)return;
 var nav=document.createElement("nav");nav.className="viz viz-chapters";
 nav.setAttribute("aria-label","본문 장별 탐색");
 var d=document.createElement("details"),heading=document.createElement("summary");
 heading.textContent="본문 목차 · "+chapters.length+"개 장";d.append(heading);
 var grid=document.createElement("ol");grid.className="viz-chapter-grid";
 chapters.forEach(function(chapter){
  var li=document.createElement("li"),a=document.createElement("a");
  a.href="#"+encodeURIComponent(chapter.id);a.textContent=chapter.textContent.trim();li.append(a);grid.append(li);
 });
 d.append(grid);nav.append(d);dash.after(nav);
}
function sourcePanel(){
 var main=document.querySelector("main"); if(!main)return;
 // Group links by their first nearby H2/H3 section rather than presenting a flat list.
 var groups=new Map(), links=new Map(), section="페이지 안내", sectionId="";
 main.querySelectorAll('h2,h3,a[href^="http"]').forEach(function(node){
   if(node.closest(".viz,.evidence-panel"))return;
   if(node.tagName==="H2"||node.tagName==="H3"){
     section=node.textContent.trim()||"페이지 안내";
     sectionId=node.id||"";
     return;
   }
   if(!node.href)return;
   try{var u=new URL(node.href);if(u.protocol==="https:"||u.protocol==="http:"){
     if(links.has(u.href))return;
     var label=node.textContent.trim()||u.hostname,key=section+"\u001f"+sectionId;
     links.set(u.href,label);
     if(!groups.has(key))groups.set(key,{title:section,id:sectionId,items:[]});
     groups.get(key).items.push([label,u.href]);
   }}catch(e){}
 });
 if(!links.size)return;
 var panel=document.createElement("section");panel.className="viz viz-sources";
 panel.setAttribute("aria-label","본문 출처·근거 지도");
 var details=document.createElement("details"), title=document.createElement("summary");
 title.textContent="본문 출처·근거 지도 ("+links.size+"개 고유 링크)";
 details.append(title);
 var note=document.createElement("p");note.className="viz-sub";
 note.textContent="본문에 이미 있는 외부 링크를 처음 등장한 절별로 묶었습니다. 모든 수치의 검증을 뜻하지 않으며, 개별 표의 출처와 최신 공고가 우선합니다.";
 details.append(note);
 var grid=document.createElement("div");grid.className="viz-source-groups";
 groups.forEach(function(group){
   var card=document.createElement("section");card.className="viz-source-card";
   var name=document.createElement("h3");name.textContent=group.title+" ("+group.items.length+")";
   card.append(name);
   if(group.id){var jump=document.createElement("a");jump.className="viz-source-jump";jump.href="#"+encodeURIComponent(group.id);jump.textContent="본문 위치";card.append(jump);}
   var ul=document.createElement("ul");ul.className="viz-linklist";
   group.items.forEach(function(item){
     var li=document.createElement("li"),a=document.createElement("a"),domain=document.createElement("small");
     a.href=item[1];a.textContent=item[0];a.target="_blank";a.rel="noopener";
     domain.textContent=new URL(item[1]).hostname;li.append(a,domain);ul.append(li);
   });
   card.append(ul);grid.append(card);
 });details.append(grid);panel.append(details);main.appendChild(panel);
}
document.addEventListener("DOMContentLoaded",function(){
 var main=document.querySelector("main");if(!main||!D[page])return;
 var dash=el(D[page]());dash.setAttribute("aria-label","페이지 한눈에 보기");
 var h1=main.querySelector("h1"),lead=h1&&h1.nextElementSibling;
 var hero=h1&&h1.closest(".hero");
 if(hero)hero.after(dash);
 else if(lead&&lead.classList.contains("lead"))lead.after(dash);
 else if(h1)h1.after(dash);else main.prepend(dash);
 chapterMap(main,dash);
 sourcePanel();
});
})();
/* 채용 공고 보관함 프로필: 주차·지역·직급·연령 상한 분포.
   이 페이지의 공고 카드(article.job)의 data-w · data-reg · data-rk · data-age 값만 세어 그린다(산출). */
(function(){
"use strict";
if(typeof document==="undefined"||typeof document.getElementById!=="function")return;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function count(list,attr,split){var m=new Map();list.forEach(function(a){var v=a.getAttribute(attr)||"";
 (split?v.split("|"):[v]).forEach(function(t){t=t.trim();if(t)m.set(t,(m.get(t)||0)+1);});});return m;}
function bars(entries,total,unit,hot){var max=Math.max.apply(null,entries.map(function(e){return e[1];}).concat([1]));
 return '<div class="viz-bars">'+entries.map(function(e){return '<div class="viz-bar"><span>'+esc(e[0])+'</span><div class="viz-track"><div class="viz-fill'+(hot&&hot(e[0])?' warn':'')+'" style="width:'+(e[1]/max*100).toFixed(1)+'%"></div></div><span class="viz-val">'+e[1]+unit+(total?' · '+Math.round(e[1]/total*100)+'%':'')+'</span></div>';}).join("")+'</div>';}
function top(m,n){var a=Array.from(m.entries()).sort(function(x,y){return y[1]-x[1];});
 if(a.length<=n)return a;var rest=a.slice(n).reduce(function(s,e){return s+e[1];},0);return a.slice(0,n).concat([["그 외",rest]]);}
function render(){
 if(/work-saved(\.html)?$/.test(location.pathname))return; // 관심공고 페이지는 본인 저장분만 보이므로 제외
 var box=document.getElementById("jobs");if(!box||!box.querySelectorAll)return;
 var jobs=Array.prototype.slice.call(box.querySelectorAll("article.job"));if(jobs.length<5)return;
 var n=jobs.length;
 var weeks=Array.from(count(jobs,"data-w").entries()).sort(function(a,b){return a[0]<b[0]?-1:1;}).map(function(e){return [e[0].replace(/^(\d{4})-(\d+)$/,"$2주차"),e[1]];});
 var bins=[["~55세",0],["56~57세",0],["58~60세",0],["61세 이상",0],["연령 무관·미표기",0]], open56=0;
 jobs.forEach(function(a){var v=Number(a.getAttribute("data-age"));
  if(!isFinite(v)||v>=999){bins[4][1]++;open56++;return;}
  if(v>=56)open56++;
  bins[v<=55?0:v<=57?1:v<=60?2:3][1]++;});
 var sec=document.createElement("section");sec.className="viz viz-jobprofile";sec.setAttribute("aria-label","공고 보관함 프로필");
 sec.innerHTML='<h2>📊 이 페이지 공고 보관함 프로필</h2>'+
  '<p class="viz-sub">아래 주차별 카드 '+n+'건을 센 분포입니다(산출). 현재 모집 중인 공고 수나 합격 가능성이 아니며, 필터·검색과 무관한 전체 보관분 기준입니다.</p>'+
  '<div class="viz-grid"><div class="viz-kpi"><div class="n">'+n+'건</div><div class="l">보관된 공고 카드</div></div>'+
  '<div class="viz-kpi"><div class="n">'+weeks.length+'개 주차</div><div class="l">'+esc(weeks.length?weeks[0][0]+' ~ '+weeks[weeks.length-1][0]:'')+'</div></div>'+
  '<div class="viz-kpi"><div class="n">'+open56+'건 · '+Math.round(open56/n*100)+'%</div><div class="l">56세가 연령 조건상 볼 수 있는 공고<br><small>(상한 56세 이상 또는 무관·미표기)</small></div></div></div>'+
  '<div class="viz-jobcols"><div><h3>주차별 건수</h3>'+bars(weeks,0,"건")+'</div>'+
  '<div><h3>연령 상한 분포</h3>'+bars(bins,n,"건",function(k){return k==="~55세";})+'</div>'+
  '<div><h3>지역 (복수 표기는 각각 셈)</h3>'+bars(top(count(jobs,"data-reg",true),6),0,"건")+'</div>'+
  '<div><h3>직급 분류 (복수 표기는 각각 셈)</h3>'+bars(top(count(jobs,"data-rk",true),6),0,"건")+'</div></div>'+
  '<p class="viz-src"><b>출처·근거</b> · 이 페이지 공고 카드의 주차·지역·직급·연령 표기(경력컨설팅센터 전달 자료를 단순 규칙으로 분류한 값). 주황 막대는 56세 기준 연령 상한에 걸리는 구간입니다. 지원 전 원문에서 조건을 다시 확인하세요.</p>';
 box.parentNode.insertBefore(sec,box);
}
document.addEventListener("DOMContentLoaded",render);
})();
