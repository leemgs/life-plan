/* 채용 공고: 주차 탭 · 검색 · 마감 숨기기 · D-day · 관심 공고(북마크) · 마감 임박순 정렬.
   북마크는 이 브라우저(localStorage)에만 저장되며 서버로 전송되지 않습니다. */
(function(){
  var root=document.getElementById("jobs"); if(!root) return;
  var saved=root.getAttribute("data-mode")==="saved";
  var KEY="life-plan-jobs-saved-v1";
  var tabs=root.querySelectorAll(".wtabs button"), weeks=root.querySelectorAll(".week");
  var q=document.getElementById("jsearch"), cb=document.getElementById("hideexp"), cnt=document.getElementById("jcount");
  var only=document.getElementById("onlysaved"), sortSel=document.getElementById("jsort");
  var icsAll=document.getElementById("icsall");
  var none=document.getElementById("jnone"), savedN=document.getElementById("savedn");

  function load(){try{return JSON.parse(localStorage.getItem(KEY))||{};}catch(e){return {};}}
  function store(s){try{localStorage.setItem(KEY,JSON.stringify(s));}catch(e){}}
  var marks=load();

  var t=new Date(), today=new Date(t.getFullYear(),t.getMonth(),t.getDate());
  function days(iso){ // 오늘 기준 남은 일수(마감일 당일 = 0). 마감일을 알 수 없으면 null
    var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso||""); if(!m) return null;
    return Math.round((new Date(+m[1],+m[2]-1,+m[3])-today)/864e5);
  }


  // ---- 마감일 .ics (iCalendar) 내려받기: 종일 일정 + 알림(3일 전·1일 전 오전 9시) ----
  function esc(t){return String(t).replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\r?\n/g,"\\n");}
  function fold(line){ // RFC 5545: 75옥텟 단위로 줄 접기(UTF-8 문자 경계 유지)
    var enc=new TextEncoder(), out=[], cur="", n=0;
    Array.from(line).forEach(function(ch){
      var b=enc.encode(ch).length, lim=out.length?74:75;
      if(n+b>lim){out.push(cur);cur="";n=0;}
      cur+=ch;n+=b;
    });
    out.push(cur); return out.join("\r\n ");
  }
  function hash(t){var h=5381;for(var i=0;i<t.length;i++)h=((h*33)^t.charCodeAt(i))>>>0;return h.toString(16);} // 같은 공고는 항상 같은 UID → 다시 가져와도 중복 안 됨
  function ymd(iso){return iso.replace(/-/g,"");}
  function nextDay(iso){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso), d=new Date(+m[1],+m[2]-1,+m[3]+1), z=function(n){return(n<10?"0":"")+n;};return d.getFullYear()+z(d.getMonth()+1)+z(d.getDate());}
  function stamp(){return new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d+/,"");}
  function vevent(j){
    var iso=j.getAttribute("data-due"), id=j.getAttribute("data-id");
    var pos=Array.prototype.map.call(j.querySelectorAll(".pos"),function(p){return p.textContent.replace(/\s+/g," ").trim();}).join("\n").slice(0,600);
    var meta=(j.querySelector(".meta")||{}).textContent||"", dl=(j.querySelector(".dlt")||{}).textContent||j.getAttribute("data-dl")||"";
    var desc=[j.getAttribute("data-sect")+" · "+j.getAttribute("data-w").split("-")[1]+"주차 공고",
              "마감: "+dl+" (시각이 있는 경우 원문 기준, 반드시 공식 공고 확인)", meta, pos].filter(Boolean).join("\n");
    return ["BEGIN:VEVENT","UID:job-"+hash(id)+"@life-plan","DTSTAMP:"+stamp(),
      "DTSTART;VALUE=DATE:"+ymd(iso),"DTEND;VALUE=DATE:"+nextDay(iso),
      "SUMMARY:"+esc("[채용 마감] "+j._n),"DESCRIPTION:"+esc(desc),"TRANSP:TRANSPARENT",
      "BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+esc("채용 마감 3일 전: "+j._n),"TRIGGER:-P2DT15H","END:VALARM",
      "BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+esc("채용 마감 하루 전: "+j._n),"TRIGGER:-PT15H","END:VALARM",
      "END:VEVENT"].map(fold).join("\r\n");
  }
  function icsable(j){return j._d!==null&&j._d>=0;} // 마감일이 있고 아직 지나지 않은 공고
  function download(list,name){
    var txt=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//life-plan//job-deadlines//KO","CALSCALE:GREGORIAN","METHOD:PUBLISH",
      "X-WR-CALNAME:채용 공고 마감일"].map(fold).join("\r\n")+"\r\n"+list.map(vevent).join("\r\n")+"\r\nEND:VCALENDAR\r\n";
    var a=document.createElement("a"), url=URL.createObjectURL(new Blob([txt],{type:"text/calendar;charset=utf-8"}));
    a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){URL.revokeObjectURL(url);},1000);
  }
  function fname(){var z=function(n){return(n<10?"0":"")+n;};return "life-plan-jobs-"+today.getFullYear()+z(today.getMonth()+1)+z(today.getDate())+".ics";}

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
      if(marks[id]) delete marks[id]; else marks[id]=j.getAttribute("data-due")||1;
      store(marks); paint(j); apply();
    });
    j._s=s; j._n=name; top.appendChild(s); paint(j);
    if(icsable(j)){
      var c=document.createElement("button"); c.type="button"; c.className="cal"; c.textContent="📅";
      c.title="이 공고 마감일을 캘린더(.ics)로 저장"; c.setAttribute("aria-label","마감일 캘린더 파일 받기: "+name);
      c.addEventListener("click",function(){download([j],fname());});
      top.appendChild(c);
    }
    if(saved){ // 모아보기에서는 분류·주차를 함께 표시
      var tag=document.createElement("span"); tag.className="jtag";
      tag.textContent=j.getAttribute("data-sect")+" · "+j.getAttribute("data-w").split("-")[1]+"주차";
      j.querySelector("header").insertBefore(tag,j.querySelector(".jinfo"));
    }
  });

  // ---- NEW 배지: 지난 방문 이후 새로 올라온 주차 (분류별로 마지막으로 본 주차를 기억, 첫 방문에는 표시하지 않음) ----
  var SKEY="life-plan-jobs-seen-v1";
  if(!saved&&jobs.length&&tabs.length){
    var sect=jobs[0].getAttribute("data-sect"), seen={};
    try{seen=JSON.parse(localStorage.getItem(SKEY))||{};}catch(e){}
    var ws=Array.prototype.map.call(tabs,function(b){return b.getAttribute("data-w");}).sort(), latest=ws[ws.length-1], last=seen[sect];
    if(last){
      var fresh=ws.filter(function(w){return w>last;});
      if(fresh.length){
        tabs.forEach(function(b){ if(fresh.indexOf(b.getAttribute("data-w"))>=0){var n=document.createElement("span");n.className="newb";n.textContent="NEW";b.appendChild(n);} });
        jobs.forEach(function(j){ if(fresh.indexOf(j.getAttribute("data-w"))>=0){var n=document.createElement("span");n.className="newb";n.textContent="NEW";j.querySelector(".jtop").insertBefore(n,j.querySelector(".jtop .star"));} });
        var note=document.createElement("p");note.className="note";note.textContent="NEW: 지난 방문 이후 새로 올라온 주차("+fresh.map(function(w){return w.split("-")[1]+"주차";}).join(", ")+")의 공고입니다. 다음 방문부터는 표시되지 않습니다.";
        cnt.parentNode.insertBefore(note,cnt);
      }
    }
    if(last!==latest){seen[sect]=latest;try{localStorage.setItem(SKEY,JSON.stringify(seen));}catch(e){}}
  }
  function paint(j){
    var on=!!marks[j.getAttribute("data-id")];
    j._s.textContent=on?"★":"☆"; j._s.setAttribute("aria-pressed",on?"true":"false");
    j._s.setAttribute("aria-label",(on?"관심 공고 해제: ":"관심 공고 추가: ")+j._n);
    j._s.title=on?"관심 공고 해제":"관심 공고로 저장"; j.classList.toggle("saved",on);
  }
  function savedList(){return jobs.filter(function(j){return marks[j.getAttribute("data-id")]&&icsable(j);});}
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

  // ---- 상세 필터: 지역 · 직급 · 내 나이 · 마감 (설정은 이 브라우저에 기억) ----
  var FKEY="life-plan-jobs-filter-v1";
  var ORD={reg:["서울","경기","인천","충청·세종·대전","강원","영남","호남·제주","해외","전국","기타"],
           rk:["임원급","부장급","차장·과장급","팀장급","교수","계약·정규직","공공 직급","직급 미표기"]};
  var fSel={reg:{},rk:{}}, fAge="", fDue="";
  var fBox=document.getElementById("jfilter"), fAgeEl=document.getElementById("f-age"), fDueEl=document.getElementById("f-due");
  function fLoad(){try{var o=JSON.parse(localStorage.getItem(FKEY))||{};fSel.reg=o.reg||{};fSel.rk=o.rk||{};fAge=o.age||"";fDue=o.due||"";}catch(e){}}
  function fSave(){try{localStorage.setItem(FKEY,JSON.stringify({reg:fSel.reg,rk:fSel.rk,age:fAge,due:fDue}));}catch(e){}}
  function fCount(){return Object.keys(fSel.reg).length+Object.keys(fSel.rk).length+(fAge?1:0)+(fDue?1:0);}
  function fMatch(j){
    var m=true;
    ["reg","rk"].forEach(function(k){
      var on=Object.keys(fSel[k]); if(!on.length) return;
      var have=(j.getAttribute("data-"+k)||"").split("|");
      if(!on.some(function(x){return have.indexOf(x)>=0;})) m=false;
    });
    if(fAge&&+j.getAttribute("data-age")<+fAge) m=false;
    if(fDue&&!(j._d!==null&&j._d>=0&&j._d<=+fDue)) m=false;
    return m;
  }
  function buildChips(kind,box){
    var n={}; jobs.forEach(function(j){(j.getAttribute("data-"+kind)||"").split("|").forEach(function(x){if(x)n[x]=(n[x]||0)+1;});});
    ORD[kind].forEach(function(name){
      if(!n[name]) return;
      var b=document.createElement("button"); b.type="button"; b.className="chip"; b.textContent=name+" "+n[name];
      b.setAttribute("data-v",name);
      b.addEventListener("click",function(){
        if(fSel[kind][name]) delete fSel[kind][name]; else fSel[kind][name]=1;
        chipPaint(); fSave(); apply();
      });
      box.appendChild(b);
    });
  }
  function chipPaint(){
    [["reg","f-reg"],["rk","f-rk"]].forEach(function(p){
      document.querySelectorAll("#"+p[1]+" .chip").forEach(function(b){
        var on=!!fSel[p[0]][b.getAttribute("data-v")]; b.classList.toggle("on",on); b.setAttribute("aria-pressed",on?"true":"false");
      });
    });
    var n=fCount(), el=document.getElementById("jfn"); if(el) el.textContent=n?"(적용 "+n+"개)":"";
  }
  if(fBox){
    fLoad(); buildChips("reg",document.getElementById("f-reg")); buildChips("rk",document.getElementById("f-rk"));
    fAgeEl.value=fAge; fDueEl.value=fDue; fBox.open=fCount()>0; chipPaint();
    fAgeEl.addEventListener("change",function(){fAge=fAgeEl.value;fSave();chipPaint();apply();});
    fDueEl.addEventListener("change",function(){fDue=fDueEl.value;fSave();chipPaint();apply();});
    document.getElementById("f-reset").addEventListener("click",function(){
      fSel={reg:{},rk:{}};fAge="";fDue="";fAgeEl.value="";fDueEl.value="";q.value="";fSave();chipPaint();apply();
    });
  }

  (function(){var up=false;jobs.forEach(function(j){var id=j.getAttribute("data-id"),d=j.getAttribute("data-due");if(marks[id]===1&&d){marks[id]=d;up=true;}});if(up)store(marks);})(); // 예전 북마크(값 1)에 마감일 기록 → 홈 대시보드에서 마감 임박 계산
  function apply(){
    var term=(q.value||"").trim().toLowerCase(), shown=0, total=0, soon=0;
    weeks.forEach(function(w){
      var vis=0, tot=0;
      w.querySelectorAll(".job").forEach(function(j){
        var mk=!!marks[j.getAttribute("data-id")];
        var hide=(cb&&cb.checked&&j.classList.contains("expired"))||(term&&j._t.indexOf(term)<0)
                 ||(saved&&!mk)||(!saved&&only&&only.checked&&!mk)||!fMatch(j);
        j.hidden=hide; if(!hide){vis++; if(j._d!==null&&j._d>=0&&j._d<=3)soon++;}
        if(!saved||mk) tot++;
      });
      var empty=w.querySelector(".empty");
      if(!empty){empty=document.createElement("p");empty.className="empty note";empty.textContent="조건에 맞는 공고가 없습니다.";w.appendChild(empty);}
      empty.hidden=vis>0||(saved&&tot===0);
      if(!w.hidden){shown=vis;total=tot;}
    });
    if(savedN) savedN.textContent=count();
    if(icsAll){var n=savedList().length; icsAll.disabled=n===0; icsAll.textContent="📅 관심 공고 마감일 .ics 받기 ("+n+"건)";}
    if(saved){
      if(none) none.hidden=count()>0;
      cnt.textContent=count()?"관심 공고 "+total+"건 중 "+shown+"건 표시 · 마감 D-3 이내 "+soon+"건":"";
    } else cnt.textContent="이번 주차 공고 "+total+"건 중 "+shown+"건 표시"+(fCount()?" · 필터 "+fCount()+"개 적용":"");
  }
  tabs.forEach(function(b){b.addEventListener("click",function(){
    tabs.forEach(function(x){x.classList.toggle("on",x===b)});
    weeks.forEach(function(w){w.hidden=w.getAttribute("data-w")!==b.getAttribute("data-w")});
    apply();
  })});
  if(icsAll)icsAll.addEventListener("click",function(){var l=savedList().sort(function(a,b){return a._d-b._d;}); if(l.length)download(l,fname());});
  q.addEventListener("input",apply);
  [cb,only].forEach(function(c){if(c)c.addEventListener("change",apply);});
  if(sortSel){sortSel.addEventListener("change",function(){order();apply();});}
  if(saved&&sortSel){sortSel.value="due";order();} // 모아보기는 기본이 마감 임박순
  window.addEventListener("storage",function(e){if(e.key===KEY){marks=load();jobs.forEach(paint);apply();}});
  apply();
  try{ // 사이트 검색에서 넘어온 검색어(?q=): 검색어를 채우고, 일치하는 공고가 있는 가장 최근 주차 탭을 연다
    var pq=new URLSearchParams(location.search).get("q");
    if(pq&&!saved){
      q.value=pq; if(cb)cb.checked=false;
      var hit=null; Array.prototype.forEach.call(weeks,function(w){ if(!hit&&Array.prototype.some.call(w.querySelectorAll(".job"),function(j){return j._t.indexOf(pq.toLowerCase())>=0;})) hit=w; });
      if(hit){ var t=Array.prototype.filter.call(tabs,function(x){return x.getAttribute("data-w")===hit.getAttribute("data-w");})[0]; if(t) t.click(); }
      apply();
    }
  }catch(e){}
})();
