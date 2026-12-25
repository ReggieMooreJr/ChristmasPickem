// Fast deterministic checks of the production JS using an isolated DOM/storage double.
const {test}=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../js/app.js'),'utf8');
const key='mooreRossChristmas2026', cutoff=Date.parse('2026-12-25T17:00:00Z');
const first=['Spurs','Heat','76ers','Thunder','Nuggets'],second=['Knicks','Celtics','Lakers','Timberwolves','Warriors'];
const plain=v=>JSON.parse(JSON.stringify(v));
function harness(initial){
 const nodes=new Map(),store=new Map(initial?[[key,JSON.stringify(initial)]]:[]),form={elements:{},scrollIntoView(){},reset(){for(const k of Object.keys(this.elements))this.elements[k].value='';}};
 let now=cutoff-1000;
 class Node{
   constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.value='';this.textContent='';this.disabled=false;}
   set id(v){nodes.set(v,this);}
   set name(v){this._name=v;if(!form.elements[v])form.elements[v]=this;}
   get name(){return this._name;}
   append(...children){this.children.push(...children);}
   add(o){this.append(o);}
   replaceChildren(){this.children=[];}
   setAttribute(){}
   scrollIntoView(){}
 }
 const get=id=>{if(!nodes.has(id))nodes.set(id,new Node('div'));return nodes.get(id);};
 nodes.set('entry',form);form.elements.name=new Node('input');form.elements.family=new Node('input');
 const doc={getElementById:get,createElement:t=>new Node(t),createTextNode:t=>t,querySelectorAll:()=>[]};
 class FakeDate extends Date{constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}}
 const ctx=vm.createContext({document:doc,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},Date:FakeDate,structuredClone,Option:class{constructor(label,value){this.label=label;this.value=value;}},setInterval(){},setTimeout(){},confirm:()=>true,FormData:class{get(k){return form.elements[k]?.value??null;}}});
 vm.runInContext(source,ctx);
 const evalJS=s=>plain(vm.runInContext(s,ctx));
 function submit(name,m){form.elements.name.value=name;form.elements.family.value='family';for(let i=0;i<5;i++){form.elements['g'+i].value=m<0?first[i]:second[i];form.elements['m'+i].value=String(m);}form.onsubmit({preventDefault(){}});}
 function actual(i,w,m){get('winner'+i).value=w;get('winner'+i).onchange();get('actual'+i).value=String(m);get('actual'+i).onchange();}
 return {get,form,submit,actual,now:v=>now=v,evalJS,state:()=>JSON.parse(store.get(key)),context:ctx};
}
test('valid signed dropdown bounds and zero exclusion',()=>{const h=harness();const list=h.form.elements.m0.children.map(x=>x.value);assert.equal(list.length,81);assert(list.includes('-40'));assert(list.includes('40'));assert(!list.includes('0'));});
test('edit preloads predictions, preserves payment, timestamp and unrelated record',()=>{const h=harness();h.submit('A',-9);h.submit('B',12);const old=h.state();h.evalJS("data.entries[0].paid=true; save(structuredClone(data));");h.form.elements.name.value='a';h.form.elements.family.value='FAMILY';h.get('load').onclick();assert.equal(h.form.elements.m0.value,-9);h.submit('a',15);const n=h.state();assert.equal(n.entries.length,2);assert.deepEqual(n.entries[0].picks,second);assert.deepEqual(n.entries[0].margins,[15,15,15,15,15]);assert.equal(n.entries[0].paid,true);assert.equal(n.entries[0].at,old.entries[0].at);assert.deepEqual(n.entries[1],old.entries[1]);});
test('5/2/1/1 ranking, competition ties, independent margin bonuses',()=>{const h=harness();for(const [n,m] of [['A',-9],['B',-12],['C',-12],['D',8],['E',-40]])h.submit(n,m);h.actual(0,'Spurs',10);assert.deepEqual(h.evalJS('scores()').map(x=>x.total),[7,6,6,0,5]);const other=harness();other.submit('wrong',-1);other.submit('right',40);other.actual(0,'Knicks',1);assert.deepEqual(other.evalJS('scores()').map(x=>x.total),[2,6]);});
test('after cutoff submission cannot overwrite or add entries',()=>{const h=harness();h.submit('A',-1);const old=h.state();h.now(cutoff);h.submit('A',10);h.submit('B',15);assert.deepEqual(h.state(),old);assert.equal(h.evalJS('locked()'),true);});
test('legacy browser backup preserves winner-only entries and payment status',()=>{const legacy={entries:[{name:'A',family:'family',paid:true,at:'2026-12-24T12:00:00Z',picks:first}],winners:['Spurs','','','','']};const h=harness(legacy);assert.deepEqual(h.state(),legacy);assert.deepEqual(h.evalJS('scores()'),[{wins:5,bonus:0,total:5}]);h.form.elements.name.value='A';h.form.elements.family.value='family';h.get('load').onclick();assert.equal(h.form.elements.g0.value,'Spurs');assert.equal(h.form.elements.m0.value,'');});
test('actual winning margin may exceed prediction range and corrections clear stale margin',()=>{const h=harness();h.submit('A',-40);h.actual(0,'Spurs',51);assert.equal(h.state().margins[0],-51);assert.equal(h.evalJS('scores()[0].total'),7);h.get('winner0').value='Knicks';h.get('winner0').onchange();assert.equal(h.state().margins[0],null);assert.equal(h.evalJS('scores()[0].total'),0);});
test('rules and entry pages contain reciprocal links and the correct script',()=>{const dir=path.join(__dirname,'..');const entry=fs.readFileSync(path.join(dir,'pickem.html'),'utf8');const rules=fs.readFileSync(path.join(dir,'rules.html'),'utf8');assert.match(entry,/href="rules.html"/);assert.match(rules,/href="pickem.html"/);assert.match(entry,/src="js\/app.js(?:\?[^"]*)?"/);assert.match(rules,/11 AM Central/);});
test('all six subpages share the reference Christmas theme and six navigation links',()=>{const dir=path.join(__dirname,'..');for(const file of ['pickem.html','rules.html','santa.html','deals.html','secret-santa.html','calendar.html']){const html=fs.readFileSync(path.join(dir,file),'utf8');assert.match(html,/class="subpage(?: pickem-page)?"/);assert.match(html,/href="css\/subpages.css\?v=1"/);assert.match(html,/class="page-hero"/);assert.match(html,/class="site-nav"/);for(const link of ['index.html','santa.html','deals.html','secret-santa.html','pickem.html','calendar.html'])assert(html.includes('href="'+link+'"'));}const css=fs.readFileSync(path.join(dir,'css/subpages.css'),'utf8');for(const c of ['#14281e','#f5f1e5','#c5a15a'])assert(css.includes(c));assert.match(css,/grid-template-columns: minmax\(0, .95fr\) minmax\(0,1.05fr\)/);});
test('restored family subpage handler preserves original storage records and renders them safely',()=>{
  const src=fs.readFileSync(path.join(__dirname,'../js/subpages.js'),'utf8');
  const key='family-letters',stored=new Map([[key,JSON.stringify([{Name:'Prior',Letter:'<b>Existing wish</b>'}])]]);
  const result={children:[],replaceChildren(){this.children=[];},append(p){this.children.push(p);}};
  const status={textContent:''};
  const form={dataset:{save:'letters'},parentElement:{querySelector:()=>status},addEventListener(_,cb){this.submit=cb;},reset(){this.resetCalled=true;}};
  const ctx=vm.createContext({localStorage:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)},document:{querySelector:()=>result,querySelectorAll:()=>[form],createElement:()=>({textContent:''}),getElementById:()=>null},FormData:class{*[Symbol.iterator](){yield ['Name','New'];yield ['Letter','A new wish'];}}});
  vm.runInContext(src,ctx);
  assert.equal(result.children[0].textContent,'Prior — <b>Existing wish</b>');
  form.submit({preventDefault(){}});
  assert.equal(JSON.parse(stored.get(key)).length,2);
  assert.equal(JSON.parse(stored.get(key))[0].Name,'Prior');
  assert.equal(result.children[1].textContent,'New — A new wish');
  assert.equal(status.textContent,'Saved on this device.');
});
test('Secret Santa draw gives each unique person one different recipient',()=>{
  const src=fs.readFileSync(path.join(__dirname,'../js/subpages.js'),'utf8'),status={textContent:''},names={value:'Alice\nBob\nCharlie\nBob'},assignments={textContent:''};
  const draw={parentElement:{querySelector:()=>status},addEventListener(_,cb){this.click=cb;}};
  vm.runInNewContext(src,{document:{querySelectorAll:()=>[],getElementById:id=>({draw,names,assignments})[id]}});
  draw.click();const pairs=assignments.textContent.split('\n').map(line=>line.split(' → '));
  assert.equal(pairs.length,3);assert.equal(new Set(pairs.map(x=>x[1])).size,3);assert(pairs.every(([a,b])=>a!==b));
});
