const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const docs=path.join(__dirname,'../docs');
const script=fs.readFileSync(path.join(docs,'assets/viz.js'),'utf8');
function render(file){
 let dash, panel;
 function node(){return {classList:{contains:()=>false},setAttribute(){},append(){},appendChild(){},after(v){dash=v;},closest(){return null;}};}
 const lead=node();lead.classList={contains:()=>true};
 const h1=node();h1.nextElementSibling=lead;
 const main=node();main.querySelector=()=>h1;main.querySelectorAll=()=>[{href:'https://example.com/docs',textContent:'본문 참고',closest:()=>null}];main.appendChild=v=>{panel=v;};
 const doc={createElement:node,querySelector:()=>main,querySelectorAll:()=>new Array(34),addEventListener:(name,fn)=>fn()};
 vm.runInNewContext(script,{document:doc,location:{pathname:'/life-plan/'+file},URL,Map});
 return {dash,panel};
}
const pages=fs.readdirSync(docs).filter(f=>f.endsWith('.html')&&fs.readFileSync(path.join(docs,f),'utf8').includes('assets/viz.js'));
test('every content page receives its own diagram and source panel',()=>{
 assert.equal(pages.length,29);
 const titles=new Set();
 for(const f of pages){
  const {dash,panel}=render(f);
  assert.ok(dash?.innerHTML&&panel,f);
  const title=dash.innerHTML.match(/<h2>(.*?)<\/h2>/)?.[1];
  assert.ok(title&&!titles.has(title),f);
  titles.add(title);
  assert.doesNotMatch(dash.innerHTML,/핵심 표·카드 확인|undefined/);
  for(const [,href] of dash.innerHTML.matchAll(/href="([^"]+)"/g)){
   if(!/^https?:\/\//.test(href))assert.ok(fs.existsSync(path.join(docs,href.split('#')[0])),f+' '+href);
  }
 }
});
test('percentages are explicit, range chart has interval and no invented automatic series',()=>{
 assert.doesNotMatch(script,/autoCharts/);
 const tree=render('work-tree.html').dash.innerHTML;
 assert.match(tree,/개인 최종 합격 확률은 아닙니다/);
 assert.match(tree,/131~139/);
 assert.match(tree,/margin-left:/);
});
test('parallel career paths are alternatives, not sequential prerequisites',()=>{
 const work=render('work.html').dash.innerHTML;
 assert.match(work,/병행 준비/);
 assert.doesNotMatch(work,/viz-arrow/);
});
test('evidence library groups existing links by section, deduplicates and links to anchors',()=>{
 const element=(tag,text='',id='',href='',isViz=false)=>({
  tagName:tag.toUpperCase(),textContent:text,id,href,children:[],
  classList:{contains:()=>false},setAttribute(){},
  append(...kids){this.children.push(...kids)},appendChild(kid){this.children.push(kid)},
  closest(){return isViz?{}:null},after(){}
 });
 const headings=[
   element('h2','Section A','a'),element('a','Reference 1','','https://example.com/1'),
   element('h3','Section B','b'),element('a','Reference 2','','https://example.org/2'),
   element('a','Duplicate','','https://example.com/1'),
   element('a','From a generated figure','','https://example.org/skip',true)
 ];
 const main=element('main'),lead=element('p'),h1=element('h1');
 h1.nextElementSibling=lead;lead.classList={contains:()=>true};
 main.querySelector=()=>h1;main.querySelectorAll=()=>headings;
 const doc={createElement:element,querySelector:()=>main,querySelectorAll:()=>[],addEventListener:(name,cb)=>cb()};
 vm.runInNewContext(script,{document:doc,location:{pathname:'/life-plan/work.html'},URL,Map});
 const panel=main.children[0],details=panel.children[0],grid=details.children[2];
 assert.equal(details.children[0].textContent,'본문 출처·근거 지도 (2개 고유 링크)');
 assert.equal(grid.children.length,2);
 assert.equal(grid.children[0].children[0].textContent,'Section A (1)');
 assert.equal(grid.children[0].children[1].href,'#a');
 assert.equal(grid.children[0].children[2].children[0].children[0].href,'https://example.com/1');
 assert.equal(grid.children[1].children[2].children[0].children[1].textContent,'example.org');
});
test('tree route first separates eligibility alternatives from the plan milestones',()=>{
 const tree=render('work-tree.html').dash.innerHTML;
 assert.match(tree,/Q-Net 응시자격 확인/);
 assert.match(tree,/가능 판정/);
 assert.match(tree,/불가·미확인/);
 assert.match(tree,/모든 사람의 필수 절차가 아닙니다/);
 assert.match(tree,/href="#tree-route"/);
});
test('chapter navigation is derived from existing headings with links; short pages have no duplicate navigation',()=>{
 function node(tag='',text='',id=''){return {
  tagName:tag.toUpperCase(),textContent:text,id,children:[],
  classList:{contains:()=>false},setAttribute(){},append(...args){this.children.push(...args)},appendChild(x){this.children.push(x)},closest(){return null},after(x){this.next=x;}
 };}
 function run(count){
  const headings=Array.from({length:count},(_,i)=>node('h2','Chapter '+(i+1),'chapter-'+(i+1)));
  const main=node('main'),h1=node('h1');main.querySelector=()=>h1;
  main.querySelectorAll=selector=>selector==='h2[id]'?headings:[];
  const doc={createElement:node,querySelector:()=>main,querySelectorAll:()=>[],addEventListener:(name,cb)=>cb()};
  vm.runInNewContext(script,{document:doc,location:{pathname:'/life-plan/work-tree.html'},URL,Map});
  return h1.next.next;
 }
 const nav=run(6);
 assert.equal(nav.className,'viz viz-chapters');
 assert.equal(nav.children[0].children[0].textContent,'본문 목차 · 6개 장');
 assert.equal(nav.children[0].children[1].children[5].children[0].href,'#chapter-6');
 assert.equal(run(5),undefined);
});
