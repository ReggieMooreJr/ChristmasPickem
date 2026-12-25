'use strict';
const games = [['Spurs','Knicks'],['Heat','Celtics'],['76ers','Lakers'],['Thunder','Timberwolves'],['Nuggets','Warriors']];
const tipoffs=['11:00 AM CT','1:30 PM CT','4:00 PM CT','7:00 PM CT','9:30 PM CT'];
const key = 'mooreRossChristmas2026';
const cutoff = Date.parse('2026-12-25T17:00:00Z');
const $ = id => document.getElementById(id);
const empty = () => ({entries:[],winners:games.map(()=>''),margins:games.map(()=>null)});
const signedWinner = (m,i) => games[i][m<0?0:1];
const predictedValid = (m,i,p) => Number.isInteger(m) && m!==0 && Math.abs(m)<=40 && signedWinner(m,i)===p;
const actualValid = (m,i,w) => Number.isSafeInteger(m) && m!==0 && signedWinner(m,i)===w;
const array5 = a => Array.isArray(a) && a.length===games.length;
function valid(d) {
  return d && Array.isArray(d.entries) && array5(d.winners) &&
    d.winners.every((w,i)=>w===''||games[i].includes(w)) &&
    (d.margins===undefined || (array5(d.margins) && d.margins.every((m,i)=>m===null||actualValid(m,i,d.winners[i])))) &&
    d.entries.every(e=>e && typeof e.name==='string' && typeof e.family==='string' &&
      typeof e.paid==='boolean' && typeof e.at==='string' && array5(e.picks) &&
      e.picks.every((p,i)=>games[i].includes(p)) &&
      (e.margins===undefined || (array5(e.margins) && e.margins.every((m,i)=>m===null||predictedValid(m,i,e.picks[i])))));
}
function normalize(d) {
  return {...d,margins:d.margins??games.map(()=>null),entries:d.entries.map(e=>({...e,margins:e.margins??games.map(()=>null)}))};
}
let data=empty(), unreadable=false;
const status = msg => $('status').textContent=msg;
try {
  const raw=localStorage.getItem(key);
  if(raw){const d=JSON.parse(raw);if(!valid(d))throw Error('invalid');data=normalize(d);}
} catch(e){unreadable=true;status('Stored data could not be read. Restore a trusted backup before saving.');}
const locked = () => Date.now()>=cutoff;
function save(next,restore=false){
  if(unreadable&&!restore){status('Restore a trusted backup before saving.');return false;}
  if(!valid(next)){status('Invalid entry or result.');return false;}
  try{localStorage.setItem(key,JSON.stringify(next));data=next;unreadable=false;render();return true;}
  catch(e){status('Could not save. Check browser storage permissions.');return false;}
}
function node(tag,txt){const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n;}
const form=$('entry');
const editError=$('edit-error');
form.oninput=form.onreset=()=>{editError.textContent='';};
const identity=s=>s.trim().toLowerCase();
const find=(name,family)=>data.entries.findIndex(e=>identity(e.name)===identity(name)&&identity(e.family)===identity(family));
function setLock(){
  const closed=locked();
  Array.from(form.elements).forEach(el=>el.disabled=closed);
  document.querySelectorAll('[data-edit]').forEach(el=>el.disabled=closed);
  $('import').disabled=closed && !unreadable;
  if(closed)$('deadline').textContent='Picks are locked. The Christmas Day entry deadline has passed.';
}
function loadEntry(e){
  if(locked()){setLock();return;}
  editError.textContent='';
  form.elements.name.value=e.name;form.elements.family.value=e.family;
  e.picks.forEach((p,i)=>{form.elements['g'+i].value=p;form.elements['m'+i].value=e.margins[i]%10===0?(e.margins[i]??''):'';});
  status('Previous picks loaded. Make changes and save before the deadline.');
  form.scrollIntoView({block:'start'});
}
$('load').onclick=()=>{
  if(locked()){setLock();return;}
  if(unreadable){editError.textContent='Unable to read saved picks on this device.';return;}
  const i=find(form.elements.name.value,form.elements.family.value);
  if(i<0){
    status('');
    editError.textContent=missingPicksMessage(form.elements.name.value,form.elements.family.value);
    return;
  }
  loadEntry(data.entries[i]);
};
games.forEach((g,i)=>{
  const f=node('fieldset');f.append(node('legend',`Game ${i+1} · ${tipoffs[i]}`),node('h3',g.join(' at ')));
  g.forEach(t=>{
    const l=node('label'),r=node('input');l.className='team-option';r.type='radio';r.name='g'+i;r.value=t;r.required=true;
    r.onchange=()=>{const s=form.elements['m'+i];if(s.value&&signedWinner(Number(s.value),i)!==t)s.value='';};
    l.append(r,document.createTextNode(' '+t));f.append(l);
  });
  const ml=node('label','Predicted point margin'),ms=node('select');ms.name='m'+i;ms.required=true;ms.add(new Option('Select margin',''));
  for(let n=-40;n<=40;n+=10)if(n!==0)ms.add(new Option(`${n>0?'+':''}${n} — ${signedWinner(n,i)} by ${Math.abs(n)}`,String(n)));
  ms.onchange=()=>{if(ms.value)form.elements['g'+i].value=signedWinner(Number(ms.value),i);};
  ml.append(ms);f.append(ml);$('games').append(f);
  const panel=node('fieldset');panel.append(node('legend',g.join(' vs ')));
  const l=node('label','Final winner'),s=node('select');s.add(new Option('Not final',''));g.forEach(t=>s.add(new Option(t,t)));s.id='winner'+i;
  s.onchange=()=>{const next=structuredClone(data);next.winners[i]=s.value;if(next.margins[i]!==null&&!actualValid(next.margins[i],i,s.value))next.margins[i]=null;if(!save(next))render();};
  const al=node('label','Actual winning margin (points)'),a=node('input');a.type='number';a.min='1';a.step='1';a.id='actual'+i;
  a.onchange=()=>{
    const next=structuredClone(data),v=a.value===''?null:Number(a.value),w=next.winners[i];
    if(v!==null&&(!w||!Number.isSafeInteger(v)||v<1)){status('Select a final winner and enter a positive whole-number margin.');render();return;}
    next.margins[i]=v===null?null:(w===g[0]?-v:v);if(!save(next))render();
  };
  l.append(s);al.append(a);panel.append(l,al);$('results').append(panel);
});
form.onsubmit=e=>{
  editError.textContent='';
  e.preventDefault();if(locked()){setLock();status('The entry deadline has passed.');return;}
  const values=new FormData(form),name=values.get('name').trim(),family=values.get('family').trim();
  const picks=games.map((_,i)=>values.get('g'+i)),margins=games.map((_,i)=>Number(values.get('m'+i)));
  if(!name||!family){status('Enter your name and family.');return;}
  if(!picks.every((p,i)=>games[i].includes(p)&&margins[i]%10===0&&predictedValid(margins[i],i,p))){status('Select a winner and matching point margin for every game.');return;}
  if(e.submitter?.id==="final-submit")return submitFinal({name,family,picks,margins});
  const next=structuredClone(data),index=find(name,family),existing=next.entries[index],now=new Date().toISOString();
  const entry={...existing,name,family,picks,margins,paid:existing?.paid??false,at:existing?.at??now,updatedAt:now};
  if(index>=0)next.entries[index]=entry;else next.entries.push(entry);
  if(save(next)){status(index>=0?'Updated picks saved locally. Choose Final submit to enter.':'New picks saved locally. Choose Final submit to enter.');}
};
function scores(entries=data.entries){
  const totals=entries.map(()=>({wins:0,bonus:0,total:0}));
  games.forEach((_,i)=>{
    const winner=data.winners[i],actual=data.margins[i];if(!winner)return;
    entries.forEach((e,j)=>{if(e.picks[i]===winner)totals[j].wins+=5;});
    if(actual===null)return;
    const ranked=entries.map((e,j)=>({j,margin:e.margins[i]})).filter(r=>r.margin!==null)
      .map(r=>({...r,error:Math.abs(r.margin-actual)})).sort((a,b)=>a.error-b.error);
    ranked.forEach((r,k)=>{const rank=ranked.findIndex(x=>x.error===r.error)+1;totals[r.j].bonus+=rank===1?2:rank<=3?1:0;});
  });
  totals.forEach(t=>t.total=t.wins+t.bonus);return totals;
}
function render(){
  games.forEach((_,i)=>{$('winner'+i).value=data.winners[i];$('actual'+i).value=data.margins[i]===null?'':Math.abs(data.margins[i]);});
  if(typeof paintConfirmed==='function')paintConfirmed();
  $('pot').textContent=`${data.entries.length} entries • $${data.entries.filter(e=>e.paid).length*5} collected • ${data.winners.filter(Boolean).length}/5 games final`;
  const body=$('entries'),totals=scores();body.replaceChildren();
  data.entries.map((e,i)=>({e,i,s:totals[i]})).sort((a,b)=>b.s.total-a.s.total||a.e.name.localeCompare(b.e.name)).forEach(({e,i,s})=>{
    const tr=node('tr');tr.append(node('td',e.name),node('td',e.family));
    const paid=node('td'),c=node('input');c.type='checkbox';c.checked=e.paid;c.setAttribute('aria-label','Paid: '+e.name);
    c.onchange=()=>{const n=structuredClone(data);n.entries[i].paid=c.checked;if(!save(n))c.checked=e.paid;};paid.append(c);
    tr.append(paid,node('td',s.wins),node('td',s.bonus),node('td',s.total));
    const action=node('td'),edit=node('button','Edit'),remove=node('button','Remove');edit.dataset.edit='';remove.dataset.edit='';
    edit.onclick=()=>loadEntry(e);
    remove.onclick=()=>{if(!locked()&&confirm('Remove this entry?')){const n=structuredClone(data);n.entries.splice(i,1);save(n);}};
    action.append(edit,remove);tr.append(action);body.append(tr);
  });
  setLock();
}
function download(name,content,type){const url=URL.createObjectURL(new Blob([content],{type}));const a=node('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
const csv=v=>'"'+String(v).replace(/^[=+\-@\t\r]/,"'$&").replaceAll('"','""')+'"';
$('export').onclick=()=>{const totals=scores();download('christmas-picks.csv',[['Name','Family',...games.map(g=>g.join(' / ')),...games.map(g=>g.join(' / ')+' signed margin'),'Paid?','Win points','Margin bonus','Total points','Submitted at','Updated at'],...data.entries.map((e,i)=>[e.name,e.family,...e.picks,...e.margins.map(m=>m??''),e.paid?'Yes':'No',totals[i].wins,totals[i].bonus,totals[i].total,e.at,e.updatedAt??''])].map(r=>r.map(csv).join(',')).join('\r\n'),'text/csv');};
$('backup').onclick=()=>download('christmas-backup.json',JSON.stringify(data,null,2),'application/json');
$('import').onchange=async e=>{try{if(locked()&&!unreadable)throw Error('locked');const f=e.target.files[0];if(!f)return;const d=JSON.parse(await f.text());if(!valid(d))throw Error('invalid');if(locked()&&!unreadable)throw Error('locked');if(confirm('Replace all local entries and results with this trusted backup?'))save(normalize(d),true);}catch(err){status('Backup cannot be restored: invalid file or entry deadline passed.');}finally{e.target.value='';}};
render();setInterval(setLock,1000);
