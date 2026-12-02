(function(){
  var root=document.getElementById("jobs"); if(!root) return;
  var tabs=root.querySelectorAll(".wtabs button"), weeks=root.querySelectorAll(".week");
  tabs.forEach(function(b){b.addEventListener("click",function(){
    tabs.forEach(function(x){x.classList.toggle("on",x===b)});
    weeks.forEach(function(w){w.hidden=w.getAttribute("data-w")!==b.getAttribute("data-w")});
  })});
  var now=new Date();
  root.querySelectorAll(".job").forEach(function(j){
    var m=(j.getAttribute("data-dl")||"").match(/(\d{1,2})\.(\d{1,2})/); if(!m) return;
    var end=new Date(now.getFullYear(),+m[1]-1,+m[2],23,59,59);
    if(end<now){j.classList.add("expired");var s=document.createElement("span");s.className="badge";s.textContent="마감";j.querySelector("header b").appendChild(s);}
  });
  var cb=document.getElementById("hideexp");
  cb.addEventListener("change",function(){root.querySelectorAll(".job.expired").forEach(function(j){j.hidden=cb.checked})});
})();
