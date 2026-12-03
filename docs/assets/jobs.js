/* 채용 공고: 주차 탭 · 검색 · 마감 숨기기 · D-day · 관심 공고(북마크) · 마감 임박순 정렬.
   북마크는 이 브라우저(localStorage)에만 저장되며 서버로 전송되지 않습니다. */
(function(){
  var root=document.getElementById("jobs"); if(!root) return;
  var saved=root.getAttribute("data-mode")==="saved";
  var KEY="life-plan-jobs-saved-v1";
  var tabs=root.querySelectorAll(".wtabs button"), weeks=root.querySelectorAll(".week");
  var q=document.getElementById("jsearch"), cb=document.getElementById("hideexp"), cnt=document.getElementById("jcount");
  var only=document.getElementById("onlysaved"), sortSel=document.getElementById("jsort");
  var none=document.getElementById("jnone"), savedN=document.getElementById("savedn");

  function load(){try{return JSON.parse(localStorage.getItem(KEY))||{};}catch(e){return {};}}
  function store(s){try{localStorage.setItem(KEY,JSON.stringify(s));}catch(e){}}
  var marks=load();

  var t=new Date(), today=new Date(t.getFullYear(),t.getMonth(),t.getDate());
  function days(iso){ // 오늘 기준 남은 일수(마감일 당일 = 0). 마감일을 알 수 없으면 null
    var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso||""); if(!m) return null;
    return Math.round((new Date(+m[1],+m[2]-1,+m[3])-today)/864e5);
  }

  var jobs=Array.prototype.slice.call(root.querySelectorAll(".job"));
  jobs.forEach(function(j,i){
    j._i=i; j._t=j.textContent.toLowerCase(); j._d=days(j.getAttribute("data-due"));
    var top=j.querySelector(".jtop"), name=j.querySelector(".jtop b").textContent;
    if(j._d!==null){
      var b=document.createElement("span"); b.className="dday";
      if(j._d<0){b.textContent="마감";b.className="badge";j.classList.add("expired");}
      else{b.textContent=j._d===0?"D-day":"D-"+j._d; if(j._d<=3)b.className+=" soon"; else if(j._d<=7)b.className+=" near";}
      top.appendChild(b);
    }
    var s=document.createElement("button"); s.type="button"; s.className="star";
    s.addEventListener("click",function(){
      var id=j.getAttribute("data-id");
      if(marks[id]) delete marks[id]; else marks[id]=1;
      store(marks); paint(j); apply();
    });
    j._s=s; j._n=name; top.appendChild(s); paint(j);
    if(saved){ // 모아보기에서는 분류·주차를 함께 표시
      var tag=document.createElement("span"); tag.className="jtag";
      tag.textContent=j.getAttribute("data-sect")+" · "+j.getAttribute("data-w").split("-")[1]+"주차";
      j.querySelector("header").insertBefore(tag,j.querySelector(".jinfo"));
    }
  });
  function paint(j){
    var on=!!marks[j.getAttribute("data-id")];
    j._s.textContent=on?"★":"☆"; j._s.setAttribute("aria-pressed",on?"true":"false");
    j._s.setAttribute("aria-label",(on?"관심 공고 해제: ":"관심 공고 추가: ")+j._n);
    j._s.title=on?"관심 공고 해제":"관심 공고로 저장"; j.classList.toggle("saved",on);
  }
  function count(){return jobs.filter(function(j){return marks[j.getAttribute("data-id")];}).length;}

  function key(j){ // 마감 임박순: 진행 중(남은 일수 오름차순) → 마감일 미상 → 마감됨
    if(j._d===null) return 1e5+j._i/1e4;
    return j._d<0 ? 2e5-j._d+j._i/1e4 : j._d+j._i/1e4;
  }
  function order(){
    root.querySelectorAll(".jobs").forEach(function(box){
      var list=Array.prototype.slice.call(box.querySelectorAll(".job"));
      list.sort(sortSel&&sortSel.value==="due"?function(a,b){return key(a)-key(b);}:function(a,b){return a._i-b._i;});
      list.forEach(function(j){box.appendChild(j);});
    });
  }
  function apply(){
    var term=(q.value||"").trim().toLowerCase(), shown=0, total=0, soon=0;
    weeks.forEach(function(w){
      var vis=0, tot=0;
      w.querySelectorAll(".job").forEach(function(j){
        var mk=!!marks[j.getAttribute("data-id")];
        var hide=(cb&&cb.checked&&j.classList.contains("expired"))||(term&&j._t.indexOf(term)<0)
                 ||(saved&&!mk)||(!saved&&only&&only.checked&&!mk);
        j.hidden=hide; if(!hide){vis++; if(j._d!==null&&j._d>=0&&j._d<=3)soon++;}
        if(!saved||mk) tot++;
      });
      var empty=w.querySelector(".empty");
      if(!empty){empty=document.createElement("p");empty.className="empty note";empty.textContent="조건에 맞는 공고가 없습니다.";w.appendChild(empty);}
      empty.hidden=vis>0||(saved&&tot===0);
      if(!w.hidden){shown=vis;total=tot;}
    });
    if(savedN) savedN.textContent=count();
    if(saved){
      if(none) none.hidden=count()>0;
      cnt.textContent=count()?"관심 공고 "+total+"건 중 "+shown+"건 표시 · 마감 D-3 이내 "+soon+"건":"";
    } else cnt.textContent="이번 주차 공고 "+total+"건 중 "+shown+"건 표시";
  }
  tabs.forEach(function(b){b.addEventListener("click",function(){
    tabs.forEach(function(x){x.classList.toggle("on",x===b)});
    weeks.forEach(function(w){w.hidden=w.getAttribute("data-w")!==b.getAttribute("data-w")});
    apply();
  })});
  q.addEventListener("input",apply);
  [cb,only].forEach(function(c){if(c)c.addEventListener("change",apply);});
  if(sortSel){sortSel.addEventListener("change",function(){order();apply();});}
  if(saved&&sortSel){sortSel.value="due";order();} // 모아보기는 기본이 마감 임박순
  window.addEventListener("storage",function(e){if(e.key===KEY){marks=load();jobs.forEach(paint);apply();}});
  apply();
})();
