'use strict';
const games=[['Spurs','Knicks'],['Heat','Celtics'],['76ers','Lakers'],['Thunder','Timberwolves'],['Nuggets','Warriors']];
const key='mooreRossChristmas2026';const $=id=>document.getElementById(id);let data={entries:[],winners:Array(5).fill('')};
function valid(d){return d&&Array.isArray(d.entries)&&Array.isArray(d.winners)&&d.winners.length===5&&d.winners.every((w,i)=>w===''||games[i].includes(w))&&d.entries.every(e=>e&&typeof e.name==='string'&&typeof e.family==='string'&&typeof e.paid==='boolean'&&typeof e.at==='string'&&Array.isArray(e.picks)&&e.picks.length===5&&e.picks.every((p,i)=>games[i].includes(p)));}
try{const raw=localStorage.getItem(key);if(raw){const d=JSON.parse(raw);if(!valid(d))throw Error();data=d;}}catch(e){$('status').textContent='Stored data could not be read. Import a backup if available.';}
function save(next){try{localStorage.setItem(key,JSON.stringify(next));data=next;render();return true;}catch(e){$('status').textContent='Could not save. Check browser storage permissions.';return false;}}
function node(tag,txt){const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n;}
games.forEach((g,i)=>{const f=node('fieldset');f.append(node('legend',`Game ${i+1}: ${g.join(' vs ')}`));g.forEach(t=>{const l=node('label'),r=node('input');r.type='radio';r.name='g'+i;r.value=t;r.required=true;l.append(r,document.createTextNode(' '+t));f.append(l);});$('games').append(f);const l=node('label',`Game ${i+1} winner`),s=node('select');s.add(new Option('Not final',''));g.forEach(t=>s.add(new Option(t,t)));s.id='winner'+i;s.onchange=()=>{const next=structuredClone(data);next.winners[i]=s.value;if(!save(next))s.value=data.winners[i];};l.append(s);$('results').append(l);})
$('entry').onsubmit = e => {

  e.preventDefault();

  const form = new FormData(e.target);

  const name = form.get('name').trim();
  const family = form.get('family').trim();

  if (!name || !family) {
    $('status').textContent =
      'Enter your name and family.';
    return;
  }

  const picks = games.map(
    (_, i) => form.get('g' + i)
  );

  if (!picks.every(
    (pick, i) => games[i].includes(pick)
  )) {
    $('status').textContent =
      'Please select a winner for every game.';
    return;
  }

  const next = structuredClone(data);

  const existingIndex = next.entries.findIndex(
    entry =>
      entry.name.trim().toLowerCase() ===
        name.toLowerCase() &&
      entry.family.trim().toLowerCase() ===
        family.toLowerCase()
  );

  const existing = existingIndex >= 0
    ? next.entries[existingIndex]
    : null;

  const participant = {
    name,
    family,
    picks,
    paid: existing ? existing.paid : false,
    at: new Date().toISOString()
  };

  if (existingIndex >= 0) {
    next.entries[existingIndex] = participant;
  } else {
    next.entries.push(participant);
  }

  if (save(next)) {

    $('status').textContent = existing
      ? 'Updated picks saved successfully.'
      : 'New picks saved successfully.';

    e.target.reset();

  }

};

const score=e=>e.picks.filter((p,i)=>p===data.winners[i]).length;
function render(){games.forEach((_,i)=>$('winner'+i).value=data.winners[i]);$('pot').textContent=`${data.entries.length} entries • $${data.entries.filter(e=>e.paid).length*5} collected • ${data.winners.filter(Boolean).length}/5 games final`;const body=$('entries');body.replaceChildren();data.entries.map((e,i)=>({e,i})).sort((a,b)=>score(b.e)-score(a.e)).forEach(({e,i})=>{const tr=node('tr');tr.append(node('td',e.name),node('td',e.family));const paid=node('td'),c=node('input');c.type='checkbox';c.checked=e.paid;c.setAttribute('aria-label','Paid: '+e.name);c.onchange=()=>{const n=structuredClone(data);n.entries[i].paid=c.checked;if(!save(n))c.checked=e.paid;};paid.append(c);tr.append(paid,node('td',String(score(e))));const action=node('td'),b=node('button','Remove');b.onclick=()=>{if(confirm('Remove this entry?')){const n=structuredClone(data);n.entries.splice(i,1);save(n);}};action.append(b);tr.append(action);body.append(tr);});}
function download(name,content,type){const url=URL.createObjectURL(new Blob([content],{type}));const a=node('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
const csv=v=>'"'+String(v).replace(/^[=+\-@\t\r]/,"'$&").replaceAll('"','""')+'"';$('export').onclick=()=>download('christmas-picks.csv',[['Name','Family',...games.map(g=>g.join(' / ')),'Paid?','Correct','Status','Submitted at'],...data.entries.map(e=>[e.name,e.family,...e.picks,e.paid?'Yes':'No',score(e),'Complete',e.at])].map(r=>r.map(csv).join(',')).join('\r\n'),'text/csv');$('backup').onclick=()=>download('christmas-backup.json',JSON.stringify(data,null,2),'application/json');$('import').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;const d=JSON.parse(await f.text());if(!valid(d))throw Error();if(confirm('Replace all local entries and results with this backup?'))save(d);}catch(err){$('status').textContent='Invalid backup file.';}finally{e.target.value='';}};render();

