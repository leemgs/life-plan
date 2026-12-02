(function(){
  var root=document.getElementById("jobs"); if(!root) return;
  var tabs=root.querySelectorAll(".wtabs button"), weeks=root.querySelectorAll(".week");
  var q=document.getElementById("jsearch"), cb=document.getElementById("hideexp"), cnt=document.getElementById("jcount");
  var now=new Date();
  root.querySelectorAll(".job").forEach(function(j){
    j._t=j.textContent.toLowerCase();
    var m=(j.getAttribute("data-dl")||"").match(/(\d{1,2})\.(\d{1,2})/); if(!m) return;
    var end=new Date(now.getFullYear(),+m[1]-1,+m[2],23,59,59);
    if(end<now){j.classList.add("expired");var s=document.createElement("span");s.className="badge";s.textContent="마감";j.querySelector("header b").appendChild(s);}
  });
  function apply(){
    var term=(q.value||"").trim().toLowerCase(), shown=0, total=0;
    weeks.forEach(function(w){
      var vis=0;
      w.querySelectorAll(".job").forEach(function(j){
        var hide=(cb.checked&&j.classList.contains("expired"))||(term&&j._t.indexOf(term)<0);
        j.hidden=hide; if(!hide) vis++;
      });
      var empty=w.querySelector(".empty");
      if(!empty){empty=document.createElement("p");empty.className="empty note";empty.textContent="조건에 맞는 공고가 없습니다.";w.appendChild(empty);}
      empty.hidden=vis>0;
      if(!w.hidden){shown=vis;total=w.querySelectorAll(".job").length;}
    });
    cnt.textContent="이번 주차 공고 "+total+"건 중 "+shown+"건 표시";
  }
  tabs.forEach(function(b){b.addEventListener("click",function(){
    tabs.forEach(function(x){x.classList.toggle("on",x===b)});
    weeks.forEach(function(w){w.hidden=w.getAttribute("data-w")!==b.getAttribute("data-w")});
    apply();
  })});
  q.addEventListener("input",apply); cb.addEventListener("change",apply); apply();
})();
