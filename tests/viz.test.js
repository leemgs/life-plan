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
